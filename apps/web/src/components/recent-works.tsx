'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Artwork } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
import { pick } from '@/lib/locale';

type WorkLink = { href: string; id: string; onNavigate?: (event: { preventDefault: () => void }) => void };
const two = (n: number) => String(n).padStart(2, '0');

/**
 * "Recently added": the newest works, one at a time. Each arrives in a wipe over the last, its image settling and
 * its title rising; a hairline fills while it rests, then the next comes. Hover, keyboard focus or scrolling away
 * holds it (a mouse click on an arrow does not); reduced motion never advances by itself. The painting opens like the grid's own links.
 */
export function RecentWorks({ works, link }: { works: Artwork[]; link: (slug: string, id: string) => WorkLink }) {
  const { lang } = useLanguage();
  const { t } = useTranslation('visitor');
  const [at, setAt] = useState(0);
  const [last, setLast] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [away, setAway] = useState(false);
  const root = useRef<HTMLElement>(null);
  const swipe = useRef<number | null>(null);
  const swiped = useRef(false);
  useEffect(() => {
    const el = root.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const watch = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting), { threshold: 0.25 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  if (!works.length) return null;
  const many = works.length > 1;
  const go = (step: number) => {
    setLast(at);
    setDir(step);
    setAt((at + step + works.length) % works.length);
  };
  const down = (e: PointerEvent) => {
    swipe.current = e.clientX;
  };
  const up = (e: PointerEvent) => {
    if (swipe.current === null || !many) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    swiped.current = Math.abs(dx) > 44;
    if (swiped.current) go((dx < 0 ? 1 : -1) * (lang === 'ar' ? -1 : 1));
  };
  return (
    <section ref={root} className="recent-works" data-entrance="recent" data-dir={dir}
      data-held={hover || focus || away || undefined} aria-roledescription="carousel" aria-label={t('catalog.recent')}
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
      {many && (
        <footer className="recent-controls">
          <span className="recent-progress" aria-hidden="true">
            <i key={at} onAnimationEnd={() => go(1)} />
          </span>
          <button type="button" onClick={() => go(-1)} aria-label={t('catalog.recentPrevious')}>
            {lang === 'ar' ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
          </button>
          <button type="button" onClick={() => go(1)} aria-label={t('catalog.recentNext')}>
            {lang === 'ar' ? <ArrowLeft size={17} /> : <ArrowRight size={17} />}
          </button>
        </footer>
      )}
    </section>
  );
}
