import MovieCard from '../components/MovieCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';

export default function WatchedPage({
  movies,
  loading,
  onToggleFavorite,
  onEdit,
  onAddMovie,
}) {
  if (loading) return <LoadingSpinner />;

  const watched = movies
    .filter((m) => m.status === 'WATCHED')
    .sort((a, b) => (b.watchedDate || '').localeCompare(a.watchedDate || ''));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#F9FAFB]">Watched</h1>
        <p className="mt-1 text-sm text-gray-400">
          {watched.length} completed {watched.length === 1 ? 'movie' : 'movies'} in your watch history.
        </p>
      </div>

      {watched.length === 0 ? (
        <EmptyState
          title="No watched movies yet"
          description="Mark a movie as Watched to record its completion date and write your review."
          actionLabel="Add movie"
          onAction={onAddMovie}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {watched.map((movie) => (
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
