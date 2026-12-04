'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Search, ArrowUpRight, ArrowLeft } from 'lucide-react';
import type { GalleryData, Artwork } from '@amal/shared';
import { Wordmark, Flower } from './brand';
import { useLanguage, money } from '@/lib/i18n';
export function Catalog({
  data,
  onOpen,
  onReturn,
}: {
  data: GalleryData;
  onOpen?: (slug: string) => void;
  onReturn?: () => void;
}) {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [works, setWorks] = useState<Artwork[]>(data.artworks);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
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
  return (
    <main className="catalog-page">
      <header className="site-header">
        <Wordmark />
        <div className="header-actions">
          {onReturn ? (
            <button className="text-link" onClick={onReturn}>
              <ArrowLeft size={16} />
              {t('Back to the room', 'العودة للغرفة')}
            </button>
          ) : (
            <Link className="text-link" href="/">
              <ArrowLeft size={16} />
              {t('The atelier', 'المرسم')}
            </Link>
          )}
        </div>
      </header>
      <section className="catalog-heading">
        <div>
          <p className="eyebrow">{lang === 'ar' ? data.settings.titleAr : data.settings.title}</p>
          <h1>
            {t('Things that', 'أشياء')}
            <br />
            <em>{t('stay with you.', 'تبقى معكِ.')}</em>
          </h1>
        </div>
        <Flower />
        <p>{lang === 'ar' ? data.settings.statementAr : data.settings.statement}</p>
      </section>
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
          <article className={`catalog-work work-${i % 3}`} key={a.id}>
            <div className="catalog-image">
              {onOpen ? (
                <button
                  id={`catalog-${a.slug}`}
                  onClick={() => onOpen(a.slug)}
                  aria-label={t(`Open ${a.title}`, `افتحي ${a.titleAr || a.title}`)}
                >
                  <img
                    src={a.image.detail}
                    alt={lang === 'ar' && a.altAr ? a.altAr : a.alt}
                    loading={i < 3 ? 'eager' : 'lazy'}
                    width={a.image.width}
                    height={a.image.height}
                  />
                </button>
              ) : (
                <Link href={`/gallery/${a.slug}`}>
                  <img
                    src={a.image.detail}
                    alt={lang === 'ar' && a.altAr ? a.altAr : a.alt}
                    loading={i < 3 ? 'eager' : 'lazy'}
                    width={a.image.width}
                    height={a.image.height}
                  />
                </Link>
              )}
            </div>
            <div className="catalog-work-label">
              <div>
                <h2>
                  {onOpen ? (
                    <button onClick={() => onOpen(a.slug)}>
                      {lang === 'ar' && a.titleAr ? a.titleAr : a.title}
                    </button>
                  ) : (
                    <Link href={`/gallery/${a.slug}`}>
                      {lang === 'ar' && a.titleAr ? a.titleAr : a.title}
                    </Link>
                  )}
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
      <footer className="site-footer">
        <Wordmark />
        <p>{t('A quiet place for things that bloom.', 'مساحة هادئة للأشياء التي تُزهر.')}</p>
        <Link href="/admin">
          {t('Artist space', 'مساحة الفنانة')}
          <ArrowUpRight size={13} />
        </Link>
      </footer>
    </main>
  );
}
