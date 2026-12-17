'use client';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LockKeyhole } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { splitLocale } from '@/lib/locale';
import { AdminContext, type AdminContextValue } from './admin-context';
import { useDashboardData } from './use-dashboard-data';
import { DashboardAuth } from './dashboard-auth';
import { DashboardSidebar } from './dashboard-sidebar';
import { NoteEnvelope } from './note-envelope';
import { useDailyNote, type DailyNote } from './use-daily-note';
import { DashboardToasts } from './dashboard-toasts';
import { useViewScroll } from './use-view-scroll';
import { StudioGreeting } from './studio-greeting';
import { StudioWelcome, useStudioWelcome } from './studio-welcome';
import { AnimatePresence } from 'motion/react';
import { sectionFromPath, sectionPath } from './dashboard-sections';
import { StudioMotion } from './studio-motion';

/**
 * Everything that stays put while she moves between the studio's pages: the sign-in check, the menu,
 * the greeting, notices, the first-visit welcome and the day's note. Each page renders inside it.
 */
export function DashboardFrame({ children }: { children: ReactNode }) {
  const { t, href } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const section = sectionFromPath(splitLocale(pathname).rest) ?? 'collection';
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(false);
  const {owner, checking, works, total, counts, pagingAll, settings, error, setError, load, signOut, loadMore, loadRest} =
    useDashboardData(() => router.replace(href(sectionPath('collection'))));
  useViewScroll(editing ? 'editor' : section);
  // A notice belongs to the section it was given in. Opening or closing a painting stays in the collection,
  // so "Draft saved" outlives the editor closing.
  const shown = useRef(section);
  useEffect(() => {
    if (shown.current === section) return;
    shown.current = section;
    setNotice(''); setError('');
  }, [section, setError]);
  // The welcome comes first on her first visit; the day's note waits until she has looked around.
  const welcome = useStudioWelcome();
  const [keepsake,openKeepsake] = useState<DailyNote|null>(null);
  const daily = useDailyNote(owner?.role==='artist'?owner.email:null,!editing && !welcome.open && !keepsake,load);
  const shared = useMemo<AdminContextValue | null>(() => owner && {
    owner, works, total, counts, pagingAll, settings, checking, load, loadMore, loadRest, setNotice, setError, setEditing, openKeepsake,
  }, [owner, works, total, counts, pagingAll, settings, checking, load, loadMore, loadRest, setError]);
  useEffect(()=>{if(!owner || section!=='letter') openKeepsake(null);},[owner,section]);
  if (!shared) return <DashboardAuth {...{owner, checking, load, signOut, error}} />;
  return (
    <StudioMotion>
    <main className="admin-shell">
      <a className="studio-skip" href="#studio-work">{t('Skip to your work', 'انتقلي إلى عملكِ')}</a>
      <DashboardSidebar owner={shared.owner} tab={section} editing={editing} signOut={signOut}
        onNavigate={() => { setNotice(''); setError(''); }}
        openNote={daily.note ? () => daily.setOpen(true) : undefined} />
      <section className="admin-main" id="studio-work" tabIndex={-1}>
        <header className="admin-topbar">
          <StudioGreeting />
          <span>
            <LockKeyhole size={11} />
            {t('Your private studio', 'مرسمكِ الخاص')}
          </span>
        </header>
        <AdminContext.Provider value={shared}>{children}</AdminContext.Provider>
      </section>
      <DashboardToasts notice={notice} clearNotice={() => setNotice('')} error={error} clearError={() => setError('')} reload={load} signOut={signOut} />
      <AnimatePresence>{welcome.open && <StudioWelcome key="welcome" onClose={welcome.close} />}</AnimatePresence>
      {keepsake && <NoteEnvelope key="keepsake" note={keepsake} keepsake onOpened={()=>{}} onClose={()=>openKeepsake(null)}/>}
      {daily.note && daily.open && (
        <NoteEnvelope note={daily.note} onOpened={daily.markOpened} onClose={() => daily.setOpen(false)} />
      )}
    </main>
    </StudioMotion>
  );
}
