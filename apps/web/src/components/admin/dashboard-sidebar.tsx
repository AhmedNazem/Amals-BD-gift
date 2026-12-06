'use client';
import Link from 'next/link';
import { ArrowUpRight, LayoutGrid, SlidersHorizontal, Mail, MailOpen, LockKeyhole, LogOut } from 'lucide-react';
import { Wordmark } from '../brand';
import type { Owner, Tab } from './dashboard-types';
import { useLanguage } from '@/lib/i18n';
import { LanguageSwitch } from '../language-switch';

export function DashboardSidebar({owner, tab, editing, selectTab, signOut, openNote}: {
  owner: Owner;
  tab: Tab;
  editing: boolean;
  selectTab: (tab: Tab) => void;
  signOut: () => void;
  openNote?: () => void;
}) {
  const { t, href } = useLanguage();
  return (
      <aside className="admin-sidebar">
        <Wordmark />
        <span className="eyebrow">{t('THE ARTIST’S SPACE', 'مساحة الفنانة')}</span>
        <nav>
          {(
            [
              ['collection', LayoutGrid, 'Your collection', 'أعمالكِ'],
              ['inbox', Mail, 'Enquiries', 'الاستفسارات'],
              ['studio', LayoutGrid, 'Room Studio', 'تصميم المرسم'],
              ['settings', SlidersHorizontal, 'Gallery details', 'تفاصيل المعرض'],
              ['letter', Mail, 'A note for you', 'رسالة لكِ'],
            ] as const
          )
            .filter(([value]) => value !== 'letter' || owner.role === 'artist')
            .map(([value, Icon, en, ar]) => (
              <button
                key={value}
                className={tab === value && !editing ? 'active' : ''}
                onClick={() => selectTab(value)}
              >
                <Icon size={17} />
                {t(en, ar)}
                {value === 'letter' && <LockKeyhole size={11} />}
              </button>
            ))}
        </nav>
        <div className="sidebar-bottom">
          {openNote && (
            <button className="text-link note-button" onClick={openNote}>
              <MailOpen size={14} />
              {t('Today’s note', 'رسالة اليوم')}
            </button>
          )}
          {!editing && <LanguageSwitch />}
          <Link href={href('/')} className="text-link">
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
  );
}
