import { Router, Response } from 'express';
import { query } from '../db';
import { verifyToken, AuthRequest } from '../auth';

const router = Router();

// Login/Sync User
router.post('/login', verifyToken, async (req: AuthRequest, res: Response) => {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Auth failed' });

    try {
        // Upsert user
        await query(
            `INSERT INTO users (id, email, name, picture) 
             VALUES ($1, $2, $3, $4) 
             ON CONFLICT (email) 
             DO UPDATE SET name = $3, picture = $4 RETURNING *`,
            [user.id, user.email, user.name, user.picture]
        );
        res.json({ message: 'User synced', user });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Database error' });
    }
});

export default router;
