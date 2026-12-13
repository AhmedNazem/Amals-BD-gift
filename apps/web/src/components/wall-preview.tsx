'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { parseDimensions } from '@amal/shared/dimensions';
import type { Artwork } from '@amal/shared';
import { wallScene } from '@/lib/wall-scene';

type Option = { dimensions: string; price: string };

/**
 * "See it on a wall": the painting at its true size beside a figure 165 cm tall, hung at gallery height, for each
 * size she offers. The view keeps one scale across sizes, so switching shows the real difference.
 */
export function WallPreview({ art, title, options, size, onSize }: {
  art: Artwork; title: string; options: Option[]; size: number; onSize: (index: number) => void;
}) {
  const { t } = useTranslation('visitor');
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const scenes = options.map((option) => {
    const parsed = parseDimensions(option.dimensions);
    return parsed && wallScene(parsed);
  });
  const shown = scenes[size] ? size : scenes.findIndex(Boolean);
  useEffect(() => {
    const element = dialog.current;
    if (open && element && !element.open) element.showModal();
  }, [open]);
  if (shown < 0) return null;
  const scene = scenes[shown]!;
  const view = { width: Math.max(...scenes.map((s) => s?.width ?? 0)), height: Math.max(...scenes.map((s) => s?.height ?? 0)) };
  const bottom = view.height - scene.height; // every size stands on the same floor
  const { painting, figure } = scene;
  const hang = { transform: `translate(${painting.x}px, ${painting.y + bottom}px) scale(${painting.width}, ${painting.height})` } as CSSProperties;
  return (
    <>
      <button type="button" className="quote-action wall-preview-open" onClick={() => setOpen(true)}>{t('wall.open')}</button>
      {open && (
        // Keys belong to the dialog: Escape closes only it, and arrows must not turn to the next painting behind it.
        <dialog ref={dialog} className="wall-preview" aria-labelledby="wall-preview-title" onClose={() => setOpen(false)}
          onKeyDown={(event) => event.stopPropagation()}
          onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}>
          <header>
            <h2 id="wall-preview-title">{t('wall.title', { title })}</h2>
            <button type="button" className="text-link" onClick={() => dialog.current?.close()}>{t('wall.close')}</button>
          </header>
          <svg viewBox={`0 0 ${view.width} ${view.height}`} role="img" aria-label={t('wall.caption')}>
            <defs>
              <linearGradient id="wall-light" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#eee7dc" /><stop offset="1" stopColor="#e2d9cb" />
              </linearGradient>
              <radialGradient id="wall-spot">
                <stop offset="0" stopColor="#fffaf0" stopOpacity=".95" /><stop offset="1" stopColor="#fffaf0" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="wall-floor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#b9a68c" /><stop offset="1" stopColor="#a8957b" />
              </linearGradient>
            </defs>
            <rect width={view.width} height={view.height - 24} fill="url(#wall-light)" />
            {/* A gallery light washes the wall around the painting. */}
            <ellipse cx={painting.x + painting.width / 2} cy={painting.y + bottom + painting.height * 0.45}
              rx={Math.max(painting.width, 60)} ry={Math.max(painting.height * 0.9, 60)} fill="url(#wall-spot)" />
            <rect y={view.height - 24} width={view.width} height="24" fill="url(#wall-floor)" />
            <rect y={view.height - 29} width={view.width} height="5" fill="#f3ede3" />
            <rect y={view.height - 24} width={view.width} height=".6" fill="#8d7b63" opacity=".5" />
            <ellipse cx={figure.x + figure.width / 2} cy={view.height - 23} rx={figure.width * 0.42} ry="2.4" fill="#3b2f2a" opacity=".22" />
            <image href="/characters/rose-portrait.webp" x={figure.x} y={figure.y + bottom} width={figure.width} height={figure.height} />
            {/* The painting is drawn at its true size; the thin frame sits around it, the same width at any size. */}
            <g className="wall-preview-painting" style={hang}>
              <image href={art.image.detail} width="1" height="1" preserveAspectRatio="xMidYMid slice" />
              <rect width="1" height="1" fill="none" stroke="#2e2729" strokeWidth="5" vectorEffect="non-scaling-stroke" />
              <rect width="1" height="1" fill="none" stroke="#c9b48e" strokeWidth="1" vectorEffect="non-scaling-stroke" opacity=".7" />
            </g>
            <g className="wall-preview-scale" transform={`translate(${view.width - 140}, ${view.height - 12})`}>
              <line x2="100" stroke="#5d5357" strokeWidth="1.2" />
              <line y1="-5" y2="5" stroke="#5d5357" strokeWidth="1.2" /><line x1="100" x2="100" y1="-5" y2="5" stroke="#5d5357" strokeWidth="1.2" />
              <text x="50" y="-8" textAnchor="middle">{t('wall.scale')}</text>
            </g>
          </svg>
          <p>{t('wall.caption')}</p>
          {options.length > 1 && (
            <div className="wall-preview-sizes" role="radiogroup" aria-label={t('wall.sizes')}>
              {options.map((option, index) => (
                <button key={option.dimensions} type="button" role="radio" aria-checked={index === shown} disabled={!scenes[index]}
                  onClick={() => onSize(index)}><bdi dir="ltr">{option.dimensions}</bdi></button>
              ))}
            </div>
          )}
        </dialog>
      )}
    </>
  );
}
