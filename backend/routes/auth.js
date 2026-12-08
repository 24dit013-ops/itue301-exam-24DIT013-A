const router = require('express').Router();
const bcrypt = require('bcrypt'), jwt = require('jsonwebtoken');
const { User } = require('../models');
const bad = (res, code, message) => res.status(code).json({ success: false, message });

router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body || {}; // role is ignored
  if (typeof password !== 'string' || password.length < 6) return bad(res, 400, 'Password needs 6+ characters');
  const u = await User.create({ name, email, phone, password: await bcrypt.hash(password, 10), role: 'patient' });
  res.status(201).json({ success: true, user: { id: u._id, name: u.name, email: u.email, role: u.role } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') return bad(res, 400, 'Email and password required');
  const u = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!u || !(await bcrypt.compare(password, u.password))) return bad(res, 401, 'Wrong email or password');
  const token = jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token, user: { id: u._id, name: u.name, email: u.email, role: u.role } });
});
module.exports = router;
