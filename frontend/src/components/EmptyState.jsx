import { Film, Plus } from 'lucide-react';

export default function EmptyState({
  title = 'No movies found',
  description = 'Try adjusting your search or filters, or add a new movie to your collection.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-700 bg-[#243044]/40 px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#243044] text-gray-400">
        <Film className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-semibold text-[#F9FAFB]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-gray-400">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#f6121d]"
        >
          <Plus className="h-4 w-4" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
