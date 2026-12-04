import Link from 'next/link';
export function Flower({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.1">
        {[0, 60, 120, 180, 240, 300].map((r) => (
          <ellipse key={r} cx="40" cy="28" rx="9" ry="20" transform={`rotate(${r} 40 40)`} />
        ))}
        <circle cx="40" cy="40" r="5" />
      </g>
    </svg>
  );
}
export function Wordmark({ link = true }: { link?: boolean }) {
  const content = (
    <>
      <span className="brand-en">
        Amal<span className="brand-dot">.</span>
      </span>
    </>
  );
  return link ? (
    <Link href="/" className="wordmark" aria-label="Amal, home">
      {content}
    </Link>
  ) : (
    <span className="wordmark">{content}</span>
  );
}
