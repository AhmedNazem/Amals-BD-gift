'use client';
import Link from 'next/link';
import { RotateCw } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { sectionPath } from '../dashboard-sections';

/** When one page breaks, only that page says so: the menu and the rest of the studio keep working. */
export function PageError({ retry }: { retry: () => void }) {
  const { t, href } = useLanguage();
  return <div className="dashboard-view page-error" role="alert">
    <header className="section-heading">
      <div>
        <p className="eyebrow">{t('A SMALL SLIP', 'تعثّر صغير')}</p>
        <h1>{t('This page could not open.', 'تعذّر فتح هذه الصفحة.')}</h1>
        <p>{t('The rest of your studio is fine. Try this page again, or return to your collection.',
          'بقية مرسمكِ بخير. حاولي فتح هذه الصفحة مجدداً، أو عودي إلى أعمالكِ.')}</p>
      </div>
    </header>
    <div className="page-error-actions">
      <button className="button dark" onClick={retry}><RotateCw size={15} />{t('Try again', 'حاولي مجدداً')}</button>
      <Link className="text-link" href={href(sectionPath('collection'))}>{t('Your collection', 'أعمالكِ')}</Link>
    </div>
  </div>;
}

/** An address can name a painting that has since been removed. */
export function PaintingMissing({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  return <div className="page-error" role="alert">
    <header className="section-heading">
      <div>
        <p className="eyebrow">{t('NOT IN YOUR COLLECTION', 'ليست في أعمالكِ')}</p>
        <h1>{t('This painting could not be found.', 'تعذّر العثور على هذه اللوحة.')}</h1>
        <p>{t('It may have been removed. Your other paintings are all in your collection.',
          'ربما حُذفت. بقية لوحاتكِ كلها في أعمالكِ.')}</p>
      </div>
    </header>
    <div className="page-error-actions">
      <button className="button dark" onClick={onClose}>{t('Back to your collection', 'العودة إلى أعمالكِ')}</button>
    </div>
  </div>;
}

/** While a page's code is still on its way, a quiet line holds its place under the menu. */
export function PageLoading() {
  const { t } = useLanguage();
  return <p className="page-loading" role="status">{t('Opening…', 'جارٍ الفتح…')}</p>;
}
