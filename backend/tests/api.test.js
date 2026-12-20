import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createStorage } from '../src/services/storage.service.js';
import { createApp } from '../src/app.js';

async function startTestServer(dataFile) {
  const storage = createStorage(dataFile);
  const app = createApp(storage);
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();
  return {
    server,
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

describe('Movie Watchlist REST API & Persistence', () => {
  let tempDir;
  let dataFile;
  let ctx;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'movie-watchlist-test-'));
    dataFile = path.join(tempDir, 'movies.json');
    ctx = await startTestServer(dataFile);
  });

  afterEach(async () => {
    if (ctx) await ctx.close();
    if (tempDir) await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('rejects invalid movie payloads (missing title, invalid status, invalid rating)', async () => {
    const missingTitle = await fetch(`${ctx.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ genre: 'Drama' }),
    });
    assert.equal(missingTitle.status, 400);

    const invalidStatus = await fetch(`${ctx.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test', status: 'INVALID' }),
    });
    assert.equal(invalidStatus.status, 400);

    const invalidRating = await fetch(`${ctx.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test', rating: 11 }),
    });
    assert.equal(invalidRating.status, 400);
  });

  it('supports full CRUD lifecycle, auto watchedDate, and persists across server restarts', async () => {
    // Create
    const createRes = await fetch(`${ctx.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Blade Runner 2049',
        releaseYear: 2017,
        genre: 'Sci-Fi',
        duration: 164,
        director: 'Denis Villeneuve',
        status: 'PLANNED',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.ok(created.id);
    assert.equal(created.title, 'Blade Runner 2049');
    assert.equal(created.status, 'PLANNED');
    assert.equal(created.watchedDate, null);

    // Update to WATCHED with rating and review
    const updateRes = await fetch(`${ctx.baseUrl}/api/movies/${created.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'WATCHED',
        rating: 9,
        review: 'Visually stunning.',
        isFavorite: true,
      }),
    });
    assert.equal(updateRes.status, 200);
    const updated = await updateRes.json();
    assert.equal(updated.status, 'WATCHED');
    assert.equal(updated.rating, 9);
    assert.equal(updated.isFavorite, true);
    assert.ok(updated.watchedDate);

    // Restart server pointing to the same JSON file
    await ctx.close();
    ctx = await startTestServer(dataFile);

    const getRes = await fetch(`${ctx.baseUrl}/api/movies/${created.id}`);
    assert.equal(getRes.status, 200);
    const fetched = await getRes.json();
    assert.equal(fetched.title, 'Blade Runner 2049');
    assert.equal(fetched.rating, 9);

    // Delete
    const delRes = await fetch(`${ctx.baseUrl}/api/movies/${created.id}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 200);

    const missingRes = await fetch(`${ctx.baseUrl}/api/movies/${created.id}`);
    assert.equal(missingRes.status, 404);
  });

  it('filters movies by search, genre, year, status, rating, and calculates statistics', async () => {
    const samples = [
      {
        title: 'Arrival',
        releaseYear: 2016,
        genre: 'Sci-Fi',
        duration: 116,
        status: 'WATCHED',
        rating: 9,
        isFavorite: true,
        watchedDate: '2026-10-01',
      },
      {
        title: 'Whiplash',
        releaseYear: 2014,
        genre: 'Drama',
        duration: 106,
        status: 'WATCHED',
        rating: 8,
        isFavorite: false,
        watchedDate: '2026-10-12',
      },
      {
        title: 'Spirited Away',
        releaseYear: 2001,
        genre: 'Animation',
        duration: 125,
        status: 'PLANNED',
      },
    ];

    for (const item of samples) {
      const r = await fetch(`${ctx.baseUrl}/api/movies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      assert.equal(r.status, 201);
    }

    const searchRes = await fetch(`${ctx.baseUrl}/api/movies?search=whip`);
    const searchData = await searchRes.json();
    assert.equal(searchData.length, 1);
    assert.equal(searchData[0].title, 'Whiplash');

    const filterRes = await fetch(
      `${ctx.baseUrl}/api/movies?genre=Sci-Fi&status=WATCHED&minRating=9`
    );
    const filterData = await filterRes.json();
    assert.equal(filterData.length, 1);
    assert.equal(filterData[0].title, 'Arrival');

    const statsRes = await fetch(`${ctx.baseUrl}/api/statistics`);
    assert.equal(statsRes.status, 200);
    const stats = await statsRes.json();
    assert.equal(stats.totalMovies, 3);
    assert.equal(stats.watchedCount, 2);
    assert.equal(stats.watchlistCount, 1);
    assert.equal(stats.favoritesCount, 1);
    assert.equal(stats.averageRating, 8.5);
    assert.equal(stats.totalWatchTimeMinutes, 222);
    assert.equal(stats.viewingActivity.length, 1);
    assert.equal(stats.viewingActivity[0].month, '2026-10');
  });

  it('handles concurrent writes safely without data loss and returns 404 for missing records', async () => {
    const titles = ['Movie A', 'Movie B', 'Movie C', 'Movie D', 'Movie E'];
    const responses = await Promise.all(
      titles.map((title) =>
        fetch(`${ctx.baseUrl}/api/movies`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, status: 'PLANNED' }),
        })
      )
    );
    for (const res of responses) {
      assert.equal(res.status, 201);
    }

    const listRes = await fetch(`${ctx.baseUrl}/api/movies`);
    const listData = await listRes.json();
    assert.equal(listData.length, 5);

    const missingPut = await fetch(`${ctx.baseUrl}/api/movies/non-existent-id`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Updated' }),
    });
    assert.equal(missingPut.status, 404);

    const missingDel = await fetch(`${ctx.baseUrl}/api/movies/non-existent-id`, {
      method: 'DELETE',
    });
    assert.equal(missingDel.status, 404);
  });
});
