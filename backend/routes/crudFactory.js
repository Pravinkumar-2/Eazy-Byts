const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const updates = require('../updates');
const { Project, Skill, BlogPost } = require('../models');

const modelMap = {
  projects: Project,
  skills: Skill,
  blog: BlogPost
};

function buildCrudRouter(collectionName) {
  const router = express.Router();
  const Model = modelMap[collectionName];
  if (!Model) {
    throw new Error(`No model configured for collection ${collectionName}`);
  }

  router.get('/', async (req, res) => {
    const items = await Model.find().sort({ createdAt: -1 });
    res.json(items);
  });

  router.get('/:id', async (req, res) => {
    const item = await Model.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  });

  router.post('/', requireAdmin, async (req, res) => {
    try {
      const payload = { ...req.body };
      if (collectionName === 'blog' && typeof payload.title === 'string') {
        payload.title = payload.title.trim();
      }
      if (collectionName === 'blog' && !payload.title) {
        payload.title = 'Untitled Post';
      }

      const item = new Model(payload);
      await item.save();
      try { updates.broadcast(collectionName, 'created', item.toJSON()); } catch (e) {}
      res.status(201).json(item);
    } catch (error) {
      const statusCode = error?.name === 'ValidationError' ? 400 : 500;
      res.status(statusCode).json({
        message: error?.message || 'Failed to create item',
        error: error?.message || 'Unknown error'
      });
    }
  });

  router.put('/:id', requireAdmin, async (req, res) => {
    const item = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!item) return res.status(404).json({ message: 'Not found' });
    try { updates.broadcast(collectionName, 'updated', item.toJSON()); } catch (e) {}
    res.json(item);
  });

  router.delete('/:id', requireAdmin, async (req, res) => {
    const item = await Model.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    try { updates.broadcast(collectionName, 'deleted', { id: item.id }); } catch (e) {}
    res.json({ message: 'Deleted successfully' });
  });

  return router;
}

module.exports = buildCrudRouter;
