import Database from 'better-sqlite3';
import { join } from 'path';

// Initialize database
const initDatabase = () => {
  const dbPath = join(process.cwd(), 'moodays.db');
  const db = new Database(dbPath);
  
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS moods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mood INTEGER NOT NULL,
      text TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;
  
  db.exec(createTableQuery);
  return db;
};

export async function GET() {
    try {
        const db = initDatabase();
        
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString().split('T')[0];
        const endOfDay = startOfDay; // Same day for both start and end
        
        // Get today's moods directly
        const stmt = db.prepare('SELECT * FROM moods WHERE DATE(created_at) BETWEEN ? AND ? ORDER BY created_at DESC');
        const moods = stmt.all(startOfDay, endOfDay);
        return Response.json(moods);
    } catch (error) {
        console.error('Error fetching today\'s mood:', error);
        return Response.json({ error: 'Failed to fetch moods' }, { status: 500 });
    }
}