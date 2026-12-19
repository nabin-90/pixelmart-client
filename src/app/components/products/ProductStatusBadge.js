const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800 ring-amber-600/25",
  approved: "bg-lime-pop/50 text-ink ring-lime-pop",
  rejected: "bg-red-100 text-red-700 ring-red-600/25",
  archived: "bg-ink/10 text-ink/55 ring-ink/15",
};

export default function ProductStatusBadge({ status }) {
  const label = status
    ? status.charAt(0).toUpperCase() + status.slice(1)
    : "Unknown";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase ring-1 ${
        STATUS_STYLES[status] || STATUS_STYLES.archived
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}
