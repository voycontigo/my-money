import fs from 'node:fs';
import crypto from 'node:crypto';

// Opciones del addon de Home Assistant (/data/options.json) con respaldo en variables de entorno.
let opts = {};
try { opts = JSON.parse(fs.readFileSync('/data/options.json', 'utf8')); } catch { /* fuera de HA */ }

const pick = (key, env, def) => {
  const v = opts[key];
  if (v !== undefined && v !== null && v !== '') return v;
  return process.env[env] ?? def;
};

function jwtSecret() {
  const given = pick('jwt_secret', 'JWT_SECRET', '');
  if (given) return given;
  const file = fs.existsSync('/data') ? '/data/jwt_secret' : './.jwt_secret';
  try { return fs.readFileSync(file, 'utf8').trim(); } catch { /* generar */ }
  const s = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(file, s, { mode: 0o600 });
  return s;
}

export const config = {
  port: Number(pick('port', 'PORT', 3000)),
  db: {
    host: pick('db_host', 'DB_HOST', 'localhost'),
    port: Number(pick('db_port', 'DB_PORT', 5432)),
    database: pick('db_name', 'DB_NAME', 'my_money'),
    user: pick('db_user', 'DB_USER', 'postgres'),
    password: pick('db_password', 'DB_PASSWORD', ''),
    ssl: String(pick('db_ssl', 'DB_SSL', 'false')) === 'true' ? { rejectUnauthorized: false } : false,
  },
  allowRegistration: String(pick('allow_registration', 'ALLOW_REGISTRATION', 'false')) === 'true',
  jwtSecret: jwtSecret(),
  staticDir: process.env.STATIC_DIR || new URL('../dist', import.meta.url).pathname,
};
