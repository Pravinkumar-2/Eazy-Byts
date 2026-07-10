const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const { Setting } = require('../models');
const updates = require('../updates');

const router = express.Router();

// GET /api/settings - public: retrieve CMS settings
router.get('/', async (req, res) => {
  const settings = await Setting.find();
  res.json(settings.reduce((acc, item) => ({ ...acc, [item.key]: item.value }), {}));
});

// PUT /api/settings/:key - admin only: update a single setting
router.put('/:key', requireAdmin, async (req, res) => {
  const { key } = req.params;
  const { value, description } = req.body;
  if (value === undefined) {
    return res.status(400).json({ message: 'Value is required' });
  }

  const setting = await Setting.findOneAndUpdate(
    { key },
    { value, description, updatedAt: new Date() },
    { new: true, upsert: true, runValidators: true }
  );

  updates.broadcast('settings', 'updated', setting.toJSON());
  res.json(setting);
});

module.exports = router;
