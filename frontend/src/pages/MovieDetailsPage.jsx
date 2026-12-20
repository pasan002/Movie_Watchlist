import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Heart,
  Pencil,
  Star,
  Trash2,
  User,
  AlertCircle,
  Check,
} from 'lucide-react';
import { moviesApi } from '../api/moviesApi';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

export default function MovieDetailsPage({
  onEdit,
  onDelete,
  onUpdateMovie,
}) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rating, setRating] = useState('');
  const [review, setReview] = useState('');
  const [watchedDate, setWatchedDate] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    moviesApi
      .getById(id)
      .then((data) => {
        if (!active) return;
        setMovie(data);
        setRating(data.rating ?? '');
        setReview(data.review || '');
        setWatchedDate(data.watchedDate || '');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load movie details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading movie details..." />;

  if (error || !movie) {
    return (
      <div className="space-y-4">
        <Link
          to="/movies"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to movies
        </Link>
        <div className="flex items-center gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 p-6 text-red-200">
          <AlertCircle className="h-5 w-5 shrink-0 text-[#E50914]" />
          <div>
            <h2 className="font-semibold">Unable to load movie</h2>
            <p className="text-sm text-red-300">{error || 'Movie not found.'}</p>
          </div>
        </div>
      </div>
    );
  }

  const handleStatusChange = async (newStatus) => {
    const updated = await onUpdateMovie(movie.id, { status: newStatus });
    if (updated) {
      setMovie(updated);
      setWatchedDate(updated.watchedDate || '');
    }
  };

  const handleFavoriteToggle = async () => {
    const updated = await onUpdateMovie(movie.id, { isFavorite: !movie.isFavorite });
    if (updated) setMovie(updated);
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    setSavingReview(true);
    setSavedNotice(false);
    try {
      const updated = await onUpdateMovie(movie.id, {
        rating: rating === '' ? null : Number(rating),
        review,
        watchedDate: watchedDate || null,
      });
      if (updated) {
        setMovie(updated);
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2500);
      }
    } finally {
      setSavingReview(false);
    }
  };

  const handleDelete = async () => {
    await onDelete(movie.id);
    navigate('/movies');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/movies"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-400 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All movies
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleFavoriteToggle}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition ${
              movie.isFavorite
                ? 'border-[#E50914] bg-[#E50914]/15 text-[#E50914]'
                : 'border-gray-700 bg-[#243044] text-gray-300 hover:text-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${movie.isFavorite ? 'fill-current' : ''}`} />
            {movie.isFavorite ? 'Favorited' : 'Favorite'}
          </button>

          <button
            type="button"
            onClick={() => onEdit(movie, (updated) => setMovie(updated))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-700 bg-[#243044] px-3 py-2 text-sm font-medium text-gray-200 transition hover:bg-[#2d3b53]"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-lg bg-[#E50914] px-3 py-2 text-sm font-semibold text-white hover:bg-[#f6121d]"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-lg border border-gray-700 px-3 py-2 text-sm text-gray-300 hover:bg-[#243044]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/20"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Movie Header Card */}
      <div className="overflow-hidden rounded-2xl border border-gray-800 bg-[#243044] shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-3">
          <div className="aspect-[16/10] bg-[#101827] md:aspect-auto">
            {movie.posterUrl ? (
              <img
                src={movie.posterUrl}
                alt={`${movie.title} poster`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[220px] flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-[#101827] p-6 text-center">
                <span className="text-xs font-semibold tracking-widest text-gray-400 uppercase">
                  {movie.genre || 'Movie'}
                </span>
                <p className="mt-2 text-xl font-bold text-white/90">{movie.title}</p>
              </div>
            )}
          </div>

          <div className="space-y-4 p-6 md:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="mb-2 flex items-center gap-2.5">
                  <StatusBadge status={movie.status} />
                  {movie.genre && (
                    <span className="rounded-full bg-[#101827] px-2.5 py-0.5 text-xs text-gray-300">
                      {movie.genre}
                    </span>
                  )}
                </div>
                <h1 className="text-2xl font-extrabold text-[#F9FAFB] sm:text-3xl">
                  {movie.title}
                </h1>
              </div>

              {typeof movie.rating === 'number' && (
                <div className="flex items-center gap-1.5 rounded-xl bg-[#101827] px-3.5 py-2 text-[#FACC15]">
                  <Star className="h-5 w-5 fill-current" />
                  <span className="text-lg font-bold">{movie.rating}</span>
                  <span className="text-xs text-gray-400">/ 10</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-300">
              {movie.releaseYear && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  {movie.releaseYear}
                </span>
              )}
              {movie.duration && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-gray-400" />
                  {movie.duration} min
                </span>
              )}
              {movie.director && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-4 w-4 text-gray-400" />
                  {movie.director}
                </span>
              )}
            </div>

            {movie.description && (
              <p className="text-sm leading-relaxed text-gray-300">{movie.description}</p>
            )}

            <div className="flex flex-wrap items-center gap-4 border-t border-gray-700/80 pt-4">
              <div>
                <label className="mr-2 text-xs font-semibold tracking-wide text-gray-400 uppercase">
                  Status:
                </label>
                <select
                  value={movie.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="rounded-lg border border-gray-700 bg-[#101827] px-3 py-1.5 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
                >
                  <option value="PLANNED">Planned</option>
                  <option value="WATCHING">Watching</option>
                  <option value="WATCHED">Watched</option>
                </select>
              </div>
              {movie.watchedDate && (
                <span className="text-xs text-emerald-300">
                  Completed on {movie.watchedDate}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Personal Rating & Review Form */}
      <form
        onSubmit={handleSaveReview}
        className="space-y-4 rounded-2xl border border-gray-800 bg-[#243044] p-6 shadow-md"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#F9FAFB]">Personal Rating &amp; Review</h2>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
              <Check className="h-4 w-4" /> Saved
            </span>
          )}
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold tracking-wide text-gray-300 uppercase">
            Rating (1 to 10)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setRating(Number(rating) === num ? '' : num)}
                className={`flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-bold transition ${
                  Number(rating) === num
                    ? 'border-[#FACC15] bg-[#FACC15] text-[#101827]'
                    : 'border-gray-700 bg-[#101827] text-gray-300 hover:border-gray-500'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold tracking-wide text-gray-300 uppercase">
              Personal Review
            </label>
            <textarea
              rows={4}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Write your thoughts, favorite scenes, or takeaway..."
              className="w-full rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wide text-gray-300 uppercase">
              Watch Completion Date
            </label>
            <input
              type="date"
              value={watchedDate}
              onChange={(e) => setWatchedDate(e.target.value)}
              className="w-full rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
            />
            <p className="mt-2 text-xs text-gray-400">
              Automatically recorded when a movie is marked as Watched.
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingReview}
            className="rounded-lg bg-[#E50914] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#f6121d] disabled:opacity-60"
          >
            {savingReview ? 'Saving...' : 'Save Rating & Review'}
          </button>
        </div>
      </form>
    </div>
  );
}
