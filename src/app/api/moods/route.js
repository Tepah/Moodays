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

export async function POST(request) {
  try {
    const db = initDatabase();
    
    const body = await request.json();
    const { mood, text } = body;
    
    if (!mood || mood < 1 || mood > 10) {
      return Response.json({ error: 'Invalid mood value' }, { status: 400 });
    }
    
    // Insert mood directly
    const stmt = db.prepare('INSERT INTO moods (mood, text) VALUES (?, ?)');
    const result = stmt.run(mood, text || '');
    
    return Response.json({ 
      success: true, 
      id: result.lastInsertRowid,
      message: 'Mood saved successfully!' 
    });
  } catch (error) {
    console.error('Error saving mood:', error);
    return Response.json({ error: 'Failed to save mood' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const db = initDatabase();
    
    // Get all moods directly
    const stmt = db.prepare('SELECT * FROM moods ORDER BY created_at DESC');
    const moods = stmt.all();
    return Response.json({ moods });
  } catch (error) {
    console.error('Error fetching moods:', error);
    return Response.json({ error: 'Failed to fetch moods' }, { status: 500 });
  }
}