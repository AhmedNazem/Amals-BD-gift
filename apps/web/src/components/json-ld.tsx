import { serializeJsonLd } from '@/lib/structured-data';

/** One schema.org block. Server component: the JSON is in the HTML crawlers receive. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
