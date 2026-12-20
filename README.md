# Movie Watchlist & Review Management

A personal full-stack web application for organizing movies, tracking watchlists and viewing history, recording personal ratings (1–10) and reviews, and exploring viewing statistics.

## Technology Stack
- **Frontend**: React, Vite, Tailwind CSS, React Router, Recharts, Lucide React
- **Backend**: Node.js, Express.js
- **Storage**: Local JSON file (`backend/data/movies.json`) with serialized, atomic file writes

## Project Structure
```text
├── backend/
│   ├── data/movies.json         # Persistent JSON movie records
│   ├── src/
│   │   ├── app.js               # Express app and middleware
│   │   ├── server.js            # HTTP server entry point (port 5000)
│   │   ├── routes/              # REST API routes (/api/movies, /api/statistics)
│   │   ├── services/            # Atomic JSON storage & statistics calculation
│   │   └── utils/validation.js  # Input validation
│   └── tests/api.test.js        # Automated API & persistence tests
└── frontend/
    ├── src/
    │   ├── api/moviesApi.js     # REST API client
    │   ├── components/          # Layout, MovieCard, FilterBar, MovieFormModal
    │   └── pages/               # Dashboard, AllMovies, Watchlist, Watched, Favorites, MovieDetails, Statistics
    └── vite.config.js           # Vite config with /api proxy to localhost:5000
```

## Setup & Running Locally

### 1. Start the Backend API
```bash
cd backend
npm install
npm start
```
The Express API runs at `http://localhost:5000`.

### 2. Start the Frontend App
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
The React app runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

## Running Tests
```bash
cd backend
npm test
```
See [TEST_RESULTS.md](./TEST_RESULTS.md) for the full automated API and functional UI test report.

## REST API Endpoints
| Method & Route | Purpose |
| --- | --- |
| `GET /api/movies` | List movies with optional `search`, `genre`, `year`, `status`, `minRating`, `isFavorite` query params |
| `GET /api/movies/:id` | Retrieve a single movie record |
| `POST /api/movies` | Create a new movie record |
| `PUT /api/movies/:id` | Update movie details, status, rating, review, or favorite |
| `DELETE /api/movies/:id` | Remove a movie record |
| `GET /api/statistics` | Return calculated viewing statistics (totals, average rating, watch time, genre & activity data) |
