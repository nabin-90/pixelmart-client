import { cn } from "@/lib/utils";

const ROLE_STYLES = {
  admin: "bg-ink text-lime-pop ring-ink",
  seller: "bg-primary/10 text-primary ring-primary/25",
  buyer: "bg-sand text-ink/70 ring-ink/10",
};

export function RoleBadge({ role }) {
  const label = role
    ? role.charAt(0).toUpperCase() + role.slice(1)
    : "Unknown";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase ring-1",
        ROLE_STYLES[role] || ROLE_STYLES.buyer
      )}
    >
      {label}
    </span>
  );
}

const STATUS_STYLES = {
  active: "bg-lime-pop/50 text-ink ring-lime-pop",
  blocked: "bg-red-100 text-red-700 ring-red-600/25",
};

export function UserStatusBadge({ status }) {
  const label = status
    ? status.charAt(0).toUpperCase() + status.slice(1)
    : "Unknown";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase ring-1",
        STATUS_STYLES[status] || STATUS_STYLES.blocked
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}
