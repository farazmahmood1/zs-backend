import express from 'express';
import cors from 'cors';
import { initDb } from './db';
import userRoutes from './routes/user';
import notesRoutes from './routes/notes';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/user', userRoutes);
app.use('/api/notes', notesRoutes);

// Health check
app.get('/', (req, res) => {
    res.send('Ghost Notes Backend Running');
});

// Initialize DB and start server
initDb().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
});
