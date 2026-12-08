const jwt = require('jsonwebtoken');
module.exports = (req, res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ');
  try {
    if (type !== 'Bearer') throw new Error();
    const { id, role } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id, role };
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Missing, invalid or expired token' });
  }
};
