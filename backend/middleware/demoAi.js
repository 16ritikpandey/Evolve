const { demoProjectIds } = require('../demo/data');

const DAY = 24 * 60 * 60 * 1000;
const TEN_MINUTES = 10 * 60 * 1000;
const cache = new Map();

/**
 * Middleware: lets demo visitors run AI matching without spending Gemini quota on each click.
 * They can use only the sample projects, and each AI result is made once and then reused.
 * A failure or a skill match is kept only for ten minutes, so AI returns once it works again.
 */
module.exports = (kind) => async (req, res, next) => {
  if (!req.user.isDemo) return next();

  const { projectId } = req.params;
  if (!demoProjectIds.includes(projectId)) {
    return res.status(403).json({ message: 'The demo can match only the sample projects', code: 'DEMO_READ_ONLY' });
  }

  const key = `${kind}:${projectId}`;
  const saved = cache.get(key);
  if (saved && saved.expires > Date.now()) {
    const { status, body } = await saved.result;
    return res.status(status).json(body);
  }

  const entry = { expires: Date.now() + TEN_MINUTES };
  const json = res.json.bind(res);
  entry.result = new Promise((resolve) => {
    res.json = (body) => {
      if (body?.matchedBy === 'ai') entry.expires = Date.now() + DAY;
      resolve({ status: res.statusCode, body });
      return json(body);
    };
  });
  cache.set(key, entry);
  next();
};
