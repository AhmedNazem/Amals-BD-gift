'use client';
import type { Dispatch, SetStateAction } from 'react';
import type { Draft } from './artwork-draft';

export function ArtworkSizeOptions({draft, setDraft}: {draft: Draft; setDraft: Dispatch<SetStateAction<Draft>>}) {
  const changeSize = (index: number, key: 'dimensions' | 'price', value: string) => {
    setDraft(current => ({
      ...current,
      sizeOptions: current.sizeOptions.map((size, position) => index === position ? {...size, [key]: value} : size),
    }));
  };
  return (
    <fieldset className="sizes-editor">
      <legend>Additional sizes</legend>
      {draft.sizeOptions.map((size, index) => (
        <div key={index}>
          {(['dimensions', 'price'] as const).map(key => (
            <label key={key}>
              {key === 'price' ? 'Total price (' + draft.currency + ')' : 'Size, including units'}
              <input required value={size[key]} onChange={event => changeSize(index, key, event.target.value)} />
            </label>
          ))}
          <button type="button" aria-label={'Remove size ' + (index + 1)} onClick={() => setDraft(current => ({
            ...current,
            sizeOptions: current.sizeOptions.filter((_, position) => position !== index),
          }))}>Remove</button>
        </div>
      ))}
      <button type="button" disabled={draft.sizeOptions.length >= 20} onClick={() => setDraft(current => ({
        ...current,
        sizeOptions: [...current.sizeOptions, {dimensions: '', price: current.price}],
      }))}>Add a size</button>
    </fieldset>
  );
}
