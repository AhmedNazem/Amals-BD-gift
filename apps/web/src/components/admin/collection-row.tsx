'use client';
import { ArrowUpRight, ArrowUp, ArrowDown, Pencil, Eye, Trash2, ImagePlus } from 'lucide-react';
import type { Ref } from 'react';
import * as m from 'motion/react-m';
import type { AdminArtwork } from '@amal/shared';
import { rowLeave } from '@/lib/motion';
import { useLanguage, money } from '@/lib/i18n';

export type CollectionRowActions = {
  setEditor: (artwork: AdminArtwork | 'new') => void;
  setDeleting: (artwork: AdminArtwork) => void;
  reorder: (artwork: AdminArtwork, direction: number) => void;
  publication: (artwork: AdminArtwork) => void;
  unpublish: (artwork: AdminArtwork) => void;
  /** What the busy row is doing, so its button can say so. */
  working?: string;
  /** The painting fading out after it was removed. */
  leaving?: string;
  /** The painting travelling to and from the editor. */
  morphing?: string;
};

export function CollectionRow({a, i, count, busy, actions, ref}: {
  a: AdminArtwork;
  i: number;
  count: number;
  busy: string;
  actions: CollectionRowActions;
  /** The list lifts a row out of the flow as it leaves, so the rows below can close up while it fades. */
  ref?: Ref<HTMLElement>;
}) {
  const { lang, t } = useLanguage();
  const {setEditor, setDeleting, reorder, publication, unpublish, working} = actions;
  const mine = busy === a.id;
  const publishing = mine && (working === 'publish' || working === 'unpublish');
  return (
    <m.article ref={ref} exit={rowLeave} className={'admin-artwork-row' + (actions.leaving === a.id ? ' leaving' : '')} data-row={a.id}
      data-morph={actions.morphing === a.id || undefined} aria-busy={mine} inert={!!busy && !mine}>
      <span className="row-number">{(i + 1).toString().padStart(2, '0')}</span>
      <button
        className="admin-thumbnail"
        disabled={mine}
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
          <button disabled={mine} onClick={() => setEditor(a)}>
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
          disabled={i === 0 || mine}
          onClick={() => reorder(a, -1)}
          aria-label={t(`Move ${a.title} earlier`, `تقديم ${a.titleAr || a.title}`)}
        >
          <ArrowUp size={13} />
        </button>
        <button
          disabled={i === count - 1 || mine}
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
          disabled={mine}
          aria-label={t('Edit work', 'تعديل العمل')}
        >
          <Pencil size={15} />
          {t('Edit', 'تعديل')}
        </button>
        <button className="publication-button" disabled={mine} aria-busy={publishing} onClick={() => publication(a)}>
          {publishing && <i className="working-ring" aria-hidden="true" />}
          {publishing
            ? working === 'publish' ? t('Publishing…', 'جارٍ النشر…') : t('Making it private…', 'جارٍ إخفاؤها…')
            : a.status === 'PUBLISHED' && !a.hasUnpublishedChanges
              ? t('Unpublish', 'إلغاء النشر')
              : a.status === 'PUBLISHED'
                ? t('Publish edits', 'نشر التعديلات')
                : t('Publish', 'نشر')}
          {!publishing && <ArrowUpRight size={12} />}
        </button>
        {a.status === 'PUBLISHED' && a.hasUnpublishedChanges && (
          <button
            className="icon-action"
            disabled={mine}
            onClick={() => unpublish(a)}
            aria-label={t('Unpublish work', 'إلغاء نشر العمل')}
          >
            <Eye size={14} />
          </button>
        )}
        <button
          className="icon-action delete-action"
          disabled={mine}
          onClick={() => setDeleting(a)}
          aria-label={t('Delete work', 'حذف العمل')}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </m.article>
  );
}
