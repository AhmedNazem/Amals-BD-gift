import { notFound } from 'next/navigation';

/** Unmatched URLs below a language render that language's not-found page inside the layout. */
export default function UnknownPage() {
  notFound();
}
