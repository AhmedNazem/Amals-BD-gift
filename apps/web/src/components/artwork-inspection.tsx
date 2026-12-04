'use client';
import { useRef } from 'react';
import { CustomerEnquiry } from './customer-enquiry';
import { Enquiry } from './artwork-enquiry';
import type { ArtworkDetailProps } from './artwork-detail';

export function ArtworkInspection({ art, settings, onClose, onNeighbor, neighbors, preview, onExitExhibition }: ArtworkDetailProps) {
  const swipe = useRef<{ x: number; y: number } | null>(null);
  return (
      <article className="inspection" aria-labelledby="artwork-title">
        <button className="inspection-close" onClick={onClose} aria-label="Close painting">
          Close
        </button>
        <div
          key={art.id}
          className="inspection-wall"
          onTouchStart={(e) => {
            swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          }}
          onTouchEnd={(e) => {
            if (!swipe.current) return;
            const dx = e.changedTouches[0].clientX - swipe.current.x,
              dy = e.changedTouches[0].clientY - swipe.current.y;
            swipe.current = null;
            const work = dx < 0 ? neighbors?.next : neighbors?.previous;
            if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.5){if(work)onNeighbor?.(work.slug);else onExitExhibition?.();}
          }}
        >
          <svg className="water-filter" aria-hidden="true">
            <defs>
              <filter id="wet-paper" x="-12%" y="-12%" width="124%" height="124%">
                <feTurbulence
                  type="turbulence"
                  baseFrequency=".013 .021"
                  numOctaves="2"
                  seed="7"
                  result="wave"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="wave"
                  xChannelSelector="R"
                  yChannelSelector="G"
                  scale="0"
                >
                  <animate
                    attributeName="scale"
                    values="34;17;-5;0"
                    keyTimes="0;.33;.67;1"
                    dur=".85s"
                    fill="freeze"
                  />
                </feDisplacementMap>
              </filter>
            </defs>
          </svg>
          <figure className="mount">
            <img
              className="inspection-art"
              src={art.image.detail}
              alt={art.alt}
              width={art.image.width}
              height={art.image.height}
            />
          </figure>
          <section className="museum-label">
            <h1 id="artwork-title">{art.title}</h1>
            <p>
              {art.medium}
              <br />
              {art.dimensions}
            </p>

            {art.sample && <small>Generated study · sample price</small>}
            {art.description && <p className="label-story">{art.description}</p>}
            <CustomerEnquiry key={art.id} art={art} preview={preview}/>{!preview && (settings.email||settings.whatsapp) && <Enquiry art={art} settings={settings}/> }
          </section>
        </div>
        <nav className="inspection-neighbors" aria-label="Adjacent artworks">
          {onExitExhibition&&(!neighbors?.previous||!neighbors?.next)&&<button onClick={onExitExhibition}>Return to atelier</button>}
          {neighbors?.previous && (
            <button onClick={() => onNeighbor?.(neighbors.previous!.slug)}>Previous work</button>
          )}
          {neighbors?.next && <button onClick={() => onNeighbor?.(neighbors.next!.slug)}>Next work</button>}
        </nav>
      </article>
    );
}
