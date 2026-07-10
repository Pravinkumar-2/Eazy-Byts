const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const { sendContactNotification } = require('../email');
const { Message } = require('../models');
const updates = require('../updates');

const router = express.Router();

// POST /api/contact - public: visitors submit the contact form
router.post('/', async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Name, email and message are required' });
  }

  const entry = new Message({
    name,
    email: email.toLowerCase(),
    subject: subject || '(no subject)',
    message,
    receivedAt: new Date()
  });

  await entry.save();
  updates.broadcast('messages', 'created', entry.toJSON());

  try {
    const result = await sendContactNotification(entry.toJSON());
    if (result && result.preview) {
      return res.status(201).json({ message: 'Message received', previewUrl: result.preview });
    }
  } catch (err) {
    // ignore send errors for now
  }

  res.status(201).json({ message: 'Message received' });
});

// GET /api/contact - admin only: view submitted messages
router.get('/', requireAdmin, async (req, res) => {
  const messages = await Message.find().sort({ receivedAt: -1 });
  res.json(messages);
});

module.exports = router;
