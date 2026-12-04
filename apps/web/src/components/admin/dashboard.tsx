'use client';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  Plus,
  ArrowUpRight,
  ArrowUp,
  ArrowDown,
  Pencil,
  Eye,
  Trash2,
  LogOut,
  LayoutGrid,
  SlidersHorizontal,
  Mail,
  LockKeyhole,
  Check,
  X,
  Flower2,
} from 'lucide-react';
import type { AdminArtwork, GallerySettings } from '@amal/shared';
import { Wordmark, Flower } from '../brand';
import { useLanguage, money } from '@/lib/i18n';
import { authClient } from '@/lib/auth-client';
import { request } from './api';
import { ArtistLogin } from './login';
import { ArtworkEditor } from './artwork-editor';
import { useModalFocus } from '@/lib/use-modal-focus';
type Owner = { name: string; email: string; twoFactorEnabled: boolean; role: string };
import {Inbox} from './inbox';
import dynamic from 'next/dynamic';
const RoomStudio=dynamic(()=>import('./room-studio'));
type Tab = 'studio' | 'inbox' | 'collection' | 'settings' | 'letter';
export function ArtistDashboard() {
  const { lang, t } = useLanguage();
  const [owner, setOwner] = useState<Owner | null>(null);
  const [checking, setChecking] = useState(true);
  const [works, setWorks] = useState<AdminArtwork[]>([]);
  const [total, setTotal] = useState(0);
  const [settings, setSettings] = useState<GallerySettings | null>(null);
  const [tab, setTab] = useState<Tab>('collection');
  const [editor, setEditor] = useState<AdminArtwork | 'new' | null>(null);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState('');
  const [deleting, setDeleting] = useState<AdminArtwork | null>(null);
  useModalFocus(!!deleting, '.confirmation', () => setDeleting(null));
  const load = useCallback(async () => {
    setChecking(true);
    setError('');
    try {
      const session = await request<Owner>('session');
      setOwner(session);
      if (session.twoFactorEnabled) {
        const [list, config] = await Promise.all([
          request<{ items: AdminArtwork[]; total: number }>('artworks'),
          request<GallerySettings>('settings'),
        ]);
        setWorks(list.items);
        setTotal(list.total);
        setSettings(config);
      }
    } catch (err) {
      if (owner) setError(err instanceof Error ? err.message : 'Please sign in again.');
      else setOwner(null);
    } finally {
      setChecking(false);
    }
  }, [owner]);
  useEffect(() => {
    let active = true;
    async function initial() {
      try {
        const session = await request<Owner>('session');
        if (!active) return;
        setOwner(session);
        if (session.twoFactorEnabled) {
          const [list, config] = await Promise.all([
            request<{ items: AdminArtwork[]; total: number }>('artworks'),
            request<GallerySettings>('settings'),
          ]);
          if (active) {
            setWorks(list.items);
            setTotal(list.total);
            setSettings(config);
          }
        }
      } catch {
        if (active) setOwner(null);
      } finally {
        if (active) setChecking(false);
      }
    }
    initial();
    return () => {
      active = false;
    };
  }, []);
  const signOut = async () => {
    await authClient.signOut();
    setOwner(null);
    setSettings(null);
    setWorks([]);
    setTab('collection');
  };
  const publication = async (a: AdminArtwork) => {
    setBusy(a.id);
    setError('');
    try {
      await request(`artworks/${a.id}/publication`, 'POST', {
        revision: a.revision,
        publish: a.status !== 'PUBLISHED' || a.hasUnpublishedChanges,
      });
      setNotice(t('Your collection is up to date.', 'أعمالكِ محدّثة الآن.'));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    }
    setBusy('');
  };
  const unpublish = async (a: AdminArtwork) => {
    setBusy(a.id);
    try {
      await request(`artworks/${a.id}/publication`, 'POST', { revision: a.revision, publish: false });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    }
    setBusy('');
  };
  const reorder = async (a: AdminArtwork, direction: number) => {
    const index = works.findIndex((w) => w.id === a.id);
    const neighbor = works[index + direction];
    if (!neighbor) return;
    setBusy(a.id);
    setError('');
    try {
      await request('reorder', 'POST', [
        { id: a.id, revision: a.revision, order: neighbor.order },
        { id: neighbor.id, revision: neighbor.revision, order: a.order },
      ]);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please reload.');
    }
    setBusy('');
  };
  const remove = async () => {
    if (!deleting) return;
    setBusy(deleting.id);
    try {
      await request(`artworks/${deleting.id}`, 'DELETE', { revision: deleting.revision });
      setDeleting(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    }
    setBusy('');
  };
  const heading = (
    <header className="site-header admin-mobile-header">
      <Wordmark />
      <div className="header-actions">
        <Link className="text-link" href="/">
          {t('View gallery', 'المعرض')}
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </header>
  );
  if (checking && !owner)
    return (
      <main className="admin-auth-page">
        {heading}
        <div className="admin-loading" role="status">
          <Flower />
          {t('Opening the artist’s space…', 'جارٍ فتح مساحة الفنانة…')}
        </div>
      </main>
    );
  if (!owner)
    return (
      <main className="admin-auth-page">
        {heading}
        <div className="auth-composition">
          <div className="auth-art">
            <Flower />
            <span className="eyebrow">
              {t('A SMALL SPACE. ENDLESS POSSIBILITIES.', 'مساحة صغيرة. احتمالات لا تنتهي.')}
            </span>
            <p>
              {t('For everything', 'لكل ما')}
              <br />
              <em>{t('you’ll create.', 'ستبدعينه.')}</em>
            </p>
          </div>
          <ArtistLogin onSuccess={load} />
        </div>
        <footer className="auth-footer">
          <span>{t('An invitation-only space for the artist.', 'مساحة خاصة بالفنانة المدعوة.')}</span>
          <Link href="/catalog">
            {t('Explore the collection', 'اكتشفي الأعمال')}
            <ArrowUpRight size={13} />
          </Link>
        </footer>
      </main>
    );
  if (!owner.twoFactorEnabled)
    return (
      <main className="admin-auth-page">
        {heading}
        <div className="auth-composition">
          <div className="auth-art">
            <Flower />
            <p>
              {t('Yours to', 'مساحة')}
              <br />
              <em>{t('make & keep.', 'لكِ وحدكِ.')}</em>
            </p>
          </div>
          <ArtistLogin enroll onSuccess={load} />
        </div>
        <button className="auth-signout text-link" onClick={signOut}>
          <LogOut size={15} />
          {t('Sign out', 'تسجيل الخروج')}
        </button>
      </main>
    );
  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <Wordmark />
        <span className="eyebrow">{t('THE ARTIST’S SPACE', 'مساحة الفنانة')}</span>
        <nav>
          {(
            [
              ['collection', LayoutGrid, 'Your collection', 'أعمالكِ'],
              ['inbox',Mail,'Enquiries','Enquiries'],
              ['studio', LayoutGrid, 'Room Studio', 'تصميم المرسم'],
              ['settings', SlidersHorizontal, 'Gallery details', 'تفاصيل المعرض'],
              ['letter', Mail, 'A note for you', 'رسالة لكِ'],
            ] as const
          )
            .filter(([value]) => value !== 'letter' || owner.role === 'artist')
            .map(([value, Icon, en, ar]) => (
              <button
                key={value}
                className={tab === value && !editor ? 'active' : ''}
                onClick={() => {
                  setEditor(null);
                  setTab(value);
                  setNotice('');
                  setError('');
                }}
              >
                <Icon size={17} />
                {t(en, ar)}
                {value === 'letter' && <LockKeyhole size={11} />}
              </button>
            ))}
        </nav>
        <div className="sidebar-bottom">
          <Link href="/" className="text-link">
            {t('Visit your gallery', 'زوري معرضكِ')}
            <ArrowUpRight size={15} />
          </Link>
          <span className="signed-in-email">{owner.email}</span>
          <button className="text-link" onClick={signOut}>
            <LogOut size={14} />
            {t('Sign out', 'تسجيل الخروج')}
          </button>
        </div>
      </aside>
      <section className="admin-main">
        <header className="admin-topbar">
          <span>{t('Hello, Amal. Make something lovely.', 'مرحباً أمل. أبدعي شيئاً جميلاً.')}</span>
          <span>
            <ShieldIcon />
            {t('Your private studio', 'مرسمكِ الخاص')}
          </span>
        </header>
        {error && (
          <div className="admin-message error" role="alert">
            <span>{error}</span>
            <button onClick={load}>{t('Reload', 'إعادة تحميل')}</button>
            <button onClick={signOut}>{t('Sign in again', 'الدخول مجدداً')}</button>
          </div>
        )}
        {notice && (
          <div className="admin-message" role="status">
            <Check size={15} />
            {notice}
            <button onClick={() => setNotice('')} aria-label={t('Dismiss', 'إخفاء')}>
              <X size={15} />
            </button>
          </div>
        )}
        {editor && settings ? (
          <ArtworkEditor
            key={editor === 'new' ? 'new' : editor.id}
            art={editor === 'new' ? undefined : editor}
            settings={settings}
            onClose={() => setEditor(null)}
            onSaved={async () => {
              setEditor(null);
              setNotice(
                t(
                  'Draft saved. Preview it, then publish when you’re ready.',
                  'تم حفظ المسودة. عاينيها ثم انشريها عندما تكونين جاهزة.',
                ),
              );
              await load();
            }}
          />
        ) : tab === 'collection' ? (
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
                  <article className="admin-artwork-row" key={a.id}>
                    <span className="row-number">{(i + 1).toString().padStart(2, '0')}</span>
                    <button
                      className="admin-thumbnail"
                      onClick={() => setEditor(a)}
                      aria-label={t(`Edit ${a.title}`, `تعديل ${a.titleAr || a.title}`)}
                    >
                      {a.image ? (
                        <>
                          <img src={a.image.thumbnail} alt={a.alt} />
                        </>
                      ) : (
                        <Flower2 size={24} />
                      )}
                    </button>
                    <div className="admin-artwork-info">
                      <h2>
                        <button onClick={() => setEditor(a)}>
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
                      <button
                        disabled={i === 0 || !!busy}
                        onClick={() => reorder(a, -1)}
                        aria-label={t(`Move ${a.title} earlier`, `تقديم ${a.titleAr || a.title}`)}
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        disabled={i === works.length - 1 || !!busy}
                        onClick={() => reorder(a, 1)}
                        aria-label={t(`Move ${a.title} later`, `تأخير ${a.titleAr || a.title}`)}
                      >
                        <ArrowDown size={13} />
                      </button>
                    </div>
                    <div className="row-actions">
                      <button
                        className="icon-action"
                        onClick={() => setEditor(a)}
                        aria-label={t('Edit work', 'تعديل العمل')}
                      >
                        <Pencil size={15} />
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
                          onClick={() => unpublish(a)}
                          aria-label={t('Unpublish work', 'إلغاء نشر العمل')}
                        >
                          <Eye size={14} />
                        </button>
                      )}
                      <button
                        className="icon-action delete-action"
                        onClick={() => setDeleting(a)}
                        aria-label={t('Delete work', 'حذف العمل')}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </article>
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
                onClick={async () => {
                  const more = await request<{ items: AdminArtwork[] }>('artworks?offset=' + works.length);
                  setWorks([...works, ...more.items]);
                }}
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
        ) : tab === 'studio' && settings ? <RoomStudio settings={settings} works={works}/> : tab === 'inbox' ? <Inbox/> : tab === 'settings' && settings ? (
          <GallerySettingsForm
            key={settings.revision}
            settings={settings}
            onSaved={async () => {
              setNotice(t('Gallery details saved.', 'تم حفظ تفاصيل المعرض.'));
              await load();
            }}
          />
        ) : tab === 'letter' ? (
          <PrivateLetter onSaved={load} />
        ) : null}
      </section>
      {deleting && (
        <div className="confirmation-backdrop">
          <section
            className="confirmation"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >
            <p className="eyebrow">{t('A PERMANENT CHANGE', 'تغيير دائم')}</p>
            <h2 id="delete-title">{t('Remove this work?', 'حذف هذا العمل؟')}</h2>
            <p>
              {t(
                `“${deleting.title}” will leave your collection and the gallery. Its old public image link will stop working.`,
                `ستُحذف «${deleting.titleAr || deleting.title}» من أعمالكِ والمعرض ويتوقف رابط صورتها العام.`,
              )}
            </p>
            <div>
              <button className="button outline" onClick={() => setDeleting(null)}>
                {t('Keep it', 'احتفظي به')}
              </button>
              <button className="button dark" disabled={!!busy} onClick={remove}>
                {t('Delete work', 'احذفي العمل')}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
function ShieldIcon() {
  return <LockKeyhole size={11} />;
}
function GallerySettingsForm({ settings, onSaved }: { settings: GallerySettings; onSaved: () => void }) {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    ...settings,
    email: settings.email || '',
    whatsapp: settings.whatsapp || '',
    instagram: settings.instagram || '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await request('settings', 'PATCH', form);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    }
    setBusy(false);
  };
  return (
    <section className="settings-admin">
      <header className="section-heading">
        <div>
          <p className="eyebrow">{t('THE LITTLE DETAILS', 'التفاصيل الصغيرة')}</p>
          <h1>{t('Make it yours.', 'اجعليه لكِ.')}</h1>
          <p>{t('Your words, your gallery, your way to connect.', 'كلماتكِ ومعرضكِ وطريقتكِ للتواصل.')}</p>
        </div>
      </header>
      <form onSubmit={submit} className="settings-form">
        <div className="settings-section">
          <span>01</span>
          <div>
            <h2>{t('The gallery', 'المعرض')}</h2>
            <div className="field-pair">
              <label>
                {t('Exhibition title', 'اسم المعرض · إنجليزي')}
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </label>
            </div>
            <label>
              {t('Artist statement', 'نبذة الفنانة · إنجليزي')}
              <textarea
                aria-label={t('Artist statement', 'نبذة الفنانة · إنجليزي')}
                value={form.statement}
                onChange={(e) => setForm({ ...form, statement: e.target.value })}
              />
            </label>
          </div>
        </div>
        <div className="settings-section">
          <span>02</span>
          <div>
            <h2>{t('An open conversation', 'باب للتواصل')}</h2>
            <p>
              {t(
                'Leave a channel empty to keep it hidden. Visitors send their own enquiries.',
                'اتركي أي وسيلة فارغة لإخفائها. يرسل الزوار استفساراتهم بأنفسهم.',
              )}
            </p>
            <label>
              {t('Email', 'البريد الإلكتروني')}
              <input
                type="email"
                placeholder="Your preferred enquiry email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label>
              {t('WhatsApp · international number', 'واتساب · الرقم الدولي')}
              <input
                type="tel"
                placeholder="+964 …"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              />
            </label>
            <label>
              Instagram
              <input
                type="url"
                placeholder="https://instagram.com/…"
                value={form.instagram}
                onChange={(e) => setForm({ ...form, instagram: e.target.value })}
              />
            </label>
          </div>
        </div>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <button className="button dark" disabled={busy} type="submit">
          {busy ? t('Saving…', 'جارٍ الحفظ…') : t('Save gallery details', 'احفظي التفاصيل')}
          <ArrowUpRight size={16} />
        </button>
      </form>
    </section>
  );
}
function PrivateLetter({ onSaved }: { onSaved: () => void }) {
  const { t, lang } = useLanguage();
  const [letter, setLetter] = useState<{
    letter: string;
    letterAr: string;
    signature: string;
    revision: number;
  } | null>(null);
  const [edit, setEdit] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    request<{ letter: string; letterAr: string; signature: string; revision: number }>('letter')
      .then(setLetter)
      .catch((err) => setError(err.message));
  }, []);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const updated = await request<NonNullable<typeof letter>>('letter', 'PATCH', letter);
      setLetter(updated);
      onSaved();
      setEdit(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please reload.');
    }
    setBusy(false);
  };
  return (
    <section className="letter-admin">
      <div className="letter-private-label">
        <LockKeyhole size={12} />
        {t('JUST FOR THE VERIFIED ARTIST', 'للفنانة المُتحقّق منها فقط')}
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {letter ? (
        <>
          <div className="letter-paper">
            <Flower />
            <span className="eyebrow">{t('NOVEMBER 30, 2026', '٣٠ نوفمبر ٢٠٢٦')}</span>
            <h1>
              {t('A little note,', 'رسالة صغيرة،')}
              <br />
              <em>{t('just for you.', 'لكِ وحدكِ.')}</em>
            </h1>
            {edit ? (
              <form onSubmit={save}>
                <label>
                  {t('Letter', 'الرسالة · إنجليزي')}
                  <textarea
                    aria-label={t('Letter', 'الرسالة · إنجليزي')}
                    required
                    value={letter.letter}
                    onChange={(e) => setLetter({ ...letter, letter: e.target.value })}
                  />
                </label>

                <label>
                  {t('Signature', 'التوقيع')}
                  <input
                    value={letter.signature}
                    onChange={(e) => setLetter({ ...letter, signature: e.target.value })}
                  />
                </label>
                <button className="button dark" type="submit" disabled={busy}>
                  {t('Save private note', 'احفظي الرسالة الخاصة')}
                  <Check size={15} />
                </button>
              </form>
            ) : (
              <>
                <p className="letter-body">{lang === 'ar' ? letter.letterAr : letter.letter}</p>
                <span className="letter-signature">{letter.signature}</span>
              </>
            )}
          </div>
          <footer>
            <span>
              {t(
                'This note is never included in public gallery pages or previews.',
                'هذه الرسالة لا تظهر أبداً في صفحات المعرض العامة أو المعاينات.',
              )}
            </span>
            <button className="text-link" onClick={() => setEdit(!edit)}>
              <Pencil size={13} />
              {edit ? t('Cancel editing', 'إلغاء التعديل') : t('Edit private note', 'تعديل الرسالة الخاصة')}
            </button>
          </footer>
        </>
      ) : (
        !error && <p role="status">{t('Opening your note…', 'جارٍ فتح رسالتكِ…')}</p>
      )}
    </section>
  );
}
