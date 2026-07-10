require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { connectDB, User, Project, Skill, BlogPost, Message, Setting } = require('./models');

async function runMigration() {
  const dbPath = path.join(__dirname, 'data', 'db.json');
  const raw = fs.readFileSync(dbPath, 'utf-8');
  const data = JSON.parse(raw);

  await connectDB();

  console.log('Clearing existing collections...');
  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    Skill.deleteMany({}),
    BlogPost.deleteMany({}),
    Message.deleteMany({}),
    Setting.deleteMany({})
  ]);

  console.log('Inserting users...');
  if (Array.isArray(data.users) && data.users.length) {
    await User.insertMany(data.users.map((user) => ({
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role || 'admin',
      createdAt: user.createdAt ? new Date(user.createdAt) : undefined,
      updatedAt: user.updatedAt ? new Date(user.updatedAt) : undefined
    })));
  }

  console.log('Inserting projects...');
  if (Array.isArray(data.projects) && data.projects.length) {
    await Project.insertMany(data.projects.map((project) => ({
      emoji: project.emoji,
      title: project.title,
      excerpt: project.excerpt,
      desc: project.desc,
      category: project.category,
      tags: project.tags || [],
      link: project.link,
      repo: project.repo,
      image: project.image,
      featured: project.featured || false,
      published: project.published !== false,
      createdAt: project.createdAt ? new Date(project.createdAt) : undefined,
      updatedAt: project.updatedAt ? new Date(project.updatedAt) : undefined
    })));
  }

  console.log('Inserting skills...');
  if (Array.isArray(data.skills) && data.skills.length) {
    await Skill.insertMany(data.skills.map((skill, index) => ({
      emoji: skill.emoji,
      name: skill.name,
      pct: typeof skill.pct === 'number' ? skill.pct : 0,
      image: skill.image,
      order: skill.order || index
    })));
  }

  console.log('Inserting blog posts...');
  if (Array.isArray(data.blog) && data.blog.length) {
    await BlogPost.insertMany(data.blog.map((post) => ({
      emoji: post.emoji,
      date: post.date,
      title: post.title,
      excerpt: post.excerpt,
      content: post.content || '',
      published: post.published !== false,
      tags: post.tags || [],
      image: post.image,
      createdAt: post.createdAt ? new Date(post.createdAt) : undefined,
      updatedAt: post.updatedAt ? new Date(post.updatedAt) : undefined
    })));
  }

  console.log('Inserting messages...');
  if (Array.isArray(data.messages) && data.messages.length) {
    await Message.insertMany(data.messages.map((message) => ({
      name: message.name,
      email: message.email,
      subject: message.subject,
      message: message.message,
      read: message.read || false,
      replied: message.replied || false,
      receivedAt: message.receivedAt ? new Date(message.receivedAt) : new Date(),
      createdAt: message.createdAt ? new Date(message.createdAt) : message.receivedAt ? new Date(message.receivedAt) : new Date()
    })));
  }

  console.log('Migration complete.');
  mongoose.disconnect();
}

runMigration().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
