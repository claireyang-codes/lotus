const HIGHLIGHT = {
  upper: <path d="M23 21h18l1.5 8H21.5z" />,
  core: <ellipse cx="32" cy="33" rx="6.5" ry="5.5" />,
  back: <path d="M24 22h16l-1.5 17h-13z" />,
  lower: (
    <>
      <path d="M26.5 43h4.5v13.5h-4.5z" />
      <path d="M33 43h4.5v13.5H33z" />
    </>
  ),
  glutes: <path d="M25 39.5h14l-1 6.5H26z" />,
  arms: (
    <>
      <path d="M17.5 30.5l4.5-9.5 3 1.4-4 10.4z" />
      <path d="M46.5 30.5L42 21l-3 1.4 4 10.4z" />
    </>
  ),
  shoulders: (
    <>
      <circle cx="23" cy="22" r="3.4" />
      <circle cx="41" cy="22" r="3.4" />
    </>
  ),
  full: (
    <>
      <path d="M23 21h18l2 12-4 8H25l-4-8z" />
      <path d="M26.5 42h4.5v14.5h-4.5z" />
      <path d="M33 42h4.5v14.5H33z" />
    </>
  ),
};

/** Simple botanical line-art figure with the targeted body region filled in. */
export default function MuscleGlyph({ region = "full", className = "h-12 w-12" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="32" cy="10" r="5" />
      <path d="M32 15v3" />
      <path d="M23 21h18l2 12-4 8H25l-4-8z" />
      <path d="M23 22l-6.5 9 2.5 12" />
      <path d="M41 22l6.5 9-2.5 12" />
      <path d="M27 42v15" />
      <path d="M37 42v15" />
      <g fill="currentColor" stroke="none" opacity="0.55">
        {HIGHLIGHT[region] || HIGHLIGHT.full}
      </g>
    </svg>
  );
}