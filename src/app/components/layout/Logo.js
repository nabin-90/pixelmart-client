export default function Logo({ tone = "dark", className = "" }) {
  const isLight = tone === "light";

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className={`grid h-9 w-9 shrink-0 grid-cols-2 gap-[3px] rounded-[10px] p-[7px] shadow-sm ${
          isLight ? "bg-paper ring-1 ring-white/20" : "bg-ink"
        }`}
      >
        <span className="rounded-[3px] bg-lime-pop" />
        <span className="rounded-[3px] bg-brand" />
        <span className="rounded-[3px] bg-white" />
        <span className="rounded-[3px] bg-white/45" />
      </span>
      <span
        className={`text-[1.35rem] leading-none font-extrabold tracking-tight ${
          isLight ? "text-paper" : "text-ink"
        }`}
      >
        Pixel
        <span className={isLight ? "text-lime-pop" : "text-primary"}>
          Mart
        </span>
      </span>
    </span>
  );
}
