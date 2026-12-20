import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AlertCircle, X } from 'lucide-react';
import { moviesApi } from './api/moviesApi';
import Layout from './components/Layout';
import MovieFormModal from './components/MovieFormModal';
import DashboardPage from './pages/DashboardPage';
import AllMoviesPage from './pages/AllMoviesPage';
import WatchlistPage from './pages/WatchlistPage';
import WatchedPage from './pages/WatchedPage';
import FavoritesPage from './pages/FavoritesPage';
import MovieDetailsPage from './pages/MovieDetailsPage';
import StatisticsPage from './pages/StatisticsPage';

export default function App() {
  const [movies, setMovies] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [afterEditCallback, setAfterEditCallback] = useState(null);

  const refreshData = useCallback(async () => {
    try {
      setErrorBanner('');
      const [moviesData, statsData] = await Promise.all([
        moviesApi.list(),
        moviesApi.getStatistics(),
      ]);
      setMovies(moviesData);
      setStats(statsData);
    } catch (err) {
      setErrorBanner(err.message || 'Unable to connect to the backend API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const openAddModal = () => {
    setEditingMovie(null);
    setAfterEditCallback(null);
    setModalOpen(true);
  };

  const openEditModal = (movie, onUpdated) => {
    setEditingMovie(movie);
    setAfterEditCallback(() => onUpdated || null);
    setModalOpen(true);
  };

  const handleSaveMovie = async (payload, movieId) => {
    let saved;
    if (movieId) {
      saved = await moviesApi.update(movieId, payload);
    } else {
      saved = await moviesApi.create(payload);
    }
    await refreshData();
    if (afterEditCallback && saved) {
      afterEditCallback(saved);
    }
  };

  const handleUpdateMovie = async (id, payload) => {
    try {
      const updated = await moviesApi.update(id, payload);
      await refreshData();
      return updated;
    } catch (err) {
      setErrorBanner(err.message || 'Failed to update movie.');
      return null;
    }
  };

  const handleToggleFavorite = (movie) =>
    handleUpdateMovie(movie.id, { isFavorite: !movie.isFavorite });

  const handleUpdateStatus = (movie, status) =>
    handleUpdateMovie(movie.id, { status });

  const handleDeleteMovie = async (id) => {
    try {
      await moviesApi.remove(id);
      await refreshData();
    } catch (err) {
      setErrorBanner(err.message || 'Failed to delete movie.');
    }
  };

  return (
    <BrowserRouter>
      <Layout onAddMovie={openAddModal}>
        {errorBanner && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#E50914]" />
              <span>{errorBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorBanner('')}
              aria-label="Dismiss error"
              className="rounded p-1 hover:bg-red-500/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage
                movies={movies}
                stats={stats}
                loading={loading}
                onToggleFavorite={handleToggleFavorite}
                onEdit={openEditModal}
                onAddMovie={openAddModal}
              />
            }
          />
          <Route
            path="/movies"
            element={
              <AllMoviesPage
                movies={movies}
                loading={loading}
                onToggleFavorite={handleToggleFavorite}
                onEdit={openEditModal}
                onAddMovie={openAddModal}
              />
            }
          />
          <Route
            path="/watchlist"
            element={
              <WatchlistPage
                movies={movies}
                loading={loading}
                onToggleFavorite={handleToggleFavorite}
                onEdit={openEditModal}
                onUpdateStatus={handleUpdateStatus}
                onAddMovie={openAddModal}
              />
            }
          />
          <Route
            path="/watched"
            element={
              <WatchedPage
                movies={movies}
                loading={loading}
                onToggleFavorite={handleToggleFavorite}
                onEdit={openEditModal}
                onAddMovie={openAddModal}
              />
            }
          />
          <Route
            path="/favorites"
            element={
              <FavoritesPage
                movies={movies}
                loading={loading}
                onToggleFavorite={handleToggleFavorite}
                onEdit={openEditModal}
                onAddMovie={openAddModal}
              />
            }
          />
          <Route
            path="/movies/:id"
            element={
              <MovieDetailsPage
                onEdit={openEditModal}
                onDelete={handleDeleteMovie}
                onUpdateMovie={handleUpdateMovie}
              />
            }
          />
          <Route
            path="/statistics"
            element={
              <StatisticsPage
                stats={stats}
                loading={loading}
                onAddMovie={openAddModal}
              />
            }
          />
        </Routes>
      </Layout>

      <MovieFormModal
        isOpen={modalOpen}
        movie={editingMovie}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveMovie}
      />
    </BrowserRouter>
  );
}
