// The mark: a C drawn as an open ring in bleu de France, with a yellow headlamp in its opening.
export function Mark({ size = 36, ...props }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" {...props}>
      <rect width="48" height="48" rx="12" fill="#1F4BFF" />
      <path d="M33.5 14.5A13.44 13.44 0 1 0 33.5 33.5" fill="none" stroke="#F4F5F7" strokeWidth="7" />
      <circle cx="35.5" cy="24" r="4.5" fill="#FFD100" />
    </svg>
  );
}

export default function Logo({ size = 36 }) {
  return (
    <span className="logo">
      <Mark size={size} />
      <span className="logo__word">Cavale</span>
    </span>
  );
}
