const mongoose = require('mongoose');
const Project = require('../models/Project');
const User = require('../models/User');

/**
 * Query filter for the projects a user may see:
 * public ones, their own, and "mentor_investor" ones for mentors and investors.
 */
async function visibleProjects(userId) {
  if (!mongoose.isValidObjectId(userId)) return { visibility: 'public' };

  const user = await User.findById(userId).select('role').lean();
  const allowed = ['mentor', 'investor'].includes(user?.role)
    ? ['public', 'mentor_investor']
    : ['public'];

  return {
    $or: [
      { visibility: { $in: allowed } },
      { creator: new mongoose.Types.ObjectId(userId) },
    ],
  };
}

async function canViewProject(projectId, userId) {
  const visible = await visibleProjects(userId);
  return Boolean(await Project.exists({ $and: [{ _id: projectId }, visible] }));
}

module.exports = { visibleProjects, canViewProject };
