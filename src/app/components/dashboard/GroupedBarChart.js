/**
 * Dependency-free responsive bar chart for dashboard monthly
 * series. Each series is normalized to its own maximum so counts
 * and currency can share one chart; exact values are available
 * via the bar titles and the legend. Renders gracefully with
 * all-zero data (flat baseline bars).
 *
 * data:   [{ label, values: number[] }]  (values aligned with series)
 * series: [{ label, barClassName, format?: (value) => string }]
 */
export default function GroupedBarChart({ data, series }) {
  const maxima = series.map((_, seriesIndex) =>
    data.reduce(
      (max, point) => Math.max(max, Number(point.values[seriesIndex]) || 0),
      0
    )
  );

  return (
    <div>
      {series.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-x-5 gap-y-1.5" aria-hidden="true">
          {series.map((entry, index) => (
            <span
              key={entry.label}
              className="inline-flex items-center gap-2 text-sm font-semibold text-ink/65"
            >
              <span className={`h-3 w-3 rounded-sm ${entry.barClassName}`} />
              {entry.label}
            </span>
          ))}
        </div>
      )}

      <div
        role="img"
        aria-label={`Bar chart${series.length ? ` of ${series.map((s) => s.label).join(" and ")}` : ""} by month`}
        className="flex h-44 items-end gap-2 sm:gap-3"
      >
        {data.map((point) => (
          <div
            key={point.label}
            className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
          >
            <div className="flex h-36 items-end justify-center gap-1">
              {series.map((entry, seriesIndex) => {
                const value = Number(point.values[seriesIndex]) || 0;
                const max = maxima[seriesIndex];
                const heightPct = max > 0 ? Math.max((value / max) * 100, value > 0 ? 4 : 0) : 0;
                const display = entry.format ? entry.format(value) : String(value);
                return (
                  <span
                    key={entry.label}
                    title={`${point.label} — ${entry.label}: ${display}`}
                    style={{ height: `${heightPct}%` }}
                    className={`w-2.5 rounded-t-md sm:w-3.5 ${entry.barClassName} ${value === 0 ? "opacity-25" : ""}`}
                  />
                );
              })}
            </div>
            <span className="text-[11px] font-semibold text-ink/50" aria-hidden="true">
              {point.label}
            </span>
          </div>
        ))}
      </div>

      <ul className="sr-only">
        {data.map((point) => (
          <li key={point.label}>
            {point.label}:{" "}
            {series
              .map(
                (entry, i) =>
                  `${entry.label} ${
                    entry.format
                      ? entry.format(Number(point.values[i]) || 0)
                      : Number(point.values[i]) || 0
                  }`
              )
              .join(", ")}
          </li>
        ))}
      </ul>
    </div>
  );
}

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** "2026-12" -> "Dec" (series are latest-12-months, labels repeat yearly-safe enough for display). */
export function monthLabel(monthKey) {
  const monthNumber = Number(String(monthKey).slice(5, 7));
  return MONTH_NAMES[monthNumber - 1] || monthKey;
}
