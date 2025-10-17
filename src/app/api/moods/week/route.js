import { initDatabase } from '@/lib/database';

export async function GET() {
    try {
        const db = initDatabase();
        
        const now = new Date();
        const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay()).toISOString().split('T')[0];
        const endOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (6 - now.getDay())).toISOString().split('T')[0];
        
        // Get this week's moods directly
        const stmt = db.prepare('SELECT * FROM moods WHERE DATE(created_at) BETWEEN ? AND ? ORDER BY created_at DESC');
        const moods = stmt.all(startOfWeek, endOfWeek);
        return Response.json(moods);
    } catch (error) {
        console.error('Error fetching week\'s moods:', error);
        return Response.json({ error: 'Failed to fetch moods' }, { status: 500 });
    }
}