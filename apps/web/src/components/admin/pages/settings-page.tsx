'use client';
import { useLanguage } from '@/lib/i18n';
import { useAdmin } from '../admin-context';
import { GallerySettingsForm } from '../gallery-settings-form';

/** The gallery's name, words and details. */
export function SettingsPage() {
  const { t } = useLanguage();
  const {settings, load, setNotice} = useAdmin();
  return <div className="dashboard-view">
    {settings && <GallerySettingsForm key={settings.revision} settings={settings} onSaved={async () => {
      setNotice(t('Gallery details saved.', 'تم حفظ تفاصيل المعرض.'));
      await load();
    }} />}
  </div>;
}
