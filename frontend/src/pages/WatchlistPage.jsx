import { useState } from 'react';
import { Check, Play } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';

export default function WatchlistPage({
  movies,
  loading,
  onToggleFavorite,
  onEdit,
  onUpdateStatus,
  onAddMovie,
}) {
  const [tab, setTab] = useState('ALL');

  if (loading) return <LoadingSpinner />;

  const watchlist = movies.filter((m) => m.status === 'PLANNED' || m.status === 'WATCHING');
  const displayed =
    tab === 'ALL' ? watchlist : watchlist.filter((m) => m.status === tab);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F9FAFB]">Watchlist</h1>
          <p className="mt-1 text-sm text-gray-400">
            Movies you are currently watching or planning to watch.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-gray-800 bg-[#243044] p-1">
          {[
            { key: 'ALL', label: `All (${watchlist.length})` },
            {
              key: 'WATCHING',
              label: `Watching (${watchlist.filter((m) => m.status === 'WATCHING').length})`,
            },
            {
              key: 'PLANNED',
              label: `Planned (${watchlist.filter((m) => m.status === 'PLANNED').length})`,
            },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                tab === item.key
                  ? 'bg-[#E50914] text-white'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {displayed.length === 0 ? (
        <EmptyState
          title="Your watchlist is empty"
          description="Add a movie with Planned or Watching status to keep track of what to watch next."
          actionLabel="Add movie"
          onAction={onAddMovie}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {displayed.map((movie) => (
            <div key={movie.id} className="flex flex-col gap-2">
              <MovieCard
                movie={movie}
                onToggleFavorite={onToggleFavorite}
                onEdit={onEdit}
              />
              <div className="flex gap-2">
                {movie.status === 'PLANNED' && (
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(movie, 'WATCHING')}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-700 bg-[#243044] px-3 py-2 text-xs font-semibold text-amber-300 transition hover:bg-[#2d3b53]"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Start Watching
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onUpdateStatus(movie, 'WATCHED')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-700 bg-[#243044] px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-[#2d3b53]"
                >
                  <Check className="h-3.5 w-3.5" />
                  Mark Watched
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
