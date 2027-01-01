export function RoyalDivider({
  label,
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center gap-4 select-none ${className}`}
      aria-hidden="true"
    >
      <span className="h-px w-12 sm:w-24 bg-gradient-to-r from-transparent to-[#D4AF37]/60" />
      <svg
        width="26"
        height="14"
        viewBox="0 0 26 14"
        fill="none"
        className="text-[#D4AF37] shrink-0"
      >
        <path
          d="M13 1L17.5 7L13 13L8.5 7L13 1Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="rgba(212,175,55,0.16)"
        />
        <circle cx="3" cy="7" r="1.5" fill="currentColor" />
        <circle cx="23" cy="7" r="1.5" fill="currentColor" />
      </svg>
      {label ? (
        <span className="font-royal text-[10px] tracking-[0.28em] uppercase text-[#D4AF37]/80">
          {label}
        </span>
      ) : null}
      <span className="h-px w-12 sm:w-24 bg-gradient-to-l from-transparent to-[#D4AF37]/60" />
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  tamilSubtitle,
  description,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  tamilSubtitle?: string;
  description?: string;
  align?: "center" | "left";
}) {
  const alignClass = align === "center" ? "text-center mx-auto" : "text-left";
  return (
    <div className={`max-w-3xl ${alignClass} mb-12 md:mb-16`}>
      <p className="font-royal text-[11px] sm:text-xs tracking-[0.34em] uppercase text-[#D4AF37] mb-3">
        {eyebrow}
      </p>
      <h2 className="font-royal text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[0.06em] text-[#F5E6C8] leading-tight">
        {title}
      </h2>
      {tamilSubtitle ? (
        <p className="font-tamil text-sm sm:text-base text-[#D4AF37]/85 mt-2 tracking-wide">
          {tamilSubtitle}
        </p>
      ) : null}
      <RoyalDivider className={`mt-5 ${align === "left" ? "justify-start" : ""}`} />
      {description ? (
        <p className="mt-5 text-sm sm:text-base text-[#F5E6C8]/75 leading-relaxed">
          {description}
        </p>
      ) : null}
    </div>
  );
}
