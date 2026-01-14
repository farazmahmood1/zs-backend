import { Router, Response, Request } from 'express';
import { query } from '../db';

const router = Router();

router.get('/stats', async (req: Request, res: Response) => {
    try {
        const usersCount = await query('SELECT COUNT(*) FROM users');
        const notesCount = await query('SELECT COUNT(*) FROM notes WHERE is_deleted = FALSE');

        const users = await query(`
            SELECT 
                u.id, 
                u.name, 
                u.email, 
                u.created_at as joined,
                (SELECT COUNT(*) FROM notes n WHERE n.user_id = u.id AND n.is_deleted = FALSE) as notes_count
            FROM users u
            ORDER BY u.created_at DESC
        `);

        res.json({
            totalUsers: parseInt(usersCount.rows[0].count),
            totalNotes: parseInt(notesCount.rows[0].count),
            users: users.rows.map(u => ({
                id: u.id,
                name: u.name,
                email: u.email,
                joined: u.joined,
                notes: parseInt(u.notes_count),
                plan: 'Free' // Placeholder since we don't have plans yet
            }))
        });
    } catch (e) {
        console.error('[Admin] Error fetching stats:', e);
        res.status(500).json({ error: 'Error fetching stats' });
    }
});

export default router;
