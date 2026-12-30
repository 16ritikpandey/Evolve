const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      userId: decoded.userId || decoded.id || decoded._id
    };

    if (!req.user.userId) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }

    // Demo logins are public, so they can only read. AI matching has its own limits in demoAi.
    if (decoded.isDemo) {
      req.user.isDemo = true;
      if (!['GET', 'HEAD'].includes(req.method) && req.baseUrl !== '/api/ai') {
        return res.status(403).json({
          message: 'This is a demo account, so changes are not saved',
          code: 'DEMO_READ_ONLY',
        });
      }
    }

    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};