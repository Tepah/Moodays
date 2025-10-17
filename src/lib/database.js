const Database = require('better-sqlite3');
const path = require('path');

let db;

export const initDatabase = () => {
  if (!db) {
    const dbPath = path.join(process.cwd(), 'moodays.db');
    db = new Database(dbPath);
    
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS moods (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        mood INTEGER NOT NULL,
        text TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    db.exec(createTableQuery);
  }
  
  return db;
};

const insertMood = (mood, text) => {
  const database = initDatabase();
  const stmt = database.prepare('INSERT INTO moods (mood, text) VALUES (?, ?)');
  return stmt.run(mood, text);
};

const getAllMoods = () => {
  const database = initDatabase();
  const stmt = database.prepare('SELECT * FROM moods ORDER BY created_at DESC');
  return stmt.all();
};

const getMoodsByDateRange = (startDate, endDate) => {
  const database = initDatabase();
  const stmt = database.prepare('SELECT * FROM moods WHERE DATE(created_at) BETWEEN ? AND ? ORDER BY created_at DESC');
  return stmt.all(startDate, endDate);
};

module.exports = {
  insertMood,
  getAllMoods,
  getMoodsByDateRange
};