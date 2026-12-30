const express = require('express');
const router = express.Router({ mergeParams: true }); 
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const projectAccess = require('../middleware/projectAccess');
const commentController = require('../controllers/commentController');

// @route   GET /api/projects/:id/comments
// Access: Public
router.get('/', optionalAuth, projectAccess, commentController.getComments);

// @route   POST /api/projects/:id/comments
// Access: Private
router.post('/', auth, projectAccess, commentController.addComment);

// @route   PUT /api/projects/:id/comments/:commentId
// Access: Private (Only comment author)
router.put('/:commentId', auth, commentController.editComment);

// @route   DELETE /api/projects/:id/comments/:commentId
// Access: Private (Author or Project Owner)
router.delete('/:commentId', auth, commentController.deleteComment);

module.exports = router;