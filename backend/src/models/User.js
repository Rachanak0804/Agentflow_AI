const mongoose = require('mongoose');
const { createModel } = require('./modelAdapter');

const userSchema = {
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'operator'], default: 'operator' },
  lastLogin: { type: Date },
};

const User = createModel('User', userSchema, 'users');

module.exports = User;
