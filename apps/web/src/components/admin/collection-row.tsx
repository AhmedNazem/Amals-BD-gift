'use client';
import { ArrowUpRight, ArrowUp, ArrowDown, Pencil, Eye, Trash2, ImagePlus } from 'lucide-react';
import type { AdminArtwork } from '@amal/shared';
import { useLanguage, money } from '@/lib/i18n';

export type CollectionRowActions = {
  setEditor: (artwork: AdminArtwork | 'new') => void;
  setDeleting: (artwork: AdminArtwork) => void;
  reorder: (artwork: AdminArtwork, direction: number) => void;
  publication: (artwork: AdminArtwork) => void;
  unpublish: (artwork: AdminArtwork) => void;
};

export function CollectionRow({a, i, count, busy, actions}: {
  a: AdminArtwork;
  i: number;
  count: number;
  busy: string;
  actions: CollectionRowActions;
}) {
  const { lang, t } = useLanguage();
  const {setEditor, setDeleting, reorder, publication, unpublish} = actions;
  return (
    <article className="admin-artwork-row" key={a.id} aria-busy={busy === a.id}>
      <span className="row-number">{(i + 1).toString().padStart(2, '0')}</span>
      <button
        className="admin-thumbnail"
        disabled={!!busy}
        onClick={() => setEditor(a)}
        aria-label={t(`Edit ${a.title}`, `تعديل ${a.titleAr || a.title}`)}
      >
        {a.image ? (
          <>
            <img src={a.image.thumbnail} alt={lang === 'ar' && a.altAr ? a.altAr : a.alt} loading="lazy" decoding="async"/>
          </>
        ) : (
          <ImagePlus size={24} aria-hidden="true" />
        )}
      </button>
      <div className="admin-artwork-info">
        <h2>
          <button disabled={!!busy} onClick={() => setEditor(a)}>
            {lang === 'ar' && a.titleAr ? a.titleAr : a.title}
          </button>
        </h2>
        <p>{lang === 'ar' && a.mediumAr ? a.mediumAr : a.medium}</p>
        <span className={`publication-status ${a.status.toLowerCase()}`}>
          <i />
          {a.status === 'PUBLISHED'
            ? t('On display', 'معروضة')
            : t('Private draft', 'مسودة خاصة')}
          {a.status === 'PUBLISHED' && a.hasUnpublishedChanges && (
            <em>{t('· unpublished edits', '· تعديلات غير منشورة')}</em>
          )}
        </span>
      </div>
      <span className="admin-price">
        <bdi>{money(a.price, a.currency, lang)}</bdi>
      </span>
      <div className="row-order">
        <span>{t('Position', 'الترتيب')} {i + 1}</span>
        <button
          disabled={i === 0 || !!busy}
          onClick={() => reorder(a, -1)}
          aria-label={t(`Move ${a.title} earlier`, `تقديم ${a.titleAr || a.title}`)}
        >
          <ArrowUp size={13} />
        </button>
        <button
          disabled={i === count - 1 || !!busy}
          onClick={() => reorder(a, 1)}
          aria-label={t(`Move ${a.title} later`, `تأخير ${a.titleAr || a.title}`)}
        >
          <ArrowDown size={13} />
        </button>
      </div>
      <div className="row-actions">
        <button
          className="icon-action edit-action"
          onClick={() => setEditor(a)}
          disabled={!!busy}
          aria-label={t('Edit work', 'تعديل العمل')}
        >
          <Pencil size={15} />
          {t('Edit', 'تعديل')}
        </button>
        <button className="publication-button" disabled={!!busy} onClick={() => publication(a)}>
          {busy === a.id
            ? t('A moment…', 'لحظة…')
            : a.status === 'PUBLISHED' && !a.hasUnpublishedChanges
              ? t('Unpublish', 'إلغاء النشر')
              : a.status === 'PUBLISHED'
                ? t('Publish edits', 'نشر التعديلات')
                : t('Publish', 'نشر')}
          <ArrowUpRight size={12} />
        </button>
        {a.status === 'PUBLISHED' && a.hasUnpublishedChanges && (
          <button
            className="icon-action"
            disabled={!!busy}
            onClick={() => unpublish(a)}
            aria-label={t('Unpublish work', 'إلغاء نشر العمل')}
          >
            <Eye size={14} />
          </button>
        )}
        <button
          className="icon-action delete-action"
          disabled={!!busy}
          onClick={() => setDeleting(a)}
          aria-label={t('Delete work', 'حذف العمل')}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </article>
  );
}
