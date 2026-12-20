import { Router } from 'express';
import { calculateStatistics } from '../services/stats.service.js';

export function createStatsRouter(storage) {
  const router = Router();

  // GET /api/statistics
  router.get('/', async (req, res, next) => {
    try {
      const movies = await storage.readAll();
      const stats = calculateStatistics(movies);
      res.json(stats);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
