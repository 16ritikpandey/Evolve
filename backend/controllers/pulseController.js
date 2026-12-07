const PulsePost = require("../models/PulsePost");
const PulseReply = require("../models/PulseReply");
const Notification = require("../models/Notification");
const User = require("../models/User");

// ---------------------------------------------
// GET /api/pulse
// Global feed - latest 20 posts, paginated
// ---------------------------------------------
exports.getGlobalFeed = async (req, res) => {
  try {
    const { type, tag, page = 1 } = req.query;
    const limit = 20;
    const skip = (parseInt(page) - 1) * limit;
    const userId = req.user.userId;

    const query = { isHidden: false };
    if (type) query.postType = type;
    if (tag) query.tags = tag;

    const [posts, total] = await Promise.all([
      PulsePost.find(query)
        .populate("author", "name profileImage role college company firmName")
        .populate("project", "title category stage")
        .populate("upvotes", "role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      PulsePost.countDocuments(query),
    ]);

    const postIds = posts.map((p) => p._id);
    const replyCounts = await PulseReply.aggregate([
      { $match: { post: { $in: postIds } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]);

    const replyCountMap = {};
    replyCounts.forEach((r) => {
      replyCountMap[r._id.toString()] = r.count;
    });

    const enriched = posts.map((p) => {
      const postObj = p.toObject();
      postObj.replyCount = replyCountMap[postObj._id.toString()] || 0;

      postObj.upvoteCount = postObj.upvotes?.length || 0;
      postObj.hasUpvoted =
        postObj.upvotes?.some((u) => (u._id || u).toString() === userId) ||
        false;

      postObj.mentorUpvotes =
        postObj.upvotes?.filter((u) => u.role === "mentor").length || 0;
      postObj.investorUpvotes =
        postObj.upvotes?.filter((u) => u.role === "investor").length || 0;

      delete postObj.upvotes;
      return postObj;
    });

    res.json({
      posts: enriched,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("GET /pulse error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------
// GET /api/pulse/stats
// ---------------------------------------------
exports.getStats = async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [totalToday, resolvedToday, milestones] = await Promise.all([
      PulsePost.countDocuments({ createdAt: { $gte: since }, isHidden: false }),
      PulsePost.countDocuments({
        postType: "help",
        isResolved: true,
        updatedAt: { $gte: since },
      }),
      PulsePost.countDocuments({
        postType: "milestone",
        createdAt: { $gte: since },
      }),
    ]);

    res.json({ totalToday, resolvedToday, milestones });
  } catch (err) {
    console.error("GET /pulse/stats error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------
// GET /api/pulse/:postId
// ---------------------------------------------
exports.getPostById = async (req, res) => {
  try {
    const userId = req.user.userId;

    const post = await PulsePost.findById(req.params.postId)
      .populate("author", "name profileImage role college company firmName")
      .populate("project", "title category stage")
      .populate("upvotes", "role");

    if (!post || post.isHidden) {
      return res.status(404).json({ message: "Post not found" });
    }

    const replies = await PulseReply.find({ post: req.params.postId })
      .populate("author", "name profileImage role college company")
      .populate("upvotes", "role")
      // Pin accepted answer to top
      .sort({ isAcceptedAnswer: -1, createdAt: 1 });

    const postObj = post.toObject();
    postObj.upvoteCount = postObj.upvotes?.length || 0;
    postObj.hasUpvoted = postObj.upvotes?.some((u) => (u._id || u).toString() === userId) || false;
    postObj.mentorUpvotes = postObj.upvotes?.filter((u) => u.role === "mentor").length || 0;
    postObj.investorUpvotes = postObj.upvotes?.filter((u) => u.role === "investor").length || 0;
    delete postObj.upvotes;

    // ── REPUTATION METRIC: Verified Solutions Count ──
    const enrichedReplies = await Promise.all(replies.map(async (r) => {
      const repObj = r.toObject();
      repObj.upvoteCount = repObj.upvotes?.length || 0;
      repObj.hasUpvoted = repObj.upvotes?.some((u) => (u._id || u).toString() === userId) || false;
      repObj.mentorUpvotes = repObj.upvotes?.filter((u) => u.role === "mentor").length || 0;
      repObj.investorUpvotes = repObj.upvotes?.filter((u) => u.role === "investor").length || 0;
      
      // Calculate reputation
      if (repObj.author && repObj.author._id) {
        const verifiedCount = await PulseReply.countDocuments({
          author: repObj.author._id,
          isAcceptedAnswer: true
        });
        repObj.author.verifiedSolutions = verifiedCount;
      }

      delete repObj.upvotes;
      return repObj;
    }));

    res.json({ post: postObj, replies: enrichedReplies });
  } catch (err) {
    console.error("GET /pulse/:postId error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------
// POST /api/pulse
// ---------------------------------------------
exports.createPost = async (req, res) => {
  try {
    const {
      postType,
      headline,
      body,
      projectId,
      urgency,
      targetAudience,
      milestoneType,
      tags,
      attachmentUrl,
      capacity,    // Office hours specific
      timeWindow   // Office hours specific
    } = req.body;

    if (!postType || !headline?.trim() || !body?.trim()) {
      return res
        .status(400)
        .json({ message: "postType, headline, and body are required" });
    }

    // ── ADDED 'office_hours', 'insight', AND 'thesis' TO VALIDATION ──
    if (
      !["update", "help", "milestone", "feedback", "question", "office_hours", "insight", "thesis"].includes(
        postType,
      )
    ) {
      return res.status(400).json({ message: "Invalid postType" });
    }

    const cleanTags = Array.isArray(tags)
      ? tags
          .slice(0, 5)
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const post = new PulsePost({
      author: req.user.userId,
      project: projectId || null,
      postType,
      headline: headline.trim(),
      body: body.trim(),
      urgency: postType === "help" ? urgency || null : null,
      targetAudience: postType === "feedback" ? targetAudience || "anyone" : null,
      milestoneType: postType === "milestone" ? milestoneType || null : null,
      tags: cleanTags,
      attachmentUrl: attachmentUrl || null,
      // ── CAPTURE OFFICE HOURS DATA ──
      capacity: postType === "office_hours" ? capacity || null : null,
      timeWindow: postType === "office_hours" ? timeWindow || null : null,
    });

    await post.save();

    const populated = await PulsePost.findById(post._id)
      .populate("author", "name profileImage role college company firmName")
      .populate("project", "title category stage");

    res.status(201).json({
      ...populated.toObject(),
      replyCount: 0,
      upvoteCount: 0,
      hasUpvoted: false,
      mentorUpvotes: 0,
      investorUpvotes: 0,
    });
  } catch (err) {
    console.error("POST /pulse error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------
// PUT /api/pulse/:postId
// ---------------------------------------------
exports.updatePost = async (req, res) => {
  try {
    const post = await PulsePost.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.author.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not authorised" });
    }

    const { headline, body, tags, attachmentUrl, urgency } = req.body;

    if (headline) post.headline = headline.trim();
    if (body) post.body = body.trim();
    if (tags) post.tags = tags.slice(0, 5);
    if (attachmentUrl !== undefined) post.attachmentUrl = attachmentUrl;
    if (urgency !== undefined) post.urgency = urgency;

    await post.save();

    const populated = await PulsePost.findById(post._id)
      .populate("author", "name profileImage role college company firmName")
      .populate("project", "title category stage");

    res.json(populated);
  } catch (err) {
    console.error("PUT /pulse/:postId error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------
// DELETE /api/pulse/:postId
// ---------------------------------------------
exports.deletePost = async (req, res) => {
  try {
    const post = await PulsePost.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.author.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not authorised" });
    }

    await PulsePost.findByIdAndDelete(req.params.postId);
    await PulseReply.deleteMany({ post: req.params.postId });

    res.json({ message: "Post deleted" });
  } catch (err) {
    console.error("DELETE /pulse/:postId error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------
// POST /api/pulse/:postId/upvote
// ---------------------------------------------
exports.toggleUpvote = async (req, res) => {
  try {
    const post = await PulsePost.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const userId = req.user.userId;
    const alreadyUpvoted = post.upvotes.some((id) => id.toString() === userId);

    if (alreadyUpvoted) {
      post.upvotes = post.upvotes.filter((id) => id.toString() !== userId);
    } else {
      post.upvotes.push(userId);

      if (post.author.toString() !== userId) {
        try {
          const notif = await Notification.create({
            recipient: post.author,
            sender: userId,
            type: "pulse_upvote",
            pulsePost: post._id,
            message: "boosted your Pulse post.",
          });
          const io = req.app.get("io");
          if (io) {
            const popNotif = await Notification.findById(notif._id).populate(
              "sender",
              "name profileImage role",
            );
            io.to(post.author.toString()).emit(
              "notification_received",
              popNotif,
            );
          }
        } catch (notifErr) {
          console.error("Upvote notification failed:", notifErr);
        }
      }
    }

    await post.save();

    await post.populate({ path: "upvotes", select: "role" });

    const mentorUpvotes = post.upvotes.filter(
      (u) => u.role === "mentor",
    ).length;
    const investorUpvotes = post.upvotes.filter(
      (u) => u.role === "investor",
    ).length;

    res.json({
      upvoteCount: post.upvotes.length,
      hasUpvoted: !alreadyUpvoted,
      mentorUpvotes,
      investorUpvotes,
    });
  } catch (err) {
    console.error("POST /pulse/:postId/upvote error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------
// POST /api/pulse/:postId/resolve
// ---------------------------------------------
exports.resolvePost = async (req, res) => {
  try {
    const post = await PulsePost.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.author.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not authorised" });
    }

    post.isResolved = !post.isResolved;
    await post.save();

    res.json({ isResolved: post.isResolved });
  } catch (err) {
    console.error("POST /pulse/:postId/resolve error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------
// POST /api/pulse/:postId/replies
// ---------------------------------------------
exports.addReply = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content?.trim()) {
      return res.status(400).json({ message: "Content is required" });
    }

    const post = await PulsePost.findById(req.params.postId);
    if (!post || post.isHidden) {
      return res.status(404).json({ message: "Post not found" });
    }

    const reply = new PulseReply({
      post: req.params.postId,
      author: req.user.userId,
      content: content.trim(),
    });

    await reply.save();

    const populated = await PulseReply.findById(reply._id).populate(
      "author",
      "name profileImage role college company",
    );

    const io = req.app.get("io");

    // ── REAL-TIME NOTIFICATION ──
    if (post.author.toString() !== req.user.userId) {
      try {
        const notif = await Notification.create({
          recipient: post.author,
          sender: req.user.userId,
          type: "pulse_reply",
          pulsePost: post._id,
          message: "replied to your Pulse post.",
        });

        if (io) {
          const popNotif = await Notification.findById(notif._id).populate(
            "sender",
            "name profileImage role",
          );
          io.to(post.author.toString()).emit("notification_received", popNotif);
        }
      } catch (notifErr) {
        console.error("Notification trigger failed:", notifErr);
      }
    }

    const repObj = populated.toObject();
    repObj.upvoteCount = 0;
    repObj.hasUpvoted = false;
    repObj.mentorUpvotes = 0;
    repObj.investorUpvotes = 0;

    res.status(201).json(repObj);
  } catch (err) {
    console.error("POST /pulse/:postId/replies error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------
// PUT /api/pulse/:postId/replies/:replyId
// ---------------------------------------------
exports.updateReply = async (req, res) => {
  try {
    const reply = await PulseReply.findById(req.params.replyId);
    if (!reply) return res.status(404).json({ message: "Reply not found" });

    if (reply.author.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not authorised" });
    }

    reply.content = req.body.content?.trim() || reply.content;
    reply.isEdited = true;
    await reply.save();

    const populated = await PulseReply.findById(reply._id).populate(
      "author",
      "name profileImage role college company",
    );

    res.json(populated);
  } catch (err) {
    console.error("PUT reply error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------
// DELETE /api/pulse/:postId/replies/:replyId
// ---------------------------------------------
exports.deleteReply = async (req, res) => {
  try {
    const reply = await PulseReply.findById(req.params.replyId).populate(
      "post",
      "author",
    );

    if (!reply) return res.status(404).json({ message: "Reply not found" });

    const isReplyAuthor = reply.author.toString() === req.user.userId;
    const isPostAuthor = reply.post?.author?.toString() === req.user.userId;

    if (!isReplyAuthor && !isPostAuthor) {
      return res.status(403).json({ message: "Not authorised" });
    }

    await PulseReply.findByIdAndDelete(req.params.replyId);
    res.json({ message: "Reply deleted" });
  } catch (err) {
    console.error("DELETE reply error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------
// POST /api/pulse/:postId/replies/:replyId/accept
// ---------------------------------------------
exports.acceptReply = async (req, res) => {
  try {
    const post = await PulsePost.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.author.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not authorised" });
    }

    await PulseReply.updateMany(
      { post: req.params.postId },
      { isAcceptedAnswer: false },
    );

    const reply = await PulseReply.findByIdAndUpdate(
      req.params.replyId,
      { isAcceptedAnswer: true },
      { new: true },
    ).populate("author", "name profileImage role college company");

    post.isResolved = true;
    await post.save();

    // ── NOTIFY STUDENT OF ACCEPTANCE ──
    if (reply.author._id.toString() !== req.user.userId) {
      const notif = await Notification.create({
        recipient: reply.author._id,
        sender: req.user.userId,
        type: "pulse_accepted",
        pulsePost: post._id,
        message: `marked your reply as the Verified Solution to: ${post.headline.substring(0, 30)}...`,
      });
      const io = req.app.get("io");
      if (io) {
        const popNotif = await Notification.findById(notif._id).populate("sender", "name profileImage role");
        io.to(reply.author._id.toString()).emit("notification_received", popNotif);
      }
    }

    res.json(reply);
  } catch (err) {
    console.error("POST accept reply error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
// ---------------------------------------------
// POST /api/pulse/:postId/replies/:replyId/upvote
// ---------------------------------------------
exports.toggleReplyUpvote = async (req, res) => {
  try {
    const reply = await PulseReply.findById(req.params.replyId);
    if (!reply) return res.status(404).json({ message: "Reply not found" });

    const userId = req.user.userId;
    const alreadyUpvoted = reply.upvotes.some((id) => id.toString() === userId);

    if (alreadyUpvoted) {
      reply.upvotes = reply.upvotes.filter((id) => id.toString() !== userId);
    } else {
      reply.upvotes.push(userId);

      // ── REAL-TIME NOTIFICATION: REPLY UPVOTE ──
      if (reply.author.toString() !== userId) {
        const notif = await Notification.create({
          recipient: reply.author,
          sender: userId,
          type: "pulse_reply_upvote",
          pulsePost: reply.post,
          message: "boosted your reply on the Pulse.",
        });
        const popNotif = await Notification.findById(notif._id).populate(
          "sender",
          "name profileImage role",
        );
        const io = req.app.get("io");
        if (io)
          io.to(reply.author.toString()).emit(
            "notification_received",
            popNotif,
          );
      }
    }

    await reply.save();

    // FIX: Using object syntax to prevent 500 error
    await reply.populate({ path: "upvotes", select: "role" });

    const mentorUpvotes = reply.upvotes.filter(
      (u) => u.role === "mentor",
    ).length;
    const investorUpvotes = reply.upvotes.filter(
      (u) => u.role === "investor",
    ).length;

    res.json({
      upvoteCount: reply.upvotes.length,
      hasUpvoted: !alreadyUpvoted,
      mentorUpvotes,
      investorUpvotes,
    });
  } catch (err) {
    console.error("POST /pulse/reply/upvote error:", err);
    res.status(500).json({ message: "Server error" });
  }
};