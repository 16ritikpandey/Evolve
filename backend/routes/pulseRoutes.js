// routes/pulseRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const pulseController = require('../controllers/pulseController');

// ---------------------------------------------
// Pulse Posts Routes
// ---------------------------------------------
// Added auth middleware so we can track if the current user has upvoted posts
router.get('/', auth, pulseController.getGlobalFeed);
router.get('/stats', pulseController.getStats);
router.get('/:postId', auth, pulseController.getPostById);

// This route handles creation of all types including 'update', 'help', 'milestone', 'feedback', 'question', and 'office_hours'
router.post('/', auth, pulseController.createPost);
router.put('/:postId', auth, pulseController.updatePost);
router.delete('/:postId', auth, pulseController.deletePost);

// ---------------------------------------------
// Post Actions Routes
// ---------------------------------------------
router.post('/:postId/upvote', auth, pulseController.toggleUpvote);
router.post('/:postId/resolve', auth, pulseController.resolvePost);

// ---------------------------------------------
// Replies Routes
// ---------------------------------------------
router.post('/:postId/replies', auth, pulseController.addReply);
router.put('/:postId/replies/:replyId', auth, pulseController.updateReply);
router.delete('/:postId/replies/:replyId', auth, pulseController.deleteReply);
router.post('/:postId/replies/:replyId/accept', auth, pulseController.acceptReply);

// New: Upvote a reply
router.post('/:postId/replies/:replyId/upvote', auth, pulseController.toggleReplyUpvote);

module.exports = router;