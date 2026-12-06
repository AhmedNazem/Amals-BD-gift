'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import Link from 'next/link';
import type { Artwork } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
import { pick } from '@/lib/locale';

type WorkLink = { href: string; id: string; onNavigate?: (event: { preventDefault: () => void }) => void };
const two = (n: number) => String(n).padStart(2, '0');
// How long each work rests, its dissolve included.
const dwell = 6500;

/**
 * "Recently added": the newest works, one at a time, with no controls to tend. Each rests, then dissolves away
 * while the next one surfaces in its place. Hover, keyboard focus or scrolling away holds it; a swipe on a touch
 * screen moves it along. The painting opens like the grid's own links.
 */
export function RecentWorks({ works, link }: { works: Artwork[]; link: (slug: string, id: string) => WorkLink }) {
  const { lang } = useLanguage();
  const { t } = useTranslation('visitor');
  const [at, setAt] = useState(0);
  const [last, setLast] = useState<number | null>(null);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [away, setAway] = useState(false);
  const root = useRef<HTMLElement>(null);
  const swipe = useRef<number | null>(null);
  const swiped = useRef(false);
  const many = works.length > 1;
  const held = hover || focus || away;
  const go = (step: number) => {
    setLast(at);
    setAt((at + step + works.length) % works.length);
  };
  useEffect(() => {
    const el = root.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const watch = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting), { threshold: 0.25 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  // A new rest starts with each work, and again when a hold is released.
  useEffect(() => {
    if (!many || held) return;
    const next = setTimeout(() => go(1), dwell);
    return () => clearTimeout(next);
  }, [at, held, many]);
  if (!works.length) return null;
  const down = (e: PointerEvent) => {
    swipe.current = e.pointerType === 'mouse' ? null : e.clientX;
  };
  const up = (e: PointerEvent) => {
    if (swipe.current === null || !many) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    swiped.current = Math.abs(dx) > 44;
    if (swiped.current) go((dx < 0 ? 1 : -1) * (lang === 'ar' ? -1 : 1));
  };
  return (
    <section ref={root} className="recent-works" data-entrance="recent" data-held={held || undefined}
      aria-roledescription="carousel" aria-label={t('catalog.recent')}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)} onPointerLeave={() => setHover(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setFocus(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocus(false)}>
      <header className="recent-head">
        <span>{t('catalog.recent')}</span>
        {many && <b aria-hidden="true">{two(at + 1)} <i>/</i> {two(works.length)}</b>}
      </header>
      <div className="recent-slides" aria-live={focus ? 'polite' : 'off'} onPointerDown={down} onPointerUp={up}
        onClickCapture={(e) => {
          // A swipe that ends on the painting is not a click on it.
          if (swiped.current) e.preventDefault();
          swiped.current = false;
        }}>
        {works.map((art, i) => {
          const state = i === at ? 'in' : i === last ? 'out' : undefined;
          const title = pick(lang, art.title, art.titleAr);
          return (
            <figure key={art.id} className="recent-slide" data-state={state} aria-hidden={i !== at}
              role="group" aria-roledescription="slide" aria-label={`${i + 1} / ${works.length}`}>
              <Link {...link(art.slug, `recent-${art.slug}`)} className="recent-frame" tabIndex={i === at ? 0 : -1}
                aria-label={t('catalog.openWork', { title })} draggable={false}>
                <img src={art.image.detail} alt={pick(lang, art.alt, art.altAr)} width={art.image.width}
                  height={art.image.height} decoding="async" draggable={false} />
              </Link>
              <figcaption>
                <span><span>{title}</span></span>
                <small><span>{pick(lang, art.medium, art.mediumAr)}</span></small>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
