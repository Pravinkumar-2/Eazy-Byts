const mongoose = require('mongoose');
const User = require('./user');
const Project = require('./project');
const Skill = require('./skill');
const BlogPost = require('./blogPost');
const Message = require('./message');
const Setting = require('./setting');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/portfolio_cms';

function connectDB() {
  return mongoose.connect(MONGO_URI);
}

module.exports = {
  connectDB,
  User,
  Project,
  Skill,
  BlogPost,
  Message,
  Setting
};
