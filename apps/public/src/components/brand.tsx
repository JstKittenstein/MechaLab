/** Mark: the three layers of a game, stacked. */
export function BrandMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={`ui-swatch ${className}`} aria-hidden="true" focusable="false">
      <path d="M18 3 33 11 18 19 3 11Z" fill="#ffc61a" />
      <path d="m3 17 15 8 15-8v4l-15 8-15-8Z" fill="#2b42e0" />
      <path d="m3 24 15 8 15-8v4l-15 8-15-8Z" fill="#f6f4ef" />
    </svg>
  );
}

export const Arrow = () => (
  <svg viewBox="0 0 24 24" className="ui-arrow size-5 shrink-0" aria-hidden="true" focusable="false">
    <path d="M3 12h17m-7-7 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.5" />
  </svg>
);
