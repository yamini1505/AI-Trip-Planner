/** Shows overall trip progress based on how many stops are marked visited. */
export default function ProgressBar({ visitedCount, totalCount }) {
  const percent = totalCount > 0 ? Math.round((visitedCount / totalCount) * 100) : 0;

  return (
    <div className="rounded-2xl border border-harbor-900/10 dark:border-glass-border bg-white dark:bg-glass-bg p-4 shadow-card transition-all">
      <div className="flex items-center justify-between text-sm mb-2">
        <span className="font-display text-harbor-950 dark:text-hero-heading transition-colors">Trip progress</span>
        <span className="font-mono text-harbor-950/60 dark:text-hero-description transition-colors">
          {visitedCount} / {totalCount} stops visited
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Trip progress"
        className="h-2 w-full overflow-hidden rounded-full bg-sand-200 dark:bg-black/30"
      >
        <div
          className="h-full rounded-full bg-coral-500 dark:bg-coral-500 transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
