const Project = require('../models/Project');
const User = require('../models/User');
const Notification = require('../models/Notification');
const mongoose = require('mongoose');
const { io } = require('../server');

/**
 * @desc    Create new project
 * @route   POST /api/projects
 * @access  Private
 */
exports.createProject = async (req, res, next) => {
  try {
    if (!req.user || !req.user.userId) {
      return res.status(401).json({ message: "Unauthorized: Please log in to create a project." });
    }

    const {
      title, tagline, description, category, stage, teamSize,
      lookingFor, tags, demoUrl, githubUrl, images, visibility
    } = req.body;

    const project = new Project({
      title,
      tagline,
      description,
      category,
      stage,
      teamSize,
      lookingFor,
      tags,
      demoUrl,
      githubUrl,
      images,
      visibility: visibility || 'private',
      creator: req.user.userId
    });

    await project.save();
    await project.populate('creator', 'name role college profileImage');

    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all projects with optional filters and advanced tab feeds
 * @route   GET /api/projects
 * @access  Public (Contextualized if logged in)
 */
exports.getAllProjects = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const userId = req.user?.userId || null;
    let userRole = req.user?.role || null;
    let userCollege = null;

    if (userId) {
      const userObj = await User.findById(userId).lean();
      if (userObj) {
        userRole = userObj.role;
        userCollege = userObj.college;
      }
    }

    let visibilityFilter;
    if (!userId) {
      visibilityFilter = { visibility: 'public' };
    } else if (userRole === 'mentor' || userRole === 'investor') {
      visibilityFilter = { visibility: { $in: ['public', 'mentor_investor'] } };
    } else {
      visibilityFilter = {
        $or: [
          { visibility: 'public' },
          { creator: userId }
        ]
      };
    }

    const { category, stage, lookingFor, search, tab } = req.query;
    const parametersFilter = {};

    if (category && category !== 'All') parametersFilter.category = category;
    if (stage && stage !== 'All') parametersFilter.stage = stage;
    if (lookingFor && lookingFor !== 'All') parametersFilter.lookingFor = { $in: [lookingFor] };
    
    if (search) {
      parametersFilter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tagline: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const matchQuery = { ...visibilityFilter, ...parametersFilter };

    if (tab === 'college' && userCollege) {
      const campusUsers = await User.find({ college: userCollege }).select('_id').lean();
      matchQuery.creator = { $in: campusUsers.map(u => u._id) };
    }

    let projects;
    let totalProjects;

    if (tab === 'trending') {
      const pipeline = [
        { $match: matchQuery },
        { $lookup: { from: 'comments', localField: '_id', foreignField: 'project', as: 'projectComments' } },
        {
          $addFields: {
            likesCount: { $size: { $ifNull: ['$likes', []] } },
            teamCount: { $size: { $ifNull: ['$teamMembers', []] } },
            commentsCount: { $size: { $ifNull: ['$projectComments', []] } }
          }
        },
        {
          $addFields: {
            trendingScore: {
              $add: [
                { $ifNull: ['$viewCount', 0] },
                { $multiply: ['$likesCount', 4] },
                { $multiply: ['$teamCount', 3] },
                { $multiply: ['$commentsCount', 5] }
              ]
            }
          }
        },
        { $sort: { trendingScore: -1, createdAt: -1 } },
        { $skip: skip },
        { $limit: limit }
      ];

      projects = await Project.aggregate(pipeline);
      projects = await Project.populate(projects, { path: 'creator', select: 'name role college profileImage' });
      totalProjects = await Project.countDocuments(matchQuery);
    } else {
      projects = await Project.find(matchQuery)
        .populate('creator', 'name role college profileImage')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      totalProjects = await Project.countDocuments(matchQuery);
    }

    res.status(200).json({ 
      projects, 
      totalPages: Math.ceil(totalProjects / limit), 
      currentPage: page, 
      totalProjects 
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search and filter projects
 * @route   GET /api/projects/search
 * @access  Public
 */
exports.searchProjects = async (req, res, next) => {
  try {
    const { category, stage, search, lookingFor, tags } = req.query;
    let query = {};

    if (category) {
      query.category = category;
    }
    if (stage) {
      query.stage = stage;
    }
    if (lookingFor) {
      query.lookingFor = { $in: [lookingFor] };
    }
    if (tags) {
      const tagArray = tags.split(',');
      query.tags = { $in: tagArray };
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tagline: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const projects = await Project.find(query)
      .populate('creator', 'name role college profileImage')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json(projects);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get highly rated projects for Investor Deal Flow
 * @route   GET /api/projects/pipeline
 * @access  Private
 */
exports.getVenturePipeline = async (req, res, next) => {
  try {
    const projects = await Project.find({
      $and: [
        { lookingFor: { $in: ['investor'] } },
        {
          $or: [
            { stage: { $in: ['mvp', 'launched'] } },
            { readinessScore: { $gte: 50 } },
            { isMentorValidated: true }
          ]
        }
      ]
    })
      .populate('creator', 'name role profileImage')
      .sort({ readinessScore: -1, createdAt: -1 })
      .limit(20)
      .lean();

    res.json(projects);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single project by ID (and increment view count)
 * @route   GET /api/projects/:id
 * @access  Public
 */
exports.getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewCount: 1, weeklyViews: 1 } },
      { new: true }
    )
      .populate('creator', 'name role college profileImage bio linkedIn github')
      .populate('teamMembers', 'name role profileImage')
      .lean();

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Project not found' });
    }
    next(error);
  }
};

/**
 * @desc    Update project
 * @route   PUT /api/projects/:id
 * @access  Private (Only creator)
 */
exports.updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.creator.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to update this project' });
    }

    const allowedUpdates = [
      'title', 'tagline', 'description', 'category', 'stage',
      'teamSize', 'lookingFor', 'tags', 'demoUrl', 'githubUrl', 'images',
      'fundingAsk', 'equity', 'pitchDeckUrl', 'tractionMetrics', 
      'readinessScore', 'isMentorValidated', 'visibility'
    ];

    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        project[key] = req.body[key];
      }
    });

    await project.save();
    await project.populate('creator', 'name role college');

    res.json(project);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update project visibility toggle
 * @route   PATCH /api/projects/:id/visibility
 * @access  Private (Only creator)
 */
exports.updateVisibility = async (req, res, next) => {
  try {
    const { visibility } = req.body;
    const allowed = ['private', 'mentor_investor', 'public'];

    if (!allowed.includes(visibility)) {
      return res.status(400).json({ message: 'Invalid visibility value' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.creator.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    project.visibility = visibility;
    await project.save();

    res.json({ visibility: project.visibility });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete project
 * @route   DELETE /api/projects/:id
 * @access  Private (Only creator)
 */
exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.creator.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this project' });
    }

    await project.deleteOne();
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Like/Unlike a project (toggle)
 * @route   POST /api/projects/:id/like
 * @access  Private
 */
exports.toggleLike = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const userId = req.user.userId;
    const likeIndex = project.likes.findIndex(id => id.toString() === userId);
    let isLiked;

    if (likeIndex > -1) {
      project.likes.splice(likeIndex, 1);
      project.weeklyLikes = Math.max((project.weeklyLikes || 0) - 1, 0);
      isLiked = false;
    } else {
      project.likes.push(userId);
      project.weeklyLikes = (project.weeklyLikes || 0) + 1;
      isLiked = true;
    }

    await project.save();

    if (isLiked && project.creator.toString() !== userId) {
      const notif = await Notification.create({
        recipient: project.creator,
        sender: userId,
        type: 'project_like',
        project: project._id,
        message: `Someone liked your project "${project.title}"`
      });

      io.to(project.creator.toString()).emit('notification_received', notif);
      io.to(project.creator.toString()).emit('project_liked', {
        projectId: project._id,
        likes: project.likes.length
      });
    }

    res.json({
      likes: project.likes.length,
      isLiked,
      message: isLiked ? 'Project liked' : 'Project unliked'
    });
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({ message: 'Error toggling like' });
  }
};

/**
 * @desc    Get projects created by current user
 * @route   GET /api/projects/my-projects
 * @access  Private
 */
exports.getMyProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ creator: req.user.userId })
      .sort({ createdAt: -1 })
      .lean();

    res.json(projects);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add team member to project
 * @route   POST /api/projects/:id/team
 * @access  Private (Only creator)
 */
exports.addTeamMember = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.creator.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (project.teamMembers.includes(userId)) {
      return res.status(400).json({ message: 'User is already a team member' });
    }

    project.teamMembers.push(userId);
    await project.save();
    await project.populate('teamMembers', 'name role profileImage');

    res.json(project);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove team member from project
 * @route   DELETE /api/projects/:id/team/:userId
 * @access  Private (Only creator)
 */
exports.removeTeamMember = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.creator.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    project.teamMembers = project.teamMembers.filter(
      id => id.toString() !== req.params.userId
    );

    await project.save();
    res.json({ message: 'Team member removed successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Invite a user to join the project team
 * @route   POST /api/projects/:id/invite
 * @access  Private (Only creator)
 */
exports.inviteTeammate = async (req, res, next) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required to send an invite' });
    }

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.creator.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to invite users to this project' });
    }

    if (project.teamMembers.includes(userId) || project.creator.toString() === userId) {
      return res.status(400).json({ message: 'User is already on the team' });
    }

    const existingNotif = await Notification.findOne({
      recipient: userId,
      sender: req.user.userId,
      project: project._id,
      type: 'project_invite'
    });

    if (existingNotif) {
      return res.status(400).json({ message: 'Invitation already sent to this user' });
    }

    const notif = await Notification.create({
      recipient: userId,
      sender: req.user.userId,
      type: 'project_invite',
      project: project._id,
      message: `invited you to join their project "${project.title}"`
    });

    io.to(userId.toString()).emit('notification_received', notif);

    res.json({ success: true, message: 'Invitation sent successfully!' });
  } catch (error) {
    next(error);
  }
};

// ─── NEW BOUNTY SYSTEM LOGIC ───

/**
 * @desc    Create a new bounty for a project
 * @route   POST /api/projects/:id/bounties
 * @access  Private (Only creator)
 */
exports.createBounty = async (req, res, next) => {
  try {
    const { title, description, reward } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.creator.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to create bounties' });
    }

    project.bounties.push({ title, description, reward });
    await project.save();

    res.status(201).json({ message: 'Bounty created successfully', project });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Claim a bounty and attach submitted work evidence
 * @route   POST /api/projects/:id/bounties/:bountyId/claim
 * @access  Private
 */
exports.claimBounty = async (req, res, next) => {
  try {
    const { submissionUrl, submissionText } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const bounty = project.bounties.id(req.params.bountyId);
    if (!bounty) return res.status(404).json({ message: 'Bounty not found' });
    if (bounty.status !== 'open') return res.status(400).json({ message: 'Bounty is no longer open' });

    bounty.status = 'claimed';
    bounty.claimedBy = req.user.userId;
    bounty.submissionUrl = submissionUrl || "";
    bounty.submissionText = submissionText || "";
    await project.save();

    // Populate claimant details before returning data to the frontend
    await project.populate('bounties.claimedBy', 'name role profileImage');

    const notif = await Notification.create({
      recipient: project.creator,
      sender: req.user.userId,
      type: 'bounty_update',
      project: project._id,
      message: `submitted work for the bounty "${bounty.title}" on your project.`
    });
    io.to(project.creator.toString()).emit('notification_received', notif);

    res.json({ message: 'Bounty submitted successfully', project });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Complete a bounty and issue rewards
 * @route   POST /api/projects/:id/bounties/:bountyId/complete
 * @access  Private (Only creator)
 */
exports.completeBounty = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.creator.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to mark bounties complete' });
    }

    const bounty = project.bounties.id(req.params.bountyId);
    if (!bounty) return res.status(404).json({ message: 'Bounty not found' });
    if (bounty.status !== 'claimed') return res.status(400).json({ message: 'Bounty must be claimed to be completed' });

    bounty.status = 'completed';
    await project.save();

    const claimedUser = await User.findById(bounty.claimedBy);
    if (claimedUser) {
      claimedUser.reputationPoints = (claimedUser.reputationPoints || 0) + 50;
      if (!claimedUser.badges.includes('Open Source Contributor')) {
        claimedUser.badges.push('Open Source Contributor');
      }
      await claimedUser.save();

      const notif = await Notification.create({
        recipient: claimedUser._id,
        sender: req.user.userId,
        type: 'bounty_update',
        project: project._id,
        message: `marked your bounty "${bounty.title}" as completed! You earned 50 Reputation Points.`
      });
      io.to(claimedUser._id.toString()).emit('notification_received', notif);
    }

    res.json({ message: 'Bounty completed and rewards issued', project });
  } catch (error) {
    next(error);
  }
};