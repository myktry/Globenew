import Database from 'better-sqlite3';
import { join } from 'path';
import { existsSync } from 'fs';

// Initialize database
const dbPath = join(process.cwd(), 'data.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create tables
function initializeDatabase() {
  // Admin users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Game settings table
  db.exec(`
    CREATE TABLE IF NOT EXISTS game_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rounds INTEGER NOT NULL DEFAULT 5,
      attempts INTEGER NOT NULL DEFAULT 3,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Questions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      country TEXT NOT NULL,
      question TEXT NOT NULL,
      correct_answer TEXT NOT NULL,
      options TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tourist spots table
  db.exec(`
    CREATE TABLE IF NOT EXISTS tourist_spots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      country TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      image TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Sessions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      expires_at DATETIME NOT NULL,
      FOREIGN KEY (user_id) REFERENCES admin_users(id) ON DELETE CASCADE
    )
  `);

  // Clean up expired sessions
  db.exec(`DELETE FROM sessions WHERE expires_at < datetime('now')`);

  // Check if admin user exists, if not create default
  const adminExists = db.prepare('SELECT COUNT(*) as count FROM admin_users').get();
  if (adminExists.count === 0) {
    db.prepare('INSERT INTO admin_users (username, password) VALUES (?, ?)').run('admin', 'password');
  }

  // Check if settings exist, if not create default
  const settingsExist = db.prepare('SELECT COUNT(*) as count FROM game_settings').get();
  if (settingsExist.count === 0) {
    db.prepare('INSERT INTO game_settings (rounds, attempts) VALUES (?, ?)').run(5, 3);
  }

  // Questions and tourist spots tables are created empty
  // Add your own data via the admin panel at /admin
}

// Initialize on first load
initializeDatabase();

// Admin Users Functions
export function getAdminUser(username) {
  return db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username);
}

// Session management
export function createSession(userId) {
  const crypto = require('crypto');
  const sessionId = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  
  db.prepare(`
    INSERT INTO sessions (id, user_id, expires_at)
    VALUES (?, ?, ?)
  `).run(sessionId, userId, expiresAt.toISOString());
  
  return sessionId;
}

export function getSession(sessionId) {
  if (!sessionId) return null;
  
  const session = db.prepare(`
    SELECT s.*, u.username, u.id as user_id
    FROM sessions s
    JOIN admin_users u ON s.user_id = u.id
    WHERE s.id = ? AND s.expires_at > datetime('now')
  `).get(sessionId);
  
  return session;
}

export function deleteSession(sessionId) {
  if (!sessionId) return;
  db.prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
}

export function deleteAllUserSessions(userId) {
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
}

export function cleanExpiredSessions() {
  db.prepare(`DELETE FROM sessions WHERE expires_at < datetime('now')`).run();
}

export function createAdminUser(username, password) {
  return db.prepare('INSERT INTO admin_users (username, password) VALUES (?, ?)').run(username, password);
}

// Game Settings Functions
export function getGameSettings() {
  return db.prepare('SELECT * FROM game_settings ORDER BY id DESC LIMIT 1').get();
}

export function updateGameSettings(rounds, attempts) {
  const settings = getGameSettings();
  if (settings) {
    return db.prepare('UPDATE game_settings SET rounds = ?, attempts = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(rounds, attempts, settings.id);
  } else {
    return db.prepare('INSERT INTO game_settings (rounds, attempts) VALUES (?, ?)').run(rounds, attempts);
  }
}

// Questions Functions
export function getAllQuestions() {
  const rows = db.prepare('SELECT * FROM questions ORDER BY id DESC').all();
  return rows.map(row => ({
    ...row,
    options: JSON.parse(row.options)
  }));
}

export function getQuestionById(id) {
  const row = db.prepare('SELECT * FROM questions WHERE id = ?').get(id);
  if (row) {
    return {
      ...row,
      options: JSON.parse(row.options)
    };
  }
  return null;
}

export function createQuestion(country, question, correct_answer, options) {
  return db.prepare('INSERT INTO questions (country, question, correct_answer, options) VALUES (?, ?, ?, ?)')
    .run(country, question, correct_answer, JSON.stringify(options));
}

export function updateQuestion(id, country, question, correct_answer, options) {
  return db.prepare('UPDATE questions SET country = ?, question = ?, correct_answer = ?, options = ? WHERE id = ?')
    .run(country, question, correct_answer, JSON.stringify(options), id);
}

export function deleteQuestion(id) {
  return db.prepare('DELETE FROM questions WHERE id = ?').run(id);
}

export function deleteAllQuestions() {
  return db.prepare('DELETE FROM questions').run();
}

// Tourist Spots Functions
export function getAllTouristSpots() {
  return db.prepare('SELECT * FROM tourist_spots ORDER BY country, id').all();
}

export function getTouristSpotsByCountry(country) {
  return db.prepare('SELECT * FROM tourist_spots WHERE country = ? ORDER BY id').all(country);
}

export function getTouristSpotById(id) {
  return db.prepare('SELECT * FROM tourist_spots WHERE id = ?').get(id);
}

export function createTouristSpot(country, name, description, image) {
  return db.prepare('INSERT INTO tourist_spots (country, name, description, image) VALUES (?, ?, ?, ?)')
    .run(country, name, description, image);
}

export function updateTouristSpot(id, country, name, description, image) {
  return db.prepare('UPDATE tourist_spots SET country = ?, name = ?, description = ?, image = ? WHERE id = ?')
    .run(country, name, description, image, id);
}

export function deleteTouristSpot(id) {
  return db.prepare('DELETE FROM tourist_spots WHERE id = ?').run(id);
}

export default db;
