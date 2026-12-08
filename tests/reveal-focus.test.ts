import { expect, it } from 'vitest';
import { fields } from '../apps/api/src/gallery-input';
import { isRevealFocus, revealFocusAnchor, revealFocusPoint, revealFocusSlices, revealFocusWarp, remapRevealPoint } from '@amal/shared/reveal-focus';
import { revealPresetIds } from '@amal/shared/reveal-presets';
const draft={title:'Study',alt:'A painting',price:'10',currency:'USD'};

it('preserves omitted focus and accepts explicit default reset',()=>{
  expect(fields.parse(draft).revealFocus).toBeUndefined();
  expect(fields.parse({...draft,revealFocus:null}).revealFocus).toBeNull();
  expect(fields.parse({...draft,revealFocus:{x:.05,y:.95}}).revealFocus).toEqual({x:.05,y:.95});
});
it.each([{x:0,y:.5},{x:.5,y:1},{x:'0.5',y:.5},{x:.5},{x:.5,y:.5,other:true},[.5,.5],{x:NaN,y:.5}])('rejects malformed focal point %j',revealFocus=>{
  expect(fields.safeParse({...draft,revealFocus}).success).toBe(false);
  expect(isRevealFocus(revealFocus)).toBe(false);
});
it('leaves old art and fixed paths unchanged',()=>{
  expect(revealFocusWarp({motif:'rose'})).toBeNull();
  expect(revealFocusAnchor({motif:'leaf',revealFocus:{x:.2,y:.3}})).toBeNull();
  expect(revealFocusWarp({motif:'rose',revealPreset:'tidal-wash',revealFocus:{x:.2,y:.3}})).toBeNull();
  expect(revealFocusWarp({motif:'rose',revealPreset:'ink-drop',revealVersion:99,revealFocus:{x:.2,y:.3}})).toBeNull();
});
it.each(revealPresetIds)('keeps supported %s map geometry bounded and continuous',revealPreset=>{
  const art={motif:'rose',revealPreset},from=revealFocusAnchor(art);if(!from)return;
  expect(revealFocusPoint(art)).toEqual(from);
  for(const to of [{x:.05,y:.95},{x:.95,y:.05},{x:.2,y:.7}]){
    const slices=revealFocusSlices(from,to);
    expect(slices).toHaveLength(4);
    expect(slices.reduce((area,slice)=>area+slice.width*slice.height,0)).toBeCloseTo(10000);
    expect(remapRevealPoint(from,from,to)).toEqual(to);
    expect(remapRevealPoint({x:0,y:0},from,to)).toEqual({x:0,y:0});
    expect(remapRevealPoint({x:1,y:1},from,to)).toEqual({x:1,y:1});
    expect(slices[0].x+slices[0].width).toBe(slices[1].x);
    expect(slices[0].y+slices[0].height).toBe(slices[2].y);
  }
});
