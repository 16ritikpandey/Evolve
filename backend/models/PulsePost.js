const mongoose = require('mongoose');

const pulsePostSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Optional — not every post is tied to a project
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
      index: true,
    },

    // 'update'      — student sharing build progress
    // 'help'        — someone is stuck and needs help
    // 'milestone'   — celebrating a win
    // 'feedback'    — requesting community feedback
    // 'question'    — open question (mentor / investor / student)
    // 'office_hours'— mentor availability
    // 'insight'     — mentor sharing expertise
    // 'thesis'      — investor sharing thesis
    postType: {
      type: String,
      enum: ['update', 'help', 'milestone', 'feedback', 'question', 'office_hours', 'insight', 'thesis'],
      required: true,
      index: true,
    },

    headline: {
      type: String,
      required: true,
      maxlength: 120,
    },

    body: {
      type: String,
      required: true,
      maxlength: 2000,
    },

    // For 'help' posts only
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high', null],
      default: null,
    },

    // For 'help' posts — marked true when the problem is solved
    isResolved: {
      type: Boolean,
      default: false,
      index: true,
    },

    // For 'feedback' posts — who should ideally respond
    targetAudience: {
      type: String,
      enum: ['anyone', 'mentors', 'investors', 'peers', null],
      default: 'anyone',
    },

    // For 'milestone' posts
    milestoneType: {
      type: String,
      enum: [
        'users', 'revenue', 'hackathon', 'first_customer', 
        'partnership', 'open_source', 'press', 'other', null
      ],
      default: null,
    },

    // ── NEW: Office Hours fields ──
    capacity: {
      type: Number,
      default: null,
    },
    timeWindow: {
      type: Date,
      default: null,
    },

    // Searchable tags
    tags: {
      type: [String],
      default: [],
    },

    // Optional attachment
    attachmentUrl: {
      type: String,
      default: null,
    },

    // Upvotes
    upvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],

    sourceFeedbackId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Feedback',
      default: null,
    },

    isHidden: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compound indexes
pulsePostSchema.index({ isHidden: 1, createdAt: -1 });
pulsePostSchema.index({ postType: 1, createdAt: -1 });
pulsePostSchema.index({ project: 1, createdAt: -1 });

module.exports = mongoose.model('PulsePost', pulsePostSchema);