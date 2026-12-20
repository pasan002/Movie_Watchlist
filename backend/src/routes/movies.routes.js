import { Router } from 'express';
import crypto from 'node:crypto';
import { validateMovieInput } from '../utils/validation.js';

export function createMoviesRouter(storage) {
  const router = Router();

  // GET /api/movies - list with optional search and filters
  router.get('/', async (req, res, next) => {
    try {
      let movies = await storage.readAll();
      const { search, genre, year, status, minRating, rating, isFavorite } = req.query;

      if (search && typeof search === 'string') {
        const q = search.trim().toLowerCase();
        movies = movies.filter(
          (m) =>
            m.title.toLowerCase().includes(q) ||
            (m.director && m.director.toLowerCase().includes(q))
        );
      }

      if (genre && typeof genre === 'string' && genre !== 'ALL') {
        const g = genre.trim().toLowerCase();
        movies = movies.filter((m) => (m.genre || '').toLowerCase() === g);
      }

      if (year && year !== 'ALL') {
        const y = Number(year);
        if (!Number.isNaN(y)) {
          movies = movies.filter((m) => m.releaseYear === y);
        }
      }

      if (status && typeof status === 'string' && status !== 'ALL') {
        const s = status.trim().toUpperCase();
        movies = movies.filter((m) => m.status === s);
      }

      const ratingFilter = minRating ?? rating;
      if (ratingFilter !== undefined && ratingFilter !== '' && ratingFilter !== 'ALL') {
        const minR = Number(ratingFilter);
        if (!Number.isNaN(minR)) {
          movies = movies.filter((m) => typeof m.rating === 'number' && m.rating >= minR);
        }
      }

      if (isFavorite === 'true') {
        movies = movies.filter((m) => m.isFavorite === true);
      } else if (isFavorite === 'false') {
        movies = movies.filter((m) => m.isFavorite === false);
      }

      // Most recently added first
      movies.sort((a, b) => (b.addedDate || '').localeCompare(a.addedDate || ''));

      res.json(movies);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/movies/:id - retrieve a single movie
  router.get('/:id', async (req, res, next) => {
    try {
      const movies = await storage.readAll();
      const movie = movies.find((m) => m.id === req.params.id);
      if (!movie) {
        return res.status(404).json({ error: 'Movie not found.' });
      }
      res.json(movie);
    } catch (err) {
      next(err);
    }
  });

  // POST /api/movies - create a movie
  router.post('/', async (req, res, next) => {
    try {
      const { valid, errors, data } = validateMovieInput(req.body, { isUpdate: false });
      if (!valid) {
        return res.status(400).json({ error: errors.join(' '), details: errors });
      }

      const today = new Date().toISOString().slice(0, 10);
      const newMovie = {
        id: crypto.randomUUID(),
        ...data,
        addedDate: new Date().toISOString(),
        watchedDate:
          data.status === 'WATCHED' ? data.watchedDate || today : data.watchedDate || null,
      };

      const created = await storage.mutate((movies) => ({
        movies: [newMovie, ...movies],
        result: newMovie,
      }));

      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  });

  // PUT /api/movies/:id - update movie details, status, rating, review, or favorite
  router.put('/:id', async (req, res, next) => {
    try {
      const { valid, errors, data } = validateMovieInput(req.body, { isUpdate: true });
      if (!valid) {
        return res.status(400).json({ error: errors.join(' '), details: errors });
      }

      let notFound = false;
      const updated = await storage.mutate((movies) => {
        const index = movies.findIndex((m) => m.id === req.params.id);
        if (index === -1) {
          notFound = true;
          return { movies, result: null };
        }

        const existing = movies[index];
        const nextMovie = { ...existing, ...data };

        // Automatically record completion date when transitioning to WATCHED if not already set
        if (
          data.status === 'WATCHED' &&
          !('watchedDate' in data) &&
          !existing.watchedDate
        ) {
          nextMovie.watchedDate = new Date().toISOString().slice(0, 10);
        }

        const nextMovies = [...movies];
        nextMovies[index] = nextMovie;
        return { movies: nextMovies, result: nextMovie };
      });

      if (notFound) {
        return res.status(404).json({ error: 'Movie not found.' });
      }

      res.json(updated);
    } catch (err) {
      next(err);
    }
  });

  // DELETE /api/movies/:id - remove a movie
  router.delete('/:id', async (req, res, next) => {
    try {
      let notFound = false;
      await storage.mutate((movies) => {
        const exists = movies.some((m) => m.id === req.params.id);
        if (!exists) {
          notFound = true;
          return { movies, result: null };
        }
        return {
          movies: movies.filter((m) => m.id !== req.params.id),
          result: true,
        };
      });

      if (notFound) {
        return res.status(404).json({ error: 'Movie not found.' });
      }

      res.json({ message: 'Movie deleted successfully.' });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
