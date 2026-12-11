'use client';
import type { CSSProperties } from 'react';
import { fontPair, fontPairs, type FontPair } from '@amal/shared/font-pairs';
import { useLanguage } from '@/lib/i18n';

// The families one pair draws each kind of text in, for the cards and the preview (the page's own variables stay
// untouched until she saves).
const faces = (pair: FontPair) => ({
  display: { fontFamily: `'${pair.display}', Georgia, serif` },
  arabicDisplay: { fontFamily: `'${pair.arabicDisplay}', '${pair.arabicText}', serif` },
  body: { fontFamily: `${pair.body ? `'${pair.body}', ` : ''}Arial, sans-serif` },
  arabicText: { fontFamily: `'${pair.arabicText}', Arial, sans-serif` },
}) satisfies Record<string, CSSProperties>;
const taste = (text: string) => (text.length > 120 ? `${text.slice(0, 118).trimEnd()}…` : text);

/** Section 03 of Settings: the lettering of her gallery, with a live preview in both languages before saving. */
export function FontPairField({ value, onChange, words }: {
  value: string;
  onChange: (id: string) => void;
  words: { title: string; titleAr: string; statement: string; statementAr: string };
}) {
  const { t, lang } = useLanguage();
  const chosen = faces(fontPair(value));
  return (
    <div className="settings-section">
      <span>03</span>
      <div>
        <h2>{t('Lettering', 'الخطوط')}</h2>
        <p>{t('The type your gallery is written in, in both languages. Your dashboard keeps its own.',
          'الخطوط التي يُكتب بها معرضكِ باللغتين. تبقى لوحة التحكم بخطوطها.')}</p>
        <div className="font-pairs" role="radiogroup" aria-label={t('Lettering', 'الخطوط')}>
          {fontPairs.map((pair) => {
            const look = faces(pair);
            return (
              <label key={pair.id} className="font-pair-option" data-chosen={pair.id === value || undefined}>
                <input type="radio" name="font-pair" value={pair.id} checked={pair.id === value}
                  onChange={() => onChange(pair.id)} />
                <span className="font-pair-sample" aria-hidden="true">
                  <span style={look.display}>Aa</span>
                  <span lang="ar" dir="rtl" style={look.arabicDisplay}>أمل</span>
                </span>
                <span className="font-pair-name">{lang === 'ar' ? pair.nameAr : pair.name}</span>
              </label>
            );
          })}
        </div>
        <figure className="font-pair-preview" aria-label={t('Preview', 'معاينة')}>
          <div lang="en" dir="ltr">
            <strong style={chosen.display}>{words.title || 'A room for Amal'}</strong>
            <p style={chosen.body}>{taste(words.statement) || 'A quiet place for things that bloom.'}</p>
          </div>
          <div lang="ar" dir="rtl">
            <strong style={chosen.arabicDisplay}>{words.titleAr || 'مساحة لأمل'}</strong>
            <p style={chosen.arabicText}>{taste(words.statementAr) || 'مكان هادئ لأشياء تزهر.'}</p>
          </div>
        </figure>
      </div>
    </div>
  );
}
