import Link from 'next/link';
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
