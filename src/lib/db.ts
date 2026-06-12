import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "passwords.db");

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(dbPath);
    db.exec(`
      CREATE TABLE IF NOT EXISTS password_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        password_hash TEXT NOT NULL,
        label TEXT NOT NULL,
        score INTEGER NOT NULL,
        created_at TEXT DEFAULT (datetime('now'))
      )
    `);
  }
  return db;
}

export function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `h_${Math.abs(hash).toString(36)}`;
}

export function savePassword(passwordHash: string, label: string, score: number): void {
  const db = getDb();
  const existing = db.prepare(
    "SELECT id FROM password_history WHERE password_hash = ?"
  ).get(passwordHash);

  if (!existing) {
    db.prepare(
      "INSERT INTO password_history (password_hash, label, score) VALUES (?, ?, ?)"
    ).run(passwordHash, label, score);
  }
}

export function getPasswordHistory(limit = 20) {
  const db = getDb();
  return db.prepare(
    "SELECT * FROM password_history ORDER BY created_at DESC LIMIT ?"
  ).all(limit);
}

export function isPasswordReused(passwordHash: string): boolean {
  const db = getDb();
  const result = db.prepare(
    "SELECT id FROM password_history WHERE password_hash = ?"
  ).get(passwordHash);
  return !!result;
}
