// Simple Server-Sent Events (SSE) broadcaster for real-time updates
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('./middleware/auth');
const clients = new Set();
let ioRef = null;

function verifyTokenFromReq(req) {
  const header = (req.headers.authorization || '');
  const token = header.startsWith('Bearer ') ? header.slice(7) : (req.query && req.query.token ? req.query.token : null);
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded.type === 'updates' ? decoded : null;
  } catch (e) {
    return null;
  }
}

function subscribe(req, res) {
  const decoded = verifyTokenFromReq(req);
  if (!decoded) return res.status(401).json({ message: 'Missing or invalid updates token' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders && res.flushHeaders();

  const client = res;
  clients.add(client);

  // keep connection alive with a comment every 20s
  const keepAlive = setInterval(() => {
    try { client.write(': keep-alive\n\n'); } catch (e) {}
  }, 20000);

  req.on('close', () => {
    clearInterval(keepAlive);
    clients.delete(client);
  });
}

function setIo(io) {
  ioRef = io;
}

function broadcast(resource, action, payload) {
  const message = { resource, action, payload, timestamp: new Date().toISOString() };
  const data = JSON.stringify(message);

  // SSE clients
  for (const res of clients) {
    try {
      res.write(`event: update\ndata: ${data}\n\n`);
    } catch (e) {
      // ignore
    }
  }

  // socket.io clients
  if (ioRef) {
    try { ioRef.emit('update', message); } catch (e) {}
  }
}

module.exports = { subscribe, broadcast, setIo };
