import { Link } from 'react-router-dom';
import { Heart, Star, Clock, Calendar, Pencil, Play } from 'lucide-react';
import StatusBadge from './StatusBadge';

const GENRE_GRADIENTS = [
  'from-slate-800 via-blue-950 to-slate-900',
  'from-slate-800 via-rose-950 to-slate-900',
  'from-slate-800 via-emerald-950 to-slate-900',
  'from-slate-800 via-indigo-950 to-slate-900',
  'from-slate-800 via-amber-950 to-slate-900',
];

function getGradient(title = '') {
  let hash = 0;
  for (let i = 0; i < title.length; i += 1) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  return GENRE_GRADIENTS[Math.abs(hash) % GENRE_GRADIENTS.length];
}

export default function MovieCard({ movie, onToggleFavorite, onEdit }) {
  const gradient = getGradient(movie.title);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-gray-800 bg-[#243044] shadow-lg transition hover:-translate-y-0.5 hover:border-gray-600">
      <Link
        to={`/movies/${movie.id}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-[#101827]"
      >
        {movie.posterUrl ? (
          <img
            src={movie.posterUrl}
            alt={`${movie.title} poster`}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div
            className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${gradient} p-4 text-center`}
          >
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white/90 transition group-hover:scale-110">
              <Play className="h-5 w-5 fill-current" />
            </div>
            <span className="line-clamp-1 text-xs font-medium tracking-wide text-gray-300 uppercase">
              {movie.genre || 'Movie'}
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3">
          <StatusBadge status={movie.status} />
        </div>

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {onToggleFavorite && (
            <button
              type="button"
              aria-label={movie.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleFavorite(movie);
              }}
              className={`rounded-full p-2 backdrop-blur-md transition ${
                movie.isFavorite
                  ? 'bg-[#E50914] text-white'
                  : 'bg-black/50 text-gray-200 hover:bg-black/75'
              }`}
            >
              <Heart className={`h-4 w-4 ${movie.isFavorite ? 'fill-current' : ''}`} />
            </button>
          )}
          {onEdit && (
            <button
              type="button"
              aria-label={`Edit ${movie.title}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onEdit(movie);
              }}
              className="rounded-full bg-black/50 p-2 text-gray-200 backdrop-blur-md transition hover:bg-black/75"
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/movies/${movie.id}`}
              className="line-clamp-1 text-base font-bold text-[#F9FAFB] transition hover:text-[#E50914]"
            >
              {movie.title}
            </Link>
            {typeof movie.rating === 'number' && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#101827]/70 px-2 py-0.5 text-xs font-semibold text-[#FACC15]">
                <Star className="h-3.5 w-3.5 fill-current" />
                {movie.rating}
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-gray-400">
            {[movie.genre || 'Uncategorized', movie.releaseYear].filter(Boolean).join(' • ')}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-gray-700/70 pt-3 text-xs text-gray-400">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {movie.duration ? `${movie.duration} min` : '—'}
          </span>
          {movie.watchedDate ? (
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <Calendar className="h-3.5 w-3.5" />
              {movie.watchedDate}
            </span>
          ) : (
            <span className="text-gray-500">{movie.director || 'No director'}</span>
          )}
        </div>
      </div>
    </article>
  );
}
