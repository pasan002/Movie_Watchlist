const STATUS_STYLES = {
  PLANNED: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  WATCHING: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  WATCHED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

const STATUS_LABELS = {
  PLANNED: 'Planned',
  WATCHING: 'Watching',
  WATCHED: 'Watched',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-gray-500/15 text-gray-300 border-gray-500/30';
  const label = STATUS_LABELS[status] || status;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      {label}
    </span>
  );
}
