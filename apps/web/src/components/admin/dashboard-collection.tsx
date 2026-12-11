'use client';
import { Plus, LockKeyhole, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { useRowMotion } from './use-row-motion';
import { CollectionRow, type CollectionRowActions } from './collection-row';
import type { AdminArtwork } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { filterCount, matchesCollection, needsWholeCollection, type StatusCounts } from './collection-filter';

export function DashboardCollection({works, total, counts, pagingAll, busy, actions, loadMore, loadRest, filter, setFilter, query, setQuery, loading}: {
  works: AdminArtwork[];
  total: number;
  counts: StatusCounts | null;
  pagingAll: boolean;
  loadRest: () => Promise<void>;
  busy: string;
  actions: CollectionRowActions;
  loadMore: () => Promise<void>;
  filter: string;
  setFilter: (value: string) => void;
  query: string;
  setQuery: (value: string) => void;
  loading: boolean;
}) {
  const {t} = useLanguage();
  const {setEditor} = actions;
  const [loadingMore, setLoadingMore] = useState(false);
  const results = works.map((a, i) => ({a, i})).filter(({a}) => matchesCollection(a, filter, query));
  // Searching or filtering a partly loaded collection loads the rest first, so nothing she has is missed.
  const whole = needsWholeCollection(filter, query, works.length, total);
  // Again after a reload trims the list to its first page; a failed load waits for her next change.
  useEffect(() => { if (whole && !loading) void loadRest(); }, [whole, loading, loadRest, works.length]);
  const reset = () => { setQuery(''); setFilter('all'); };
  const list = useRef<HTMLDivElement>(null);
  useRowMotion(list, results.map(({a}) => a.id).join());
  return (
    <section className="collection-admin" aria-busy={loading}>
      <header className="section-heading">
        <div>
          <p className="eyebrow">{t('A LITTLE CARE FOR YOUR ART', 'قليل من العناية بفنكِ')}</p>
          <h1>{t('Your collection.', 'أعمالكِ.')}</h1>
          <p>{t('A living wall for everything you make.', 'جدار حي لكل ما تبدعينه.')}</p>
        </div>
        <button className="button dark" disabled={loading} onClick={() => setEditor('new')}>
          <Plus size={17} />
          {t('Add a work', 'أضيفي عملاً')}
        </button>
      </header>
      <label className="collection-search">
        <Search size={18} aria-hidden="true"/>
        <input type="search" value={query} onChange={e => setQuery(e.target.value)}
          aria-label={t('Search your collection', 'البحث في أعمالكِ')}
          placeholder={t('Search by title or medium', 'ابحثي بالعنوان أو الخامة')}/>
      </label>
      <p className="collection-results" role="status">
        {loading ? t('Loading your collection…', 'جارٍ تحميل أعمالكِ…') : pagingAll ? t(`Searching all ${total} works…`, `جارٍ البحث في كل الأعمال (${total})…`) : t(`${results.length} matching · ${works.length} of ${total} works loaded`,
          `${results.length} نتيجة · تم تحميل ${works.length} من ${total} عملاً`)}
      </p>
      <div className="admin-list-heading">
        <nav aria-label={t('Filter artworks', 'تصفية الأعمال')}>
          {[
            ['all', 'All works', 'كل الأعمال'],
            ['PUBLISHED', 'On display', 'معروضة'],
            ['DRAFT', 'Drafts', 'مسودات'],
          ].map(([value, en, ar]) => (
            <button
              key={value}
              className={filter === value ? 'active' : ''}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {t(en, ar)}
              <span>
                {filterCount(value, works, total, counts)}
              </span>
            </button>
          ))}
        </nav>
        <span>{t('Order sets the gallery wall', 'الترتيب يحدد مواضع اللوحات')}</span>
      </div>
      {/* Rows that a filter or search hides fade out instead of vanishing; the rest still glide (useRowMotion). */}
      <div className="artwork-list" ref={list}>
        <AnimatePresence initial={false} mode="popLayout">
          {results.map(({a, i}) => (
            <CollectionRow key={a.id} a={a} i={i} count={works.length} busy={busy} actions={actions} />
          ))}
        </AnimatePresence>
      </div>
      {!loading && !!works.length && !results.length && <div className="empty-state">
        <h2>{t('No matching works.', 'لا توجد أعمال مطابقة.')}</h2>
        <button className="button outline" onClick={reset}>{t('Clear search and filters', 'مسح البحث والتصفية')}</button>
      </div>}
      {!loading && !works.length && (
        <div className="empty-state">
          <h2>{t('Your first work belongs here.', 'مكان عملكِ الأول هنا.')}</h2>
          <button className="button outline" onClick={() => setEditor('new')}>
            {t('Add your first painting', 'أضيفي لوحتكِ الأولى')}
          </button>
        </div>
      )}
      {total > works.length && (
        <button
          className="button outline"
          disabled={loadingMore || !!busy}
          onClick={async () => {
            setLoadingMore(true);
            try { await loadMore(); } finally { setLoadingMore(false); }
          }}
        >
          {loadingMore ? t('Loading…', 'جارٍ التحميل…') : t('Load more', 'تحميل المزيد')}
        </button>
      )}
      <p className="admin-collection-note">
        <LockKeyhole size={13} />
        {t(
          'Drafts and previews are visible only in your artist space.',
          'المسودات والمعاينات مرئية فقط في مساحة الفنانة.',
        )}
      </p>
    </section>
  );
}
