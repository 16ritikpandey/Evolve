const express = require('express');
const router = express.Router();
const passport = require('passport');
const jwt = require('jsonwebtoken');
const { 
  register, 
  login, 
  demoLogin,
  getMe, 
  completeOnboarding,
  changePassword,
  deleteAccount
} = require('../controllers/authController');
const auth = require('../middleware/auth');

// Dynamic Frontend URL check
const CLIENT_URL = process.env.FRONTEND_URL || 'http://localhost:5174';

// Social login is optional: without its client ID the provider is not registered
const requireProvider = (name) => (req, res, next) =>
  passport._strategy(name)
    ? next()
    : res.status(503).json({ message: `${name} login is not set up` });

// User Registration
router.post('/register', register);

// User Login
router.post('/login', login);

// Demo Login (no password, read-only)
router.post('/demo', demoLogin);

// Get Current User (Session check)
router.get('/me', auth, getMe);

// Complete Profile Onboarding
router.patch('/onboarding', auth, completeOnboarding);

// Change Password
router.put('/change-password', auth, changePassword);

// Delete Account
router.delete('/delete-account', auth, deleteAccount);

// GOOGLE OAuth ROUTES 
router.get('/google',
  requireProvider('google'),
  passport.authenticate('google', { 
    scope: ['profile', 'email'],
    session: false 
  })
);

router.get('/google/callback',
  requireProvider('google'),
  passport.authenticate('google', { 
    session: false, 
    failureRedirect: `${CLIENT_URL}/get-started` 
  }),
  (req, res) => {
    // Generate JWT
    const token = jwt.sign(
      { userId: req.user._id }, 
      process.env.JWT_SECRET, 
      { expiresIn: '7d' }
    );
    
    // Redirect to dynamic frontend with token
    const needsOnboarding = !req.user.hasCompletedOnboarding;
    res.redirect(`${CLIENT_URL}/auth/callback?token=${token}&onboarding=${needsOnboarding}`);
  }
);

// GITHUB OAuth ROUTES 
router.get('/github',
  requireProvider('github'),
  passport.authenticate('github', { 
    scope: ['user:email'],
    session: false 
  })
);

router.get('/github/callback',
  requireProvider('github'),
  passport.authenticate('github', { 
    session: false, 
    failureRedirect: `${CLIENT_URL}/get-started` 
  }),
  (req, res) => {
    // Generate JWT
    const token = jwt.sign(
      { userId: req.user._id }, 
      process.env.JWT_SECRET, 
      { expiresIn: '7d' }
    );
    
    // Redirect to dynamic frontend with token
    const needsOnboarding = !req.user.hasCompletedOnboarding;
    res.redirect(`${CLIENT_URL}/auth/callback?token=${token}&onboarding=${needsOnboarding}`);
  }
);

module.exports = router;