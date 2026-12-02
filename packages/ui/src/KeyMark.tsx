/** The Divine Keys key mark. Decorative: pair it with a visible name. */
export function KeyMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="11" cy="18" r="6.5" />
      <path d="M17.5 18H32M27 18v5M31 18v4" />
    </svg>
  );
}
