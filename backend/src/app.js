import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { createMoviesRouter } from './routes/movies.routes.js';
import { createStatsRouter } from './routes/stats.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const picsDir = path.join(__dirname, '..', '..', 'pics');

export function createApp(storage) {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use('/pics', express.static(picsDir));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/movies', createMoviesRouter(storage));
  app.use('/api/statistics', createStatsRouter(storage));

  // 404 for unknown API routes
  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Centralized error handler
  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON in request body.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}
