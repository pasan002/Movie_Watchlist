import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Clock, Film, Star, Heart } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const PIE_COLORS = ['#38BDF8', '#FACC15', '#10B981'];

function formatWatchTime(minutes) {
  if (!minutes) return '0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

export default function StatisticsPage({ stats, loading, onAddMovie }) {
  if (loading) return <LoadingSpinner label="Calculating statistics..." />;

  if (!stats || stats.totalMovies === 0) {
    return (
      <EmptyState
        title="No statistics available yet"
        description="Add movies and mark them as watched to see genre distributions, viewing activity, and total watch time."
        actionLabel="Add movie"
        onAction={onAddMovie}
      />
    );
  }

  const statCards = [
    {
      label: 'Total Watch Time',
      value: formatWatchTime(stats.totalWatchTimeMinutes),
      sub: `${stats.totalWatchTimeMinutes} minutes watched`,
      icon: Clock,
      color: 'text-emerald-400',
    },
    {
      label: 'Average Rating',
      value: stats.averageRating ? `${stats.averageRating} / 10` : '—',
      sub: `Across ${stats.ratedCount} rated movies`,
      icon: Star,
      color: 'text-[#FACC15]',
    },
    {
      label: 'Watched Movies',
      value: stats.watchedCount,
      sub: `${stats.watchlistCount} in watchlist`,
      icon: Film,
      color: 'text-sky-400',
    },
    {
      label: 'Favorites',
      value: stats.favoritesCount,
      sub: `Out of ${stats.totalMovies} total`,
      icon: Heart,
      color: 'text-[#E50914]',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#F9FAFB]">Statistics</h1>
        <p className="mt-1 text-sm text-gray-400">
          Insights into your genres, watch status, and viewing activity over time.
        </p>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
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
                <Icon className={`h-4 w-4 ${card.color}`} />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#F9FAFB]">{card.value}</p>
              <p className="mt-1 text-xs text-gray-400">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Genre Distribution */}
        <section className="rounded-2xl border border-gray-800 bg-[#243044] p-5 shadow-md">
          <h2 className="mb-4 text-base font-bold text-[#F9FAFB]">Genre Distribution</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.genreDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="genre" stroke="#9CA3AF" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#9CA3AF" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101827',
                    borderColor: '#374151',
                    color: '#F9FAFB',
                    borderRadius: '0.75rem',
                  }}
                />
                <Bar dataKey="count" name="Movies" fill="#E50914" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Status Breakdown */}
        <section className="rounded-2xl border border-gray-800 bg-[#243044] p-5 shadow-md">
          <h2 className="mb-4 text-base font-bold text-[#F9FAFB]">Watch Status Breakdown</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.statusDistribution}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {stats.statusDistribution.map((entry, idx) => (
                    <Cell
                      key={entry.status}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101827',
                    borderColor: '#374151',
                    color: '#F9FAFB',
                    borderRadius: '0.75rem',
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Viewing Activity */}
        <section className="rounded-2xl border border-gray-800 bg-[#243044] p-5 shadow-md lg:col-span-2">
          <h2 className="mb-4 text-base font-bold text-[#F9FAFB]">
            Viewing Activity (Completed Movies by Month)
          </h2>
          {stats.viewingActivity.length === 0 ? (
            <p className="py-12 text-center text-sm text-gray-400">
              No completed movies with watch dates recorded yet.
            </p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.viewingActivity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} />
                  <YAxis allowDecimals={false} stroke="#9CA3AF" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#101827',
                      borderColor: '#374151',
                      color: '#F9FAFB',
                      borderRadius: '0.75rem',
                    }}
                  />
                  <Bar
                    dataKey="count"
                    name="Movies Watched"
                    fill="#FACC15"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
