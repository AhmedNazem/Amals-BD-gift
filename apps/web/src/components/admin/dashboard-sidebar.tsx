'use client';
import Link from 'next/link';
import { useLayoutEffect, useRef } from 'react';
import { ArrowUpRight, MailOpen, LockKeyhole, LogOut } from 'lucide-react';
import { Wordmark } from '../brand';
import type { Owner, Tab } from './dashboard-types';
import { useLanguage } from '@/lib/i18n';
import { LanguageSwitch } from '../language-switch';
import { dashboardSections } from './dashboard-navigation';
import { sectionPath } from './dashboard-sections';
import { unreadBadge } from './unread';

export function DashboardSidebar({owner, tab, editing, unread, onNavigate, signOut, openNote}: {
  owner: Owner;
  tab: Tab;
  editing: boolean;
  unread: number;
  onNavigate: () => void;
  signOut: () => void;
  openNote?: () => void;
}) {
  const { t, href, lang } = useLanguage();
  const badge = unreadBadge(unread, lang);
  const nav = useRef<HTMLElement>(null), marker = useRef<HTMLSpanElement>(null);
  // One marker slides to the current section instead of each button lighting up on its own.
  useLayoutEffect(() => {
    const list = nav.current, mark = marker.current;
    if (!list || !mark) return;
    const place = () => {
      const active = list.querySelector<HTMLElement>('a.active');
      if (!active) { mark.dataset.idle = ''; return; }
      delete mark.dataset.idle;
      mark.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
      mark.style.width = active.offsetWidth + 'px';
      mark.style.height = active.offsetHeight + 'px';
    };
    place();
    const frame = requestAnimationFrame(() => { mark.dataset.ready = ''; });
    const watch = new ResizeObserver(place);
    watch.observe(list);
    document.fonts?.ready.then(place);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); };
  }, [tab, editing]);
  return (
      <aside className="admin-sidebar">
        <Wordmark />
        <span className="eyebrow">{t('THE ARTIST’S SPACE', 'مساحة الفنانة')}</span>
        <nav ref={nav} aria-label={t('Studio navigation', 'أقسام المرسم')}>
          <span ref={marker} className="nav-marker" aria-hidden="true" />
          {dashboardSections
            .filter(({id}) => id !== 'letter' || owner.role === 'artist')
            .map(({id:value, icon:Icon, en, ar}) => (
              <Link
                key={value}
                href={href(sectionPath(value))}
                className={tab === value && !editing ? 'active' : ''}
                aria-current={tab === value && !editing ? 'page' : undefined}
                onClick={onNavigate}
                aria-label={value === 'inbox' && badge ? t(`${en}, ${unread} unread`, `${ar}، ${badge} غير مقروءة`) : undefined}
              >
                <Icon size={17} />
                {t(en, ar)}
                {value === 'letter' && <LockKeyhole size={11} />}
                {value === 'inbox' && badge && <span className="nav-badge" aria-hidden="true">{badge}</span>}
              </Link>
            ))}
        </nav>
        <div className="sidebar-bottom">
          {openNote && (
            <button className="text-link note-button" onClick={openNote}>
              <MailOpen size={14} />
              {t('Today’s note', 'رسالة اليوم')}
            </button>
          )}
          <LanguageSwitch />
          <Link href={href('/')} className="text-link">
            {t('Visit your gallery', 'زوري معرضكِ')}
            <ArrowUpRight size={15} />
          </Link>
          <span className="signed-in-email">{owner.email}</span>
          <button className="text-link" aria-label={t('Sign out', 'تسجيل الخروج')} onClick={signOut}>
            <LogOut size={14} />
            {t('Sign out', 'تسجيل الخروج')}
          </button>
        </div>
      </aside>
  );
}
