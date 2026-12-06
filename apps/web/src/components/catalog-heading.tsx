'use client';
import type { ReactNode } from 'react';
import type { GallerySettings } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
import { pick } from '@/lib/locale';

export function CatalogHeading({settings, children}: {settings: GallerySettings; children?: ReactNode}) {
  const { lang } = useLanguage();
  const { t } = useTranslation('visitor');
  return (
      <section className="catalog-heading">
        <div>
          <p className="catalog-exhibition-name">{pick(lang, settings.title, settings.titleAr)}</p>
          <h1>
            {t('catalog.headingLead')}
            <br />
            <em>{t('catalog.headingEmphasis')}</em>
          </h1>
        </div>
        <p className="catalog-statement" data-entrance="statement">{pick(lang, settings.statement, settings.statementAr)}</p>
        {children}
      </section>
  );
}
