'use client';
import { Plus, LockKeyhole } from 'lucide-react';
import { Flower } from '../brand';
import { CollectionRow, type CollectionRowActions } from './collection-row';
import type { AdminArtwork } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';

export function DashboardCollection({works, total, busy, actions, loadMore, filter, setFilter}: {
  works: AdminArtwork[];
  total: number;
  busy: string;
  actions: CollectionRowActions;
  loadMore: () => void;
  filter: string;
  setFilter: (value: string) => void;
}) {
  const {t} = useLanguage();
  const {setEditor} = actions;
  return (
    <section className="collection-admin">
      <header className="section-heading">
        <div>
          <p className="eyebrow">{t('A LITTLE CARE FOR YOUR ART', 'قليل من العناية بفنكِ')}</p>
          <h1>{t('Your collection.', 'أعمالكِ.')}</h1>
          <p>{t('A living wall for everything you make.', 'جدار حي لكل ما تبدعينه.')}</p>
        </div>
        <button className="button dark" onClick={() => setEditor('new')}>
          <Plus size={17} />
          {t('Add a work', 'أضيفي عملاً')}
        </button>
      </header>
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
              onClick={() => setFilter(value)}
            >
              {t(en, ar)}
              <span>
                {value === 'all' ? works.length : works.filter((w) => w.status === value).length}
              </span>
            </button>
          ))}
        </nav>
        <span>{t('Order sets the gallery wall', 'الترتيب يحدد مواضع اللوحات')}</span>
      </div>
      <div className="artwork-list">
        {works
          .filter((a) => filter === 'all' || a.status === filter)
          .map((a, i) => (
            <CollectionRow key={a.id} a={a} i={i} count={works.length} busy={busy} actions={actions} />
          ))}
      </div>
      {!works.length && (
        <div className="empty-state">
          <Flower />
          <h2>{t('Your first work belongs here.', 'مكان عملكِ الأول هنا.')}</h2>
          <button className="button outline" onClick={() => setEditor('new')}>
            {t('Add your first painting', 'أضيفي لوحتكِ الأولى')}
          </button>
        </div>
      )}
      {total > works.length && (
        <button
          className="button outline"
          onClick={loadMore}
        >
          {t('Load more', 'تحميل المزيد')}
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
