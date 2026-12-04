import pg from 'pg';
import { config } from './config.js';

export const pool = new pg.Pool({ ...config.db, max: 5 });

// Crea la base de datos si no existe (requiere permisos) y las tablas necesarias.
export async function initDb() {
  try {
    await pool.query('SELECT 1');
  } catch (e) {
    if (e.code !== '3D000') throw e; // 3D000 = base de datos inexistente
    const admin = new pg.Client({ ...config.db, database: 'postgres' });
    await admin.connect();
    await admin.query(`CREATE DATABASE "${config.db.database.replace(/"/g, '')}"`);
    await admin.end();
    console.log(`Base de datos ${config.db.database} creada`);
  }
  await pool.query(`
    CREATE TABLE IF NOT EXISTS households (
      id UUID PRIMARY KEY,
      name TEXT NOT NULL DEFAULT 'Mi hogar',
      finance_data JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
      role TEXT NOT NULL DEFAULT 'owner',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}
