const Project = require('../models/Project');
const { canViewProject } = require('../utils/projectVisibility');

/**
 * Middleware: stops users from reaching a project they may not see.
 * A missing project passes through, so the controller can answer with its own 404.
 */
module.exports = async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.params.id;
    if (await canViewProject(projectId, req.user?.userId)) return next();

    const project = await Project.findById(projectId).select('visibility').lean();
    if (!project) return next();

    res.status(403).json({
      message: 'You do not have access to this project',
      visibility: project.visibility,
    });
  } catch (error) {
    if (error.name === 'CastError') return next();
    next(error);
  }
};
