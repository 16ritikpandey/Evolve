process.env.DEMO_MODE = "true";

const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const request = require("supertest");

// Count Gemini calls instead of making them. Must be in place before the routes load.
const gemini = require("../services/gemini");
let geminiCalls = 0;
gemini.getEmbedding = async () => { geminiCalls++; return [1, 0]; };
gemini.generateMatchReasons = async () => { geminiCalls++; return []; };

const { app } = require("./setup");
const seedDemo = require("../demo/seed");
const { demoUserIds, demoProjectIds } = require("../demo/data");
const User = require("../models/User");
const Project = require("../models/Project");
const Message = require("../models/Message");

beforeEach(seedDemo);

let visitor = 0;
const demoLogin = (role) =>
  request(app)
    .post("/api/auth/demo")
    .set("X-Forwarded-For", `10.0.0.${++visitor}`)
    .send({ role });

test("each demo role gets a login and sees sample data", async () => {
  for (const role of ["student", "mentor", "investor"]) {
    const res = await demoLogin(role);
    assert.equal(res.status, 200);
    assert.equal(res.body.user.role, role);
    assert.equal(res.body.user.isDemo, true);

    const list = await request(app).get("/api/projects").set("Authorization", `Bearer ${res.body.token}`);
    assert.ok(JSON.stringify(list.body).includes("NoteBridge"));
  }
  assert.equal((await demoLogin("admin")).status, 400);
  assert.equal((await demoLogin({ $ne: null })).status, 400);
});

test("demo accounts have no password, so normal login refuses them", async () => {
  const { email } = await User.findById(demoUserIds.student);
  const res = await request(app).post("/api/auth/login").send({ email, password: "anything" });
  assert.equal(res.status, 400);
});

test("a demo login cannot use any route that writes", async () => {
  const { body } = await demoLogin("student");
  const before = await Project.countDocuments();
  const [project] = demoProjectIds;

  // Every write route in the code, with real ids filled in
  const mounts = {
    "projects.js": "/api/projects", "users.js": "/api/users", "messages.js": "/api/messages",
    "connections.js": "/api/connections", "notifications.js": "/api/notifications",
    "learningGoals.js": "/api/learning-goals", "notes.js": "/api/notes", "applications.js": "/api/applications",
    "pulseRoutes.js": "/api/pulse", "feedbackRoutes.js": "/api/feedback", "Watchlistroutes.js": "/api/watchlist",
    "comments.js": `/api/projects/${project}/comments`, "auth.js": "/api/auth",
  };
  const open = ["/api/auth/register", "/api/auth/login", "/api/auth/demo"];
  let checked = 0;

  for (const [file, base] of Object.entries(mounts)) {
    const source = fs.readFileSync(path.join(__dirname, "../routes", file), "utf8");
    for (const [, method, route] of source.matchAll(/router\.(post|put|patch|delete)\(\s*['"]([^'"]+)['"]/g)) {
      const url = base + route.replace(/:\w+/g, project);
      if (open.includes(url)) continue;
      const res = await request(app)[method](url)
        .set("Authorization", `Bearer ${body.token}`)
        .set("X-Forwarded-For", `10.0.1.${++checked}`)
        .send({});
      assert.equal(res.status, 403, `${method} ${url}`);
      assert.equal(res.body.code, "DEMO_READ_ONLY", `${method} ${url}`);
    }
  }

  assert.ok(checked > 30, `only ${checked} routes checked`);
  assert.equal(await Project.countDocuments(), before);
});

test("demo AI matching reuses its result and works only on sample projects", async () => {
  const { body } = await demoLogin("student");
  const match = (id) => request(app)
    .post(`/api/ai/suggest-mentors/${id}`)
    .set("Authorization", `Bearer ${body.token}`);

  const owner = await User.create({ name: "Real", email: "real@example.com", password: "secret123" });
  const real = await Project.create({
    title: "Real", tagline: "t", description: "d", category: "Other", visibility: "public", creator: owner._id,
  });
  assert.equal((await match(real._id)).status, 403);

  const first = await match(demoProjectIds[0]);
  assert.equal(first.status, 200);
  assert.ok(first.body.suggestions.length > 0);
  const spent = geminiCalls;
  const again = await match(demoProjectIds[0]);
  assert.deepEqual(again.body, first.body);
  assert.ok(spent > 0);
  assert.equal(geminiCalls, spent);
});

test("seeding again restores the demo and leaves real data alone", async () => {
  const real = await User.create({ name: "Real", email: "real@example.com", password: "secret123" });
  const other = await User.create({ name: "Other", email: "other@example.com", password: "secret123" });
  await Message.create({ sender: real._id, recipient: demoUserIds.student, content: "spam" });
  await Message.create({ sender: real._id, recipient: other._id, content: "private" });
  await User.updateOne({ _id: demoUserIds.student }, { name: "Changed" });
  const counts = async () => [await User.countDocuments(), await Project.countDocuments()];
  const before = await counts();

  await seedDemo();

  assert.deepEqual(await counts(), before);
  assert.equal(await Message.countDocuments({ content: "spam" }), 0);
  assert.equal(await Message.countDocuments({ content: "private" }), 1);
  assert.equal((await User.findById(demoUserIds.student)).name, "Demo Student");

  const message = await Message.findOne({ content: /times out/ });
  assert.ok(Date.now() - message.createdAt > 24 * 60 * 60 * 1000);
});
