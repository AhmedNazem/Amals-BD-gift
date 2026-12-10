'use client';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/lib/i18n';

/** The top bar greets her for the hour she is working in. */
export function StudioGreeting() {
  const { t } = useLanguage();
  const [hour, setHour] = useState(() => new Date().getHours());
  useEffect(() => {
    const timer = setInterval(() => setHour(new Date().getHours()), 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);
  if (hour >= 5 && hour < 12) return <span>{t('Good morning, Amal. A fresh page is waiting.', 'صباح الخير يا أمل. صفحة جديدة بانتظاركِ.')}</span>;
  if (hour >= 12 && hour < 17) return <span>{t('Good afternoon, Amal. Make something lovely.', 'طاب نهاركِ يا أمل. أبدعي شيئاً جميلاً.')}</span>;
  if (hour >= 17 && hour < 22) return <span>{t('Good evening, Amal. A quiet hour to paint.', 'مساء الخير يا أمل. ساعة هادئة للرسم.')}</span>;
  return <span>{t('Still up, Amal? Be gentle with yourself tonight.', 'ما زلتِ مستيقظة يا أمل؟ ترفّقي بنفسكِ الليلة.')}</span>;
}
