const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const projectAccess = require('../middleware/projectAccess');
const feedbackController = require('../controllers/feedbackController');

// ---------------------------------------------
// GET /api/feedback/project/:projectId
// Returns all feedback for a specific project
// Anyone who can see the project can read its feedback
// ---------------------------------------------
router.get('/project/:projectId', optionalAuth, projectAccess, feedbackController.getProjectFeedback);

// ---------------------------------------------
// POST /api/feedback/project/:projectId
// Add feedback to a project
// Auth required - mentors and investors primarily,
// but any authenticated user can leave feedback
// ---------------------------------------------
router.post('/project/:projectId', auth, projectAccess, feedbackController.addFeedback);

// ---------------------------------------------
// PUT /api/feedback/:feedbackId
// Edit your own feedback
// ---------------------------------------------
router.put('/:feedbackId', auth, feedbackController.updateFeedback);

// ---------------------------------------------
// DELETE /api/feedback/:feedbackId
// Author or project owner can delete feedback
// ---------------------------------------------
router.delete('/:feedbackId', auth, feedbackController.deleteFeedback);

module.exports = router;