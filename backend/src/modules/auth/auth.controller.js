const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('./auth.model');

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function validateRegister({ name, email, password }) {
  const errors = [];
  if (!name?.trim())                          errors.push('Name is required');
  if (!email || !/\S+@\S+\.\S+/.test(email)) errors.push('Valid email is required');
  if (!password || password.length < 6)       errors.push('Password must be at least 6 characters');
  return errors;
}

function validateLogin({ email, password }) {
  const errors = [];
  if (!email || !/\S+@\S+\.\S+/.test(email)) errors.push('Valid email is required');
  if (!password)                              errors.push('Password is required');
  return errors;
}

async function register(req, res, next) {
  try {
    const errors = validateRegister(req.body);
    if (errors.length) return res.status(422).json({ errors });

    const { name, email, password } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 12);
    const user   = await User.create({ name, email, password: hashed });
    const token  = signToken(user);

    res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const errors = validateLogin(req.body);
    if (errors.length) return res.status(422).json({ errors });

    const { email, password } = req.body;

    const user  = await User.findOne({ where: { email } });
    if (!user)  return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = signToken(user);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };
