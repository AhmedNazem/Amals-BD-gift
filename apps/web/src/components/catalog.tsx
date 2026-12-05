'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Search, ArrowUpRight, ArrowLeft } from 'lucide-react';
import type { GalleryData, Artwork } from '@amal/shared';
import { Wordmark } from './brand';
import { CatalogFooter } from './catalog-footer';
import { useLanguage, money } from '@/lib/i18n';
import { useCatalogEntrances } from './use-catalog-entrances';
import { CatalogHeading } from './catalog-heading';
import { LanguageSwitch } from './language-switch';

export function Catalog({
  data,
  onOpen,
  onReturn,
}: {
  data: GalleryData;
  onOpen?: (slug: string, control: string) => void;
  onReturn?: () => void;
}) {
  const { lang, t, href } = useLanguage();
  const [query, setQuery] = useState('');
  const [works, setWorks] = useState<Artwork[]>(data.artworks);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const catalog = useCatalogEntrances(works, query);
  const filtered = works.filter((a) =>
    `${a.title} ${a.titleAr} ${a.medium} ${a.mediumAr}`.toLowerCase().includes(query.toLowerCase()),
  );
  const more = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/v1/artworks?offset=${works.length}&limit=24`);
      if (!response.ok) throw new Error();
      const next = await response.json();
      setWorks((prev) => [...prev, ...next.items]);
    } catch {
      setError(t('Could not load more works. Try again.', 'تعذّر تحميل المزيد. حاولي مجدداً.'));
    }
    setLoading(false);
  };
  const workLink = (slug: string, id: string) => ({
    href: href(`/gallery/${slug}`),
    id,
    onNavigate: onOpen ? (event: { preventDefault: () => void }) => {
      event.preventDefault();
      onOpen(slug, id);
    } : undefined,
  });
  return (
    <main ref={catalog} className="catalog-page">
      <header className="site-header">
        <Wordmark />
        <div className="header-actions">
          <LanguageSwitch />
          {onReturn ? (
            <button className="text-link" onClick={onReturn}>
              <ArrowLeft size={16} />
              {t('Back to the room', 'العودة للغرفة')}
            </button>
          ) : (
            <Link className="text-link" href={href('/')}>
              <ArrowLeft size={16} />
              {t('The atelier', 'المرسم')}
            </Link>
          )}
        </div>
      </header>
      <CatalogHeading settings={data.settings} />
      <div className="catalog-toolbar">
        <span>
          {data.total.toString().padStart(2, '0')} {t('works on display', 'أعمال معروضة')}
        </span>
        <label className="search-field">
          <Search size={17} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Find a painting…', 'ابحثي عن لوحة…')}
            aria-label={t('Search the collection', 'البحث في الأعمال')}
          />
        </label>
      </div>
      <section className="catalog-grid" aria-label={t('Artworks', 'الأعمال الفنية')}>
        {filtered.map((a, i) => (
          <article className={`catalog-work work-${i % 3}`} key={a.id} data-entrance={a.id}>
            <div className="catalog-image">
              <Link {...workLink(a.slug, `catalog-${a.slug}`)} aria-label={t(`Open ${a.title}`, `افتحي ${a.titleAr || a.title}`)}>
                  <img
                    src={a.image.detail}
                    alt={lang === 'ar' && a.altAr ? a.altAr : a.alt}
                    loading={i < 3 ? 'eager' : 'lazy'}
                    width={a.image.width}
                    height={a.image.height}
                  />
              </Link>
            </div>
            <div className="catalog-work-label">
              <div>
                <h2>
                  <Link {...workLink(a.slug, `catalog-title-${a.slug}`)}>
                    {lang === 'ar' && a.titleAr ? a.titleAr : a.title}
                  </Link>
                </h2>
                <p>{lang === 'ar' && a.mediumAr ? a.mediumAr : a.medium}</p>
              </div>
              <span>
                <bdi>{money(a.price, a.currency, lang)}</bdi>
                <ArrowUpRight size={16} />
              </span>
            </div>
            {a.sample && (
              <small className="sample-note">
                {t('Generated study / sample price', 'دراسة مولّدة / سعر تجريبي')}
              </small>
            )}
          </article>
        ))}
      </section>
      {!filtered.length && (
        <div className="empty-state">
          <h2>{t('No works found.', 'لا توجد أعمال مطابقة.')}</h2>
          <button className="text-link" onClick={() => setQuery('')}>
            {t('See the whole collection', 'شاهدي المجموعة كاملة')}
          </button>
        </div>
      )}
      {works.length < data.total && (
        <button className="button outline" disabled={loading} onClick={more}>
          {loading ? t('Loading…', 'جارٍ التحميل…') : t('More works', 'المزيد من الأعمال')}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      <CatalogFooter />
    </main>
  );
}
