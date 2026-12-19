export default function EmptyState({
  icon: Icon,
  title,
  description,
  children,
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-14 text-center sm:py-20">
      {Icon && (
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-sand text-ink/50">
          <Icon className="h-8 w-8" aria-hidden="true" />
        </span>
      )}
      <h2 className="mt-5 text-xl font-extrabold tracking-tight text-ink">
        {title}
      </h2>
      {description && (
        <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink/60">
          {description}
        </p>
      )}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
