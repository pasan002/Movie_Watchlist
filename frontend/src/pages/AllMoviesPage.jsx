import { useMemo, useState } from 'react';
import FilterBar from '../components/FilterBar';
import MovieCard from '../components/MovieCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';

const DEFAULT_FILTERS = {
  search: '',
  genre: 'ALL',
  year: 'ALL',
  status: 'ALL',
  minRating: 'ALL',
};

export default function AllMoviesPage({
  movies,
  loading,
  onToggleFavorite,
  onEdit,
  onAddMovie,
}) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const genres = useMemo(() => {
    const set = new Set(movies.map((m) => m.genre).filter(Boolean));
    return Array.from(set).sort();
  }, [movies]);

  const years = useMemo(() => {
    const set = new Set(movies.map((m) => m.releaseYear).filter(Boolean));
    return Array.from(set).sort((a, b) => b - a);
  }, [movies]);

  const filteredMovies = useMemo(() => {
    return movies.filter((m) => {
      if (filters.search.trim()) {
        const q = filters.search.trim().toLowerCase();
        const matchTitle = m.title.toLowerCase().includes(q);
        const matchDirector = (m.director || '').toLowerCase().includes(q);
        if (!matchTitle && !matchDirector) return false;
      }
      if (filters.genre !== 'ALL' && m.genre !== filters.genre) return false;
      if (filters.year !== 'ALL' && String(m.releaseYear) !== String(filters.year)) return false;
      if (filters.status !== 'ALL' && m.status !== filters.status) return false;
      if (filters.minRating !== 'ALL') {
        if (typeof m.rating !== 'number' || m.rating < Number(filters.minRating)) return false;
      }
      return true;
    });
  }, [movies, filters]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[#F9FAFB]">All movies</h1>
          <p className="mt-1 text-sm text-gray-400">
            Showing {filteredMovies.length} of {movies.length} movies
          </p>
        </div>
      </div>

      <FilterBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
        genres={genres}
        years={years}
      />

      {filteredMovies.length === 0 ? (
        <EmptyState
          title="No matching movies"
          description="Try clearing some filters or add a new movie to your collection."
          actionLabel="Add movie"
          onAction={onAddMovie}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onToggleFavorite={onToggleFavorite}
              onEdit={onEdit}
            />
          ))}
        </div>
      )}
    </div>
  );
}
