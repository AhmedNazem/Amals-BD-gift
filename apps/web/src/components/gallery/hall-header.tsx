'use client';
import { useState } from 'react';
import type { RuntimeRef } from './types';
import { Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Wordmark } from '../brand';
import { ArtistEntrySlot } from '../artist-entry';
import { LanguageSwitch } from '../language-switch';
import type { Room } from '@/lib/journey';
import { openArtistPlaque } from './artist-plaque';

export function HallHeader({ runtime, room, overlay, music, gallery, menu }: {
  runtime: RuntimeRef; room: Room; overlay: boolean; gallery: () => void; menu: () => void;
  music: {enabled: boolean; toggle: () => void};
}) {
  const {t} = useTranslation('visitor');
  const [gathered,setGathered] = useState(!!runtime.current.gatheredWalk);
  const Icon = music.enabled ? Volume2 : VolumeX;
  return <header className="site-header gallery-header hall-nav" inert={overlay}>
    <div className="hall-access"><LanguageSwitch /><ArtistEntrySlot /></div>
    <div className="hall-controls">
      {room === 'home' && <button className="folio-menu" onClick={gallery}>{t('gallery.galleryButton')}</button>}
      <button className="touch-shift" type="button" aria-label={t('gallery.gatherDress')} aria-pressed={gathered}
        onClick={() => {runtime.current.gatheredWalk = !gathered; setGathered(!gathered);}}>⇧</button>
      <button className="folio-music" aria-pressed={music.enabled} aria-label={t('gallery.music')}
        title={t(music.enabled ? 'gallery.musicOn' : 'gallery.musicOff')} onClick={music.toggle}><Icon size={19} /></button>
      <button className="folio-menu" id="open-menu" onClick={menu}>{t('gallery.menu')}</button>
    </div>
    <Wordmark />
    <a className="hall-about" href="#about-the-artist" onClick={event => {
      event.preventDefault();
      openArtistPlaque();
    }}>{t('nav.aboutArtist')}</a>
  </header>;
}
