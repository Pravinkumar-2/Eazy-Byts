import type { Config, Context } from '@netlify/functions';
import { and, desc, eq, gt } from 'drizzle-orm';
import { createHash, pbkdf2Sync, randomBytes, timingSafeEqual } from 'node:crypto';
import { db } from '../../db/index.js';
import { blogPosts, contactMessages, projects, sessions, skills, users } from '../../db/schema.js';

type JsonRecord = Record<string, unknown>;

const jsonHeaders = { 'Content-Type': 'application/json' };
const resourceTables = { projects, skills, blog: blogPosts } as const;
const seedData = {
  projects: [
    { emoji: '🚗', title: 'Car Booking Application', description: 'A web app to book cars online with real-time availability.', tags: ['React', 'Node.js', 'MongoDB'], category: 'web', link: '#' },
    { emoji: '📊', title: 'Expense Tracker', description: 'Track income and expenses with charts and reports.', tags: ['React', 'Express', 'MongoDB'], category: 'web', link: '#' },
    { emoji: '🤖', title: 'AI Chatbot', description: 'AI chatbot using NLP for smart conversations.', tags: ['Python', 'NLP', 'TensorFlow'], category: 'ai', link: '#' },
  ],
  skills: [
    { emoji: '⚛️', name: 'React JS', pct: 85 },
    { emoji: '🟩', name: 'Node.js', pct: 80 },
    { emoji: '🎨', name: 'HTML / CSS', pct: 95 },
    { emoji: '📜', name: 'JavaScript', pct: 88 },
    { emoji: '🍃', name: 'MongoDB', pct: 75 },
    { emoji: '🐍', name: 'Python', pct: 70 },
  ],
  blog: [
    { emoji: '📝', date: 'June 2026', title: 'Building a CMS-Powered Portfolio', excerpt: 'How I designed a dynamic portfolio backed by a REST API.' },
    { emoji: '⚡', date: 'May 2026', title: 'Why REST APIs Matter', excerpt: 'A quick look at structuring APIs for content management.' },
    { emoji: '🚀', date: 'April 2026', title: 'From Fresher to Full Stack', excerpt: 'My journey learning the MERN stack from scratch.' },
  ],
} as const;

function respond(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: jsonHeaders });
}

function error(message: string, status = 400) {
  return respond({ message }, status);
}

async function readBody(req: Request): Promise<JsonRecord> {
  try {
    return await req.json();
  } catch {
    return {};
  }
}

function hash(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

function makePassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const passwordHash = pbkdf2Sync(password, salt, 120_000, 32, 'sha256').toString('hex');
  return { salt, passwordHash };
}

function passwordMatches(password: string, salt: string, expectedHash: string) {
  const actual = pbkdf2Sync(password, salt, 120_000, 32, 'sha256');
  const expected = Buffer.from(expectedHash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function bearerToken(req: Request) {
  const header = req.headers.get('authorization') || '';
  return header.startsWith('Bearer ') ? header.slice(7) : '';
}

async function currentUser(req: Request) {
  const token = bearerToken(req);
  if (!token) return null;

  const rows = await db
    .select({ id: users.id, name: users.name, email: users.email, isAdmin: users.isAdmin })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, hash(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);

  return rows[0] || null;
}

async function requireAdmin(req: Request) {
  const user = await currentUser(req);
  return user?.isAdmin ? user : null;
}

function cleanText(value: unknown, fallback = '') {
  return typeof value === 'string' ? value.trim() : fallback;
}

function cleanResource(resource: keyof typeof resourceTables, body: JsonRecord) {
  if (resource === 'projects') {
    return {
      emoji: cleanText(body.emoji, '🚀'),
      image: cleanText(body.image) || null,
      title: cleanText(body.title),
      description: cleanText(body.desc ?? body.description),
      tags: Array.isArray(body.tags) ? body.tags.map(String) : [],
      category: cleanText(body.category, 'web'),
      link: cleanText(body.link, '#'),
    };
  }
  if (resource === 'skills') {
    return {
      emoji: cleanText(body.emoji, '✨'),
      image: cleanText(body.image) || null,
      name: cleanText(body.name),
      pct: Math.max(0, Math.min(100, Number(body.pct) || 0)),
    };
  }
  return {
    emoji: cleanText(body.emoji, '📝'),
    image: cleanText(body.image) || null,
    date: cleanText(body.date),
    title: cleanText(body.title),
    excerpt: cleanText(body.excerpt),
  };
}

function serializeResource(resource: string, row: Record<string, unknown>) {
  if (resource === 'projects') {
    const { description, ...rest } = row;
    return { ...rest, desc: description };
  }
  return row;
}

function serializeUser(user: { id: number; name: string; email: string; isAdmin: boolean }) {
  return { ...user, role: user.isAdmin ? 'admin' : 'user' };
}

async function handleAuth(req: Request, parts: string[]) {
  const action = parts[1];
  if (action === 'me' && req.method === 'GET') {
    const user = await currentUser(req);
    return user ? respond(serializeUser(user)) : error('Unauthorized', 401);
  }

  const body = await readBody(req);
  const email = cleanText(body.email).toLowerCase();
  const password = cleanText(body.password);

  if (action === 'register' && req.method === 'POST') {
    const name = cleanText(body.name);
    if (!name || !email || password.length < 6) return error('Name, email, and a password of at least 6 characters are required.');
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing.length) return error('An account with this email already exists.', 409);
    const existingUsers = await db.select({ id: users.id }).from(users).limit(1);
    const credentials = makePassword(password);
    const created = await db.insert(users).values({
      name,
      email,
      passwordHash: credentials.passwordHash,
      passwordSalt: credentials.salt,
      isAdmin: existingUsers.length === 0,
    }).returning({ id: users.id, name: users.name, email: users.email, isAdmin: users.isAdmin });
    return respond({ message: 'Account created.', user: serializeUser(created[0]) }, 201);
  }

  if (action === 'login' && req.method === 'POST') {
    const found = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const account = found[0];
    if (!account || !passwordMatches(password, account.passwordSalt, account.passwordHash)) return error('Invalid email or password.', 401);
    const token = randomBytes(32).toString('hex');
    await db.insert(sessions).values({
      tokenHash: hash(token),
      userId: account.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    return respond({ token, user: serializeUser({ id: account.id, name: account.name, email: account.email, isAdmin: account.isAdmin }) });
  }

  return error('Not found', 404);
}

async function handleResource(req: Request, resource: keyof typeof resourceTables, id?: number) {
  const table = resourceTables[resource];
  if (req.method === 'GET' && !id) {
    let rows = await db.select().from(table).orderBy(desc(table.id));
    if (rows.length === 0) {
      await db.insert(table).values(seedData[resource] as never).onConflictDoNothing();
      rows = await db.select().from(table).orderBy(desc(table.id));
    }
    return respond(rows.map((row) => serializeResource(resource, row)));
  }

  if (!(await requireAdmin(req))) return error('Admin access required.', 403);
  if (req.method === 'POST' && !id) {
    const values = cleanResource(resource, await readBody(req));
    if (!('title' in values ? values.title : values.name)) return error('A name or title is required.');
    const rows = await db.insert(table).values(values as never).returning();
    return respond(serializeResource(resource, rows[0]), 201);
  }
  if (req.method === 'PUT' && id) {
    const values = cleanResource(resource, await readBody(req));
    const rows = await db.update(table).set(values as never).where(eq(table.id, id)).returning();
    return rows[0] ? respond(serializeResource(resource, rows[0])) : error('Item not found.', 404);
  }
  if (req.method === 'DELETE' && id) {
    const rows = await db.delete(table).where(eq(table.id, id)).returning({ id: table.id });
    return rows[0] ? respond({ success: true }) : error('Item not found.', 404);
  }
  return error('Method not allowed.', 405);
}

async function handleContact(req: Request) {
  if (req.method === 'POST') {
    const body = await readBody(req);
    const values = {
      name: cleanText(body.name),
      email: cleanText(body.email).toLowerCase(),
      subject: cleanText(body.subject),
      message: cleanText(body.message),
    };
    if (!values.name || !values.email || !values.message) return error('Name, email, and message are required.');
    await db.insert(contactMessages).values(values);
    return respond({ message: 'Message sent successfully.' }, 201);
  }
  if (req.method === 'GET') {
    if (!(await requireAdmin(req))) return error('Admin access required.', 403);
    const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.id));
    return respond(rows);
  }
  return error('Method not allowed.', 405);
}

export default async function handler(req: Request, _context: Context) {
  try {
    const path = new URL(req.url).pathname.replace(/^\/api\/?/, '');
    const parts = path.split('/').filter(Boolean);
    if (parts[0] === 'auth') return handleAuth(req, parts);
    if (parts[0] === 'contact') return handleContact(req);
    if (parts[0] in resourceTables) {
      const id = parts[1] ? Number(parts[1]) : undefined;
      if (parts[1] && !Number.isInteger(id)) return error('Invalid item ID.');
      return handleResource(req, parts[0] as keyof typeof resourceTables, id);
    }
    if (parts[0] === 'health') return respond({ ok: true });
    return error('Not found', 404);
  } catch (cause) {
    console.error('API request failed', cause);
    return error('The server could not complete this request.', 500);
  }
}

export const config: Config = {
  path: '/api/*',
};
