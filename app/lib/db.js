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

  // Check if questions exist, if not create default questions
  const questionsExist = db.prepare('SELECT COUNT(*) as count FROM questions').get();
  if (questionsExist.count === 0) {
    const defaultQuestions = [
      {
        country: 'France',
        question: 'What is the capital of France?',
        correct_answer: 'Paris',
        options: JSON.stringify(['Paris', 'London', 'Berlin', 'Madrid'])
      },
      {
        country: 'Japan',
        question: 'What is the capital of Japan?',
        correct_answer: 'Tokyo',
        options: JSON.stringify(['Tokyo', 'Seoul', 'Beijing', 'Bangkok'])
      },
      {
        country: 'Brazil',
        question: 'What is the capital of Brazil?',
        correct_answer: 'Brasília',
        options: JSON.stringify(['Rio de Janeiro', 'São Paulo', 'Brasília', 'Salvador'])
      },
      {
        country: 'Australia',
        question: 'What is the capital of Australia?',
        correct_answer: 'Canberra',
        options: JSON.stringify(['Sydney', 'Melbourne', 'Canberra', 'Brisbane'])
      },
      {
        country: 'Egypt',
        question: 'What is the capital of Egypt?',
        correct_answer: 'Cairo',
        options: JSON.stringify(['Cairo', 'Alexandria', 'Giza', 'Luxor'])
      }
    ];

    const insertQuestion = db.prepare(
      'INSERT INTO questions (country, question, correct_answer, options) VALUES (?, ?, ?, ?)'
    );

    for (const q of defaultQuestions) {
      insertQuestion.run(q.country, q.question, q.correct_answer, q.options);
    }
  }

  // Check if tourist spots exist, if not create default spots
  const spotsExist = db.prepare('SELECT COUNT(*) as count FROM tourist_spots').get();
  if (spotsExist.count === 0) {
    const defaultSpots = [
      {
        country: 'France',
        name: 'Eiffel Tower',
        description: 'Iconic iron lattice tower on the Champ de Mars in Paris',
        image: 'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f'
      },
      {
        country: 'France',
        name: 'Louvre Museum',
        description: "The world's largest art museum and a historic monument in Paris",
        image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a'
      },
      {
        country: 'Japan',
        name: 'Mount Fuji',
        description: 'An active stratovolcano and the highest mountain in Japan',
        image: 'https://images.unsplash.com/photo-1490806843957-31f4c9a91c65'
      },
      {
        country: 'Japan',
        name: 'Tokyo Tower',
        description: 'A communications and observation tower in the Shiba-koen district of Minato, Tokyo',
        image: 'https://images.unsplash.com/photo-1536098561742-ca998e48cbcc'
      },
      {
        country: 'Egypt',
        name: 'Pyramids of Giza',
        description: 'Ancient pyramid complex on the Giza plateau',
        image: 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a'
      },
      {
        country: 'Brazil',
        name: 'Christ the Redeemer',
        description: 'An Art Deco statue of Jesus Christ in Rio de Janeiro',
        image: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325'
      },
      {
        country: 'Australia',
        name: 'Sydney Opera House',
        description: 'A multi-venue performing arts centre in Sydney',
        image: 'https://images.unsplash.com/photo-1523059623039-a9ed027e7fad'
      },
      {
        country: 'United States',
        name: 'Statue of Liberty',
        description: 'A colossal neoclassical sculpture on Liberty Island in New York Harbor',
        image: 'https://images.unsplash.com/photo-1485738422979-f5c462d49f74'
      }
    ];

    const insertSpot = db.prepare(
      'INSERT INTO tourist_spots (country, name, description, image) VALUES (?, ?, ?, ?)'
    );

    for (const spot of defaultSpots) {
      insertSpot.run(spot.country, spot.name, spot.description, spot.image);
    }
  }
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
