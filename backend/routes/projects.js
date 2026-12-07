const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const projectController = require('../controllers/projectController');
const applicationController = require('../controllers/applicationController');

router.get('/search', projectController.searchProjects);
router.get('/my-projects', auth, projectController.getMyProjects);

// NOTE: Specific routes MUST come before dynamic ID routes (/:id)
// otherwise Express will think "pipeline" is an ID
router.get('/pipeline', auth, projectController.getVenturePipeline);

router.post('/', auth, projectController.createProject);

// REPLACED: Added optionalAuth middleware configuration to decode tokens for logged-in mentors
router.get('/', optionalAuth, projectController.getAllProjects);

router.get('/:id', projectController.getProjectById);
router.put('/:id', auth, projectController.updateProject);
router.delete('/:id', auth, projectController.deleteProject);
router.post('/:id/like', auth, projectController.toggleLike);
router.post('/:id/team', auth, projectController.addTeamMember);
router.delete('/:id/team/:userId', auth, projectController.removeTeamMember);
router.post('/:id/invite', auth, projectController.inviteTeammate);
router.patch('/:id/visibility', auth, projectController.updateVisibility);

// Applications
router.post('/:id/apply', auth, applicationController.apply);
router.get('/:id/applications', auth, applicationController.getApplications);

// ─── NEW BOUNTY SYSTEM ROUTES ───
router.post('/:id/bounties', auth, projectController.createBounty);
router.post('/:id/bounties/:bountyId/claim', auth, projectController.claimBounty);
router.post('/:id/bounties/:bountyId/complete', auth, projectController.completeBounty);

module.exports = router;