const express = require("express");
const router = express.Router();
const { getEmbedding, cosineSimilarity, generateMatchReasons } = require("../services/gemini");
const Project = require("../models/Project");
const User = require("../models/User");
const auth = require("../middleware/auth");
const demoAi = require("../middleware/demoAi");
const matchBySkills = require("../services/skillMatch");

// Every call here costs Gemini quota, so a login is required
router.use(auth);

// Text builders 
const buildProjectText = (p) =>
  `${p.title} ${p.description} ${p.category} ${p.stage} ${(p.tags || []).join(" ")} ${(p.lookingFor || []).join(" ")}`;

const buildUserText = (u) =>
  `${u.name} ${u.bio || ""} ${(u.skills || []).join(" ")} ${(u.expertise || []).join(" ")} ${u.category || ""} ${u.role} ${u.college || ""} ${u.company || ""}`;

// Get/generate embeddings for a list of users
async function getCandidatesWithEmbeddings(users) {
  const results = [];

  for (const user of users) {
    try {
      let embedding = user.embedding;

      if (!embedding || embedding.length === 0) {
        const text = buildUserText(user);
        embedding = await getEmbedding(text);

        // updateOne bypasses Mongoose strict mode
        await User.updateOne({ _id: user._id }, { $set: { embedding } });
        user.embedding = embedding;
      }

      if (embedding && embedding.length > 0) {
        results.push({ user, embedding });
      }
    } catch (err) {
      console.error(`Skipping user ${user.name} (${user._id}) - embedding error:`, err.message);
    }
  }

  return results;
}

// Robust reason lookup
function buildReasonMap(reasons, top5) {
  const map = {};
  reasons.forEach((r, i) => {
    if (r.userId) map[r.userId.toString()] = r.reason;
    if (top5[i]) map[`pos_${i}`] = r.reason;
  });
  return map;
}

const skillReason = (shared) => `Skills this project mentions: ${shared.slice(0, 4).join(", ")}`;

// reasonBy tells the client who wrote the reason; it is null when there is none
function getReason(reasonMap, project, user, index) {
  const written = reasonMap[user._id.toString()] || reasonMap[`pos_${index}`];
  if (written) return { reason: written, reasonBy: "ai" };

  const [match] = matchBySkills(project, [user]);
  if (match) return { reason: skillReason(match.shared), reasonBy: "skills" };
  return { reason: null, reasonBy: null };
}

const isSameCollege = (a, b) => {
  const [first, second] = [a, b].map((college) => college?.toLowerCase().trim());
  return Boolean(first && second && first === second);
};

// Ranks by embedding similarity, plus a small boost for the same college
async function matchByAI(project, users, { mode, collegeBoost }) {
  const projEmbedding = await getEmbedding(buildProjectText(project));
  const candidates = await getCandidatesWithEmbeddings(users);
  if (candidates.length === 0) throw new Error("No candidate could be embedded");

  const top5 = candidates
    .map(({ user, embedding }) => {
      const sameCollege = isSameCollege(project.creator?.college, user.college);
      const base = Math.max(Math.round(cosineSimilarity(projEmbedding, embedding) * 100), 10);
      const score = sameCollege ? Math.min(base + collegeBoost, 99) : base;
      return { user, score, isSameCollege: sameCollege };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  // Generate reasons via Gemini Flash
  let reasonMap = {};
  try {
    reasonMap = buildReasonMap(await generateMatchReasons(project, top5, mode), top5);
  } catch (err) {
    console.error("Reason generation failed (non-fatal):", err.message);
  }

  return top5.map((c, i) => ({
    userId: c.user._id,
    user: c.user,
    matchScore: c.score,
    isSameCollege: c.isSameCollege,
    ...getReason(reasonMap, project, c.user, i),
  }));
}

// matchedBy tells the client whether this is an AI result or the skill backup
async function suggest(project, users, options) {
  if (users.length === 0) return { success: true, matchedBy: "ai", suggestions: [] };

  try {
    return { success: true, matchedBy: "ai", suggestions: await matchByAI(project, users, options) };
  } catch (err) {
    console.error("AI matching failed, matching by skills instead:", err.message);
    const suggestions = matchBySkills(project, users).slice(0, 5).map(({ user, shared }) => ({
      userId: user._id,
      user,
      matchScore: null,
      isSameCollege: isSameCollege(project.creator?.college, user.college),
      reason: skillReason(shared),
      reasonBy: "skills",
    }));
    return { success: true, matchedBy: "skills", suggestions };
  }
}

// POST /api/ai/suggest-teammates/:projectId
router.post("/suggest-teammates/:projectId", demoAi("teammate"), async (req, res) => {
  try {
    // Populate creator to get the 'Home College' for the boost logic
    const project = await Project.findById(req.params.projectId).populate("creator", "college");
    if (!project) return res.status(404).json({ message: "Project not found" });

    const existingIds = [project.creator?._id, ...(project.teamMembers || [])];
    const students = await User.find({
      role: "student",
      _id: { $nin: existingIds },
    }).select("+embedding -password -email");

    res.json(await suggest(project, students, {
      mode: "teammate",
      collegeBoost: 15,
    }));
  } catch (err) {
    console.error("suggest-teammates error:", err);
    res.status(500).json({ message: "Suggestions failed" });
  }
});

// POST /api/ai/suggest-mentors/:projectId
router.post("/suggest-mentors/:projectId", demoAi("mentor"), async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId).populate("creator", "college");
    if (!project) return res.status(404).json({ message: "Project not found" });

    const mentors = await User.find({ role: "mentor" }).select("+embedding -password -email");

    res.json(await suggest(project, mentors, {
      mode: "mentor",
      collegeBoost: 10,
    }));
  } catch (err) {
    console.error("suggest-mentors error:", err);
    res.status(500).json({ message: "Suggestions failed" });
  }
});

module.exports = router;
