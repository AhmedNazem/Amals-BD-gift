'use client';
import type { GallerySettings } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';

export function CatalogHeading({settings}: {settings: GallerySettings}) {
  const {lang, t} = useLanguage();
  return (
      <section className="catalog-heading">
        <div>
          <p className="catalog-exhibition-name">{lang === 'ar' ? settings.titleAr : settings.title}</p>
          <h1>
            {t('Things that', 'أشياء')}
            <br />
            <em>{t('stay with you.', 'تبقى معكِ.')}</em>
          </h1>
        </div>
        <p className="catalog-statement" data-entrance="statement">{lang === 'ar' ? settings.statementAr : settings.statement}</p>
      </section>
  );
}
