import { Search, RotateCcw } from 'lucide-react';

export default function FilterBar({
  filters,
  onChange,
  onReset,
  genres = [],
  years = [],
  showStatusFilter = true,
}) {
  const handleField = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="rounded-2xl border border-gray-800 bg-[#243044] p-4 shadow-md">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            aria-label="Search movies by title"
            placeholder="Search by title or director..."
            value={filters.search}
            onChange={(e) => handleField('search', e.target.value)}
            className="w-full rounded-lg border border-gray-700 bg-[#101827] py-2 pr-3 pl-9 text-sm text-[#F9FAFB] placeholder-gray-500 focus:border-[#E50914] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by genre"
          value={filters.genre}
          onChange={(e) => handleField('genre', e.target.value)}
          className="rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
        >
          <option value="ALL">All Genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by release year"
          value={filters.year}
          onChange={(e) => handleField('year', e.target.value)}
          className="rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
        >
          <option value="ALL">All Years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        {showStatusFilter && (
          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) => handleField('status', e.target.value)}
            className="rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="PLANNED">Planned</option>
            <option value="WATCHING">Watching</option>
            <option value="WATCHED">Watched</option>
          </select>
        )}

        <div className="flex gap-2">
          <select
            aria-label="Filter by minimum rating"
            value={filters.minRating}
            onChange={(e) => handleField('minRating', e.target.value)}
            className="w-full rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
          >
            <option value="ALL">Any Rating</option>
            {[9, 8, 7, 6, 5].map((r) => (
              <option key={r} value={r}>
                {r}+ Stars
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onReset}
            title="Reset filters"
            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-gray-700 bg-[#101827] px-3 py-2 text-gray-300 transition hover:border-gray-500 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
