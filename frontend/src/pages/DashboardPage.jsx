import { Link } from 'react-router-dom';
import { Film, CheckCircle2, Bookmark, Star, ArrowRight } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';

export default function DashboardPage({
  movies,
  stats,
  loading,
  onToggleFavorite,
  onEdit,
  onAddMovie,
}) {
  if (loading) return <LoadingSpinner label="Loading your collection..." />;

  const recentlyAdded = movies.slice(0, 6);

  const summaryCards = [
    {
      label: 'Total movies',
      value: stats?.totalMovies ?? movies.length,
      icon: Film,
      accent: 'text-sky-400',
    },
    {
      label: 'Watched',
      value: stats?.watchedCount ?? movies.filter((m) => m.status === 'WATCHED').length,
      icon: CheckCircle2,
      accent: 'text-emerald-400',
    },
    {
      label: 'Watchlist',
      value:
        stats?.watchlistCount ??
        movies.filter((m) => m.status === 'PLANNED' || m.status === 'WATCHING').length,
      icon: Bookmark,
      accent: 'text-amber-400',
    },
    {
      label: 'Average rating',
      value: stats?.averageRating ? `${stats.averageRating} / 10` : '—',
      icon: Star,
      accent: 'text-[#FACC15]',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#F9FAFB] sm:text-3xl">
          Your movie collection
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          Track what you plan to watch, rate completed films, and explore your viewing history.
        </p>
      </div>

      {/* Summary Cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-gray-800 bg-[#243044] p-5 shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium tracking-wide text-gray-400 uppercase">
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 ${card.accent}`} />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-[#F9FAFB] sm:text-3xl">
                {card.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Recently Added */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#F9FAFB]">Recently added</h2>
          <Link
            to="/movies"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#E50914] hover:underline"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recentlyAdded.length === 0 ? (
          <EmptyState
            title="Your collection is empty"
            description="Add your first movie to start organizing your watchlist and personal reviews."
            actionLabel="Add movie"
            onAction={onAddMovie}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {recentlyAdded.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onToggleFavorite={onToggleFavorite}
                onEdit={onEdit}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
