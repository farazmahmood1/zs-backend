import { Router, Response } from 'express';
import { query } from '../db';
import { verifyToken, AuthRequest } from '../auth';

const router = Router();

router.use(verifyToken);

router.get('/', async (req: AuthRequest, res: Response) => {
    try {
        const result = await query('SELECT * FROM notes WHERE user_id = $1 AND is_deleted = FALSE ORDER BY updated_at DESC', [req.user?.id]);
        res.json(result.rows);
    } catch (e) {
        res.status(500).json({ error: 'Error fetching notes' });
    }
});

router.post('/sync', async (req: AuthRequest, res: Response) => {
    const { notes } = req.body; // Expecting array of notes from client
    if (!Array.isArray(notes)) return res.status(400).json({ error: 'Invalid data' });

    const userId = req.user?.id;

    try {
        const client = await import('../db').then(m => m.query);
        // Simple sync strategy: Upsert all incoming notes
        // Ideally we check timestamps, but for now client controls truth
        for (const note of notes) {
            await query(
                `INSERT INTO notes (id, user_id, content, color, updated_at, created_at)
                 VALUES ($1, $2, $3, $4, $5, $6)
                 ON CONFLICT (id) DO UPDATE 
                 SET content = $3, color = $4, updated_at = $5, is_deleted = $7`,
                [note.id, userId, note.content, note.color, note.updatedAt || new Date(), note.createdAt || new Date(), note.isDeleted || false]
            );
        }
        res.json({ success: true });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: 'Sync failed' });
    }
});

export default router;
