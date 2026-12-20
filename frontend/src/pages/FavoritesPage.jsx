import MovieCard from '../components/MovieCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';

export default function FavoritesPage({
  movies,
  loading,
  onToggleFavorite,
  onEdit,
  onAddMovie,
}) {
  if (loading) return <LoadingSpinner />;

  const favorites = movies.filter((m) => m.isFavorite);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#F9FAFB]">Favorites</h1>
        <p className="mt-1 text-sm text-gray-400">
          Your {favorites.length} favorite {favorites.length === 1 ? 'title' : 'titles'}.
        </p>
      </div>

      {favorites.length === 0 ? (
        <EmptyState
          title="No favorite movies yet"
          description="Click the heart icon on any movie card or detail page to mark it as a favorite."
          actionLabel="Add movie"
          onAction={onAddMovie}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {favorites.map((movie) => (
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
