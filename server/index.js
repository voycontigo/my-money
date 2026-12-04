import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.js';
import { pool, initDb } from './db.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

const sign = (user) =>
  jwt.sign({ sub: user.id, hid: user.household_id, email: user.email }, config.jwtSecret, { expiresIn: '180d' });

// Frena la fuerza bruta: 10 intentos fallidos por IP cada 15 min.
const fails = new Map();
const tooMany = (ip) => {
  const f = fails.get(ip);
  return f && f.until > Date.now() && f.n >= 10;
};
const fail = (ip) => {
  const f = fails.get(ip);
  if (!f || f.until < Date.now()) fails.set(ip, { n: 1, until: Date.now() + 15 * 60 * 1000 });
  else f.n++;
};

const auth = (req, res, next) => {
  const h = req.headers.authorization || '';
  try {
    req.user = jwt.verify(h.replace(/^Bearer /, ''), config.jwtSecret);
    next();
  } catch {
    res.status(401).json({ error: 'No autorizado' });
  }
};

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.post('/api/auth/register', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const inviteCode = String(req.body.inviteCode || '').trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Email no válido' });
  if (password.length < 6) return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });

  const { rows: [{ n }] } = await pool.query('SELECT count(*)::int AS n FROM users');
  let householdId = null;
  if (inviteCode) {
    const r = await pool.query('SELECT id FROM households WHERE id::text = $1', [inviteCode]);
    if (!r.rowCount) return res.status(400).json({ error: 'Código de invitación no válido' });
    householdId = r.rows[0].id;
  } else if (n > 0 && !config.allowRegistration) {
    return res.status(403).json({ error: 'El registro está cerrado. Pide un código de invitación.' });
  }
  if ((await pool.query('SELECT 1 FROM users WHERE email = $1', [email])).rowCount)
    return res.status(409).json({ error: 'Ese email ya está registrado' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    if (!householdId) {
      householdId = crypto.randomUUID();
      await client.query('INSERT INTO households (id) VALUES ($1)', [householdId]);
    }
    const id = crypto.randomUUID();
    const hash = await bcrypt.hash(password, 10);
    await client.query(
      'INSERT INTO users (id, email, password_hash, household_id, role) VALUES ($1,$2,$3,$4,$5)',
      [id, email, hash, householdId, inviteCode ? 'member' : 'owner'],
    );
    await client.query('COMMIT');
    res.json({ token: sign({ id, household_id: householdId, email }), user: { id, email }, householdId });
  } catch (e) {
    await client.query('ROLLBACK');
    console.error(e);
    res.status(500).json({ error: 'Error al crear la cuenta' });
  } finally {
    client.release();
  }
});

app.post('/api/auth/login', async (req, res) => {
  const ip = req.ip;
  if (tooMany(ip)) return res.status(429).json({ error: 'Demasiados intentos. Espera unos minutos.' });
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(password, u.password_hash))) {
    fail(ip);
    return res.status(401).json({ error: 'Email o contraseña incorrectos' });
  }
  fails.delete(ip);
  res.json({ token: sign(u), user: { id: u.id, email: u.email }, householdId: u.household_id });
});

app.get('/api/me', auth, (req, res) =>
  res.json({ user: { id: req.user.sub, email: req.user.email }, householdId: req.user.hid }));

app.get('/api/finance', auth, async (req, res) => {
  const { rows } = await pool.query('SELECT finance_data, updated_at FROM households WHERE id = $1', [req.user.hid]);
  if (!rows.length) return res.status(404).json({ error: 'Hogar no encontrado' });
  res.json({ finance_data: rows[0].finance_data, updated_at: rows[0].updated_at });
});

app.put('/api/finance', auth, async (req, res) => {
  const data = req.body?.finance_data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) return res.status(400).json({ error: 'Datos no válidos' });
  const r = await pool.query(
    'UPDATE households SET finance_data = $1, updated_at = now() WHERE id = $2 RETURNING updated_at',
    [JSON.stringify(data), req.user.hid],
  );
  if (!r.rowCount) return res.status(404).json({ error: 'Hogar no encontrado' });
  res.json({ ok: true, updated_at: r.rows[0].updated_at });
});

// Frontend estático (SPA)
if (fs.existsSync(config.staticDir)) {
  app.use(express.static(config.staticDir));
  app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(config.staticDir, 'index.html')));
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno' });
});

// Express 4 no captura promesas rechazadas en handlers async: envolver.
for (const layer of app._router.stack) {
  if (layer.route) for (const l of layer.route.stack) {
    const fn = l.handle;
    if (fn.constructor.name === 'AsyncFunction')
      l.handle = (req, res, next) => fn(req, res, next).catch(next);
  }
}

const start = async () => {
  for (let i = 1; ; i++) {
    try { await initDb(); break; }
    catch (e) {
      console.error(`Postgres no disponible (${e.message}). Reintento ${i} en 5 s…`);
      await new Promise(r => setTimeout(r, 5000));
    }
  }
  app.listen(config.port, '0.0.0.0', () => console.log(`My Money escuchando en :${config.port}`));
};
start();
