'use client';
import { useEffect, useState } from 'react';
import { Mail, RotateCw } from 'lucide-react';
import { request } from './api';
import { money, useLanguage } from '@/lib/i18n';
import { enquiryDate } from '@/lib/enquiry-date';

type Entry = { id: string; email: string; title: string; dimensions: string; price: string; currency: string; message: string; readAt: string | null; createdAt: string };

/** Letters from visitors about her paintings, newest first, a hundred to a page. */
export function Inbox() {
  const { t, lang } = useLanguage();
  const [offset, setOffset] = useState(0);
  const [items, setItems] = useState<Entry[] | null>(null);
  const [error, setError] = useState('');
  const [nonce, reload] = useState(0);
  useEffect(() => {
    let live = true;
    request<{ enquiries: Entry[] }>('enquiries?offset=' + offset)
      .then((v) => { if (live) { setItems(v.enquiries); setError(''); } })
      .catch((e) => { if (live) setError(e.message); });
    return () => { live = false; };
  }, [nonce, offset]);
  const toggleRead = async (v: Entry) => {
    try {
      await request('enquiries/' + v.id, 'PATCH', { read: !v.readAt });
      reload((n) => n + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('Please retry.', 'حاولي مرة أخرى.'));
    }
  };
  return (
    <section className="artist-inbox">
      <header className="section-heading">
        <div>
          <p className="eyebrow">{t('LETTERS FROM VISITORS', 'رسائل من الزوار')}</p>
          <h1>{t('Enquiries.', 'الاستفسارات.')}</h1>
          <p>{t('People who would like one of your paintings.', 'أشخاص يرغبون في إحدى لوحاتكِ.')}</p>
        </div>
        <button className="text-link" onClick={() => reload((n) => n + 1)}>
          <RotateCw size={14} />
          {t('Refresh', 'تحديث')}
        </button>
      </header>
      {error && <p role="alert" className="admin-message error">{error}</p>}
      {items === null ? (
        !error && <p className="inbox-loading" role="status">{t('Loading enquiries…', 'جارٍ تحميل الاستفسارات…')}</p>
      ) : !items.length ? (
        <div className="empty-state">
          <h2>{t('No enquiries yet.', 'لا توجد استفسارات بعد.')}</h2>
          <p>{t('When a visitor asks about a painting, it arrives here.', 'حين يسأل زائر عن لوحة، يصل سؤاله إلى هنا.')}</p>
        </div>
      ) : (
        <div className="enquiry-list">
          {items.map((v) => (
            <article key={v.id} className={'enquiry-card' + (v.readAt ? '' : ' unread')}>
              <small>
                {v.readAt ? t('Read', 'مقروءة') : t('Unread', 'غير مقروءة')} · {enquiryDate(v.createdAt, lang)}
              </small>
              <h2><bdi>{v.title}</bdi></h2>
              <p className="enquiry-work"><bdi>{v.dimensions}</bdi> · <bdi>{money(v.price, v.currency, lang)}</bdi></p>
              <blockquote><bdi>{v.message}</bdi></blockquote>
              <p className="enquiry-from">{t('From', 'من')} <bdi>{v.email}</bdi></p>
              <footer>
                <a className="button dark" href={'mailto:' + encodeURIComponent(v.email) + '?subject=' + encodeURIComponent('Your enquiry about ' + v.title)}>
                  <Mail size={15} />
                  {t('Reply by email', 'الرد بالبريد')}
                </a>
                <button className="text-link" onClick={() => toggleRead(v)}>
                  {v.readAt ? t('Mark as unread', 'تعليمها كغير مقروءة') : t('Mark as read', 'تعليمها كمقروءة')}
                </button>
              </footer>
            </article>
          ))}
        </div>
      )}
      <nav aria-label={t('Inbox pages', 'صفحات البريد')}>
        {offset > 0 && <button className="button outline" onClick={() => setOffset((v) => Math.max(0, v - 100))}>{t('Newer enquiries', 'استفسارات أحدث')}</button>}
        {items?.length === 100 && <button className="button outline" onClick={() => setOffset((v) => v + 100)}>{t('Older enquiries', 'استفسارات أقدم')}</button>}
      </nav>
    </section>
  );
}
