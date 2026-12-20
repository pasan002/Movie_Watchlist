/**
 * Calculates viewing statistics from the stored movie collection.
 * @param {Array<object>} movies
 */
export function calculateStatistics(movies) {
  const totalMovies = movies.length;
  const watchedMovies = movies.filter((m) => m.status === 'WATCHED');
  const plannedMovies = movies.filter((m) => m.status === 'PLANNED');
  const watchingMovies = movies.filter((m) => m.status === 'WATCHING');
  const favoritesCount = movies.filter((m) => m.isFavorite).length;

  const ratedMovies = movies.filter((m) => typeof m.rating === 'number');
  const averageRating =
    ratedMovies.length > 0
      ? Math.round(
          (ratedMovies.reduce((sum, m) => sum + m.rating, 0) / ratedMovies.length) * 10
        ) / 10
      : 0;

  const totalWatchTimeMinutes = watchedMovies.reduce(
    (sum, m) => sum + (typeof m.duration === 'number' ? m.duration : 0),
    0
  );

  // Genre distribution across all movies
  const genreMap = new Map();
  for (const movie of movies) {
    const genre = movie.genre && movie.genre.trim() ? movie.genre.trim() : 'Uncategorized';
    genreMap.set(genre, (genreMap.get(genre) || 0) + 1);
  }
  const genreDistribution = Array.from(genreMap.entries())
    .map(([genre, count]) => ({ genre, count }))
    .sort((a, b) => b.count - a.count);

  const statusDistribution = [
    { status: 'PLANNED', count: plannedMovies.length },
    { status: 'WATCHING', count: watchingMovies.length },
    { status: 'WATCHED', count: watchedMovies.length },
  ];

  // Viewing activity grouped by YYYY-MM of watchedDate
  const activityMap = new Map();
  for (const movie of watchedMovies) {
    if (!movie.watchedDate) continue;
    const month = movie.watchedDate.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) continue;
    const entry = activityMap.get(month) || { month, count: 0, minutes: 0 };
    entry.count += 1;
    entry.minutes += typeof movie.duration === 'number' ? movie.duration : 0;
    activityMap.set(month, entry);
  }
  const viewingActivity = Array.from(activityMap.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  return {
    totalMovies,
    watchedCount: watchedMovies.length,
    watchlistCount: plannedMovies.length + watchingMovies.length,
    plannedCount: plannedMovies.length,
    watchingCount: watchingMovies.length,
    favoritesCount,
    ratedCount: ratedMovies.length,
    averageRating,
    totalWatchTimeMinutes,
    genreDistribution,
    statusDistribution,
    viewingActivity,
  };
}
