require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

const buildCrudRouter = require('./routes/crudFactory');
const authRoutes = require('./routes/auth');
const contactRoutes = require('./routes/contact');
const updates = require('./updates');
const { requireAuth, JWT_SECRET } = require('./middleware/auth');
const { connectDB, User } = require('./models');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Simple request logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
});

app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'Portfolio CMS API running' }));

// Issue short-lived update tokens
app.get('/api/updates/token', requireAuth, (req, res) => {
  const jwtLib = require('jsonwebtoken');
  const short = jwtLib.sign({ type: 'updates' }, JWT_SECRET, { expiresIn: '1m' });
  res.json({ token: short });
});

const settingsRoutes = require('./routes/settings');

app.use('/api/auth', authRoutes);
app.use('/api/projects', buildCrudRouter('projects'));
app.use('/api/skills', buildCrudRouter('skills'));
app.use('/api/blog', buildCrudRouter('blog'));
app.use('/api/contact', contactRoutes);
app.use('/api/settings', settingsRoutes);
app.get('/api/updates', updates.subscribe);

// attach Socket.IO for real-time two-way updates
const io = new Server(server, { cors: { origin: '*' } });
// validate incoming socket auth token (short-lived)
io.use((socket, next) => {
  const token = socket.handshake.auth && socket.handshake.auth.token;
  if (!token) return next(new Error('Unauthorized'));
  const jwtLib = require('jsonwebtoken');
  try {
    const decoded = jwtLib.verify(token, JWT_SECRET);
    socket.user = decoded;
    return next();
  } catch (err) {
    return next(new Error('Unauthorized'));
  }
});

io.on('connection', (socket) => {
  console.log('Socket connected', socket.id);
  // presence: broadcast number of clients
  io.emit('presence', { count: io.engine.clientsCount });

  socket.on('ping', (data) => {
    socket.emit('pong', { time: Date.now(), echo: data });
  });

  socket.on('disconnect', () => {
    io.emit('presence', { count: io.engine.clientsCount });
  });

});

updates.setIo(io);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

async function ensureProjectIndexes() {
  try {
    const db = mongoose.connection.db;
    if (!db) return;

    const projectsCollection = db.collection('projects');
    const indexes = await projectsCollection.indexes();
    const hasLegacySlugIndex = indexes.some(index => index.name === 'slug_1');

    if (hasLegacySlugIndex) {
      await projectsCollection.dropIndex('slug_1');
      console.log('Dropped legacy unique slug index from projects collection');
    }

    await projectsCollection.createIndex({ slug: 1 }, { unique: true, sparse: true, background: true });
    console.log('Ensured sparse unique slug index on projects');
  } catch (err) {
    console.warn('Could not normalize project slug index:', err.message);
  }
}

async function ensureAdminUser() {
  const adminEmail = 'admin@pravin.dev';
  const existing = await User.findOne({ email: adminEmail });
  if (existing) return;

  const bcrypt = require('bcryptjs');
  const passwordHash = bcrypt.hashSync('admin123', 10);

  await User.create({
    name: 'Pravin Kumar',
    email: adminEmail,
    passwordHash,
    role: 'admin'
  });
  console.log('Seeded default admin user:', adminEmail);
}

connectDB()
  .then(async () => {
    await ensureProjectIndexes();
    await ensureAdminUser();
    server.listen(PORT, () => {
      console.log(`🚀 Portfolio CMS API listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB', err);
    process.exit(1);
  });
