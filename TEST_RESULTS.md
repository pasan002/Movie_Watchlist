# Functional & API Test Results

## 1. Automated Backend API & Persistence Tests (`node --test`)
Command: `cd backend && npm test`
Result: **4 / 4 passed (0 failed)**

| Test Case | Coverage | Status |
| --- | --- | --- |
| Payload Validation | Rejects missing `title`, invalid `status`, and out-of-range `rating` (`1–10`) with HTTP `400` | Passed |
| CRUD & Restart Persistence | `POST /api/movies`, `PUT /api/movies/:id` (auto-sets `watchedDate` on `WATCHED`), server restart reload from `movies.json`, `DELETE /api/movies/:id`, and `404` after deletion | Passed |
| Search, Filters & Statistics | Query filtering (`search`, `genre`, `status`, `minRating`) and `GET /api/statistics` (`totalMovies`, `watchedCount`, `watchlistCount`, `averageRating`, `totalWatchTimeMinutes`, `viewingActivity`) | Passed |
| Concurrency & Missing Records | 5 concurrent `POST /api/movies` requests serialized atomically without data loss; `404` on `PUT`/`DELETE` for missing IDs | Passed |

---

## 2. Frontend Production Build
Command: `cd frontend && npm run build`
Result: **Passed** (`dist/` bundle generated cleanly via Vite).

---

## 3. End-to-End Functional UI Verification (`http://localhost:5173`)
Verified in live browser with **0 console errors** and **0 failed network requests**:

- **Dashboard (`/`)**: Displays summary cards (`Total movies: 6`, `Watched: 3`, `Watchlist: 3`, `Average rating: 9 / 10`) and `Recently added` grid.
- **All Movies (`/movies`)**: Search by title (`"Inception"` → `1 of 6`) and reset (`6 of 6`).
- **Watchlist (`/watchlist`)**: Displays `All (3)`, `Watching (1)`, and `Planned (2)` tabs.
- **Watched (`/watched`) & Favorites (`/favorites`)**: Separate filtered views render accurately.
- **Statistics (`/statistics`)**: Displays `Total Watch Time` (`7h 26m`), `Average Rating`, `Watched Movies`, `Favorites`, and Recharts visualizations (`Genre Distribution`, `Watch Status Breakdown`, `Viewing Activity`).
- **Add, View & Delete Flow**: Created `"The Matrix"` via `+ Add movie` modal, verified collection & statistics updated (`7` total, `9h 42m`), opened Movie Details, deleted via inline confirmation, and verified restoration to `6` movies.
