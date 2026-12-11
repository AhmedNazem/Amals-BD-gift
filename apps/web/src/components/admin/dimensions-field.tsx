'use client';
import { useId, useState } from 'react';
import { formatDimensions, parseDimensions } from '@amal/shared/dimensions';
import { useLanguage } from '@/lib/i18n';

const western = (text: string) => text.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 0xf)).replace(/[٫,]/g, '.');
const amount = /^\d+(\.\d+)?$/;

/**
 * A painting's size as width × height (and depth, if she likes) in centimetres or inches, written into the familiar
 * "60 × 40 cm" visitors read. A size written some other way earlier stays as she wrote it, in a plain field.
 */
export function DimensionsField({ label, value, onChange, required = false }: {
  label: string; value: string; onChange: (value: string) => void; required?: boolean;
}) {
  const { t } = useLanguage();
  const id = useId();
  const [freeText] = useState(() => !!value.trim() && !parseDimensions(value));
  const [parts, setParts] = useState(() => {
    const size = parseDimensions(value);
    return { width: size ? String(size.width) : '', height: size ? String(size.height) : '', depth: size?.depth ? String(size.depth) : '', unit: size?.unit ?? 'cm' };
  });
  if (freeText) return (
    <label>
      {label}
      <input required={required} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
  const update = (key: keyof typeof parts, next: string) => {
    const changed = { ...parts, [key]: key === 'unit' ? next : western(next) };
    setParts(changed);
    const ready = amount.test(changed.width) && amount.test(changed.height) && (!changed.depth || amount.test(changed.depth));
    const size = ready && parseDimensions(formatDimensions({ width: +changed.width, height: +changed.height,
      depth: changed.depth ? +changed.depth : null, unit: changed.unit as 'cm' | 'in' }));
    onChange(size ? formatDimensions(size) : '');
  };
  const number = (key: 'width' | 'height' | 'depth', name: string) => (
    <label>
      {name}
      <input inputMode="decimal" required={required && key !== 'depth'} value={parts[key]} dir="ltr"
        aria-invalid={!!parts[key] && !amount.test(parts[key])} onChange={(event) => update(key, event.target.value)} />
    </label>
  );
  return (
    <fieldset className="dimensions-field" aria-describedby={id}>
      <legend>{label}</legend>
      {number('width', t('Width', 'العرض'))}
      <span aria-hidden="true">×</span>
      {number('height', t('Height', 'الارتفاع'))}
      {number('depth', t('Depth · optional', 'العمق · اختياري'))}
      <label>
        {t('Unit', 'الوحدة')}
        <select value={parts.unit} onChange={(event) => update('unit', event.target.value)}>
          <option value="cm">{t('cm', 'سم')}</option>
          <option value="in">{t('in', 'إنش')}</option>
        </select>
      </label>
      <small id={id}>{value ? <>{t('Visitors read', 'يقرأ الزوار')} <bdi dir="ltr">{value}</bdi></> : t('Width first, then height.', 'العرض أولاً، ثم الارتفاع.')}</small>
    </fieldset>
  );
}
