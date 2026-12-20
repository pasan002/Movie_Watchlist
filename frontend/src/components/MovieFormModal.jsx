import { useEffect, useState } from 'react';
import { X, AlertCircle } from 'lucide-react';

const INITIAL_FORM = {
  title: '',
  releaseYear: '',
  genre: '',
  duration: '',
  director: '',
  posterUrl: '',
  description: '',
  status: 'PLANNED',
  rating: '',
  review: '',
  isFavorite: false,
  watchedDate: '',
};

const COMMON_GENRES = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Fantasy',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Thriller',
];

export default function MovieFormModal({ isOpen, movie, onClose, onSave }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (movie) {
      setForm({
        title: movie.title || '',
        releaseYear: movie.releaseYear ?? '',
        genre: movie.genre || '',
        duration: movie.duration ?? '',
        director: movie.director || '',
        posterUrl: movie.posterUrl || '',
        description: movie.description || '',
        status: movie.status || 'PLANNED',
        rating: movie.rating ?? '',
        review: movie.review || '',
        isFavorite: Boolean(movie.isFavorite),
        watchedDate: movie.watchedDate || '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setError('');
  }, [isOpen, movie]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim()) {
      setError('Movie title is required.');
      return;
    }

    if (form.rating !== '' && (Number(form.rating) < 1 || Number(form.rating) > 10)) {
      setError('Rating must be between 1 and 10.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      releaseYear: form.releaseYear === '' ? null : Number(form.releaseYear),
      genre: form.genre.trim(),
      duration: form.duration === '' ? null : Number(form.duration),
      director: form.director.trim(),
      posterUrl: form.posterUrl.trim(),
      description: form.description.trim(),
      status: form.status,
      rating: form.rating === '' ? null : Number(form.rating),
      review: form.review.trim(),
      isFavorite: form.isFavorite,
      watchedDate: form.watchedDate || null,
    };

    try {
      setSubmitting(true);
      await onSave(payload, movie?.id);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save movie.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-700 bg-[#243044] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-gray-700 pb-4">
          <h2 id="movie-modal-title" className="text-xl font-bold text-[#F9FAFB]">
            {movie ? 'Edit Movie' : 'Add New Movie'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-[#101827] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#E50914]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-gray-300 uppercase">
                Title <span className="text-[#E50914]">*</span>
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Inception"
                className="w-full rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-gray-300 uppercase">
                Genre
              </label>
              <input
                list="genre-options"
                value={form.genre}
                onChange={(e) => setForm({ ...form, genre: e.target.value })}
                placeholder="e.g., Sci-Fi"
                className="w-full rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
              />
              <datalist id="genre-options">
                {COMMON_GENRES.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-gray-300 uppercase">
                Release Year
              </label>
              <input
                type="number"
                min="1888"
                max="2100"
                value={form.releaseYear}
                onChange={(e) => setForm({ ...form, releaseYear: e.target.value })}
                placeholder="e.g., 2010"
                className="w-full rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-gray-300 uppercase">
                Duration (minutes)
              </label>
              <input
                type="number"
                min="1"
                max="2000"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="e.g., 148"
                className="w-full rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-gray-300 uppercase">
                Director
              </label>
              <input
                type="text"
                value={form.director}
                onChange={(e) => setForm({ ...form, director: e.target.value })}
                placeholder="e.g., Christopher Nolan"
                className="w-full rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-gray-300 uppercase">
                Watch Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
              >
                <option value="PLANNED">Planned</option>
                <option value="WATCHING">Watching</option>
                <option value="WATCHED">Watched</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-gray-300 uppercase">
                Rating (1–10)
              </label>
              <input
                type="number"
                min="1"
                max="10"
                step="0.5"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
                placeholder="Optional (1–10)"
                className="w-full rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-gray-300 uppercase">
                Watched Date
              </label>
              <input
                type="date"
                value={form.watchedDate}
                onChange={(e) => setForm({ ...form, watchedDate: e.target.value })}
                className="w-full rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-gray-300 uppercase">
                Poster URL (optional)
              </label>
              <input
                type="text"
                value={form.posterUrl}
                onChange={(e) => setForm({ ...form, posterUrl: e.target.value })}
                placeholder="https://... or /pics/poster.jpg"
                className="w-full rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-gray-300 uppercase">
                Description
              </label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Short synopsis..."
                className="w-full rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-gray-300 uppercase">
                Personal Review
              </label>
              <textarea
                rows={3}
                value={form.review}
                onChange={(e) => setForm({ ...form, review: e.target.value })}
                placeholder="Write your thoughts..."
                className="w-full rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-gray-200">
                <input
                  type="checkbox"
                  checked={form.isFavorite}
                  onChange={(e) => setForm({ ...form, isFavorite: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-600 bg-[#101827] accent-[#E50914]"
                />
                Mark as Favorite
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-700 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-600 px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-[#101827]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#E50914] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#f6121d] disabled:opacity-60"
            >
              {submitting ? 'Saving...' : movie ? 'Save Changes' : 'Add Movie'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
