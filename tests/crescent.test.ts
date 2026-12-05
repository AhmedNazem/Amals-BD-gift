import { expect, it } from 'vitest';
import { atArc, walkArc, polar, floorPoint, inner, outer, pathCoordinates, pathFrame, walkPath, passageEnd, radius, exitAngle } from '../apps/web/src/lib/crescent';

it('keeps the visitor within both curved walls and the exhibition threshold', () => {
  for (const a of [-1, 0, 0.6, exitAngle, 2]) {
    for (const r of [0, inner, 6.2, outer, 20]) {
      const actual = polar(walkArc(a, r));
      expect(actual.a).toBeCloseTo(Math.max(-0.12, Math.min(a, exitAngle)));
      expect(actual.r).toBeCloseTo(Math.max(inner + 0.32, Math.min(r, outer - 0.4)));
    }
  }
});
it('rejects taps across the inner curve and beyond the exit', () => {
  expect(floorPoint(atArc(0.5, inner - 0.1))).toBeNull();
  expect(floorPoint(atArc(exitAngle + 0.12))).toBeNull();
  const goal = atArc(0.84, 7);
  expect(floorPoint(goal)?.x).toBeCloseTo(goal.x);
  expect(floorPoint(goal)?.z).toBeCloseTo(goal.z);
});

it('continues into the passage and caps movement at its far threshold', () => {
  for (const a of [exitAngle - .001, exitAngle, exitAngle + .001, passageEnd]) {
    const position = walkPath(a, radius + .7);
    expect(pathCoordinates(position).a).toBeCloseTo(a);
    expect(pathCoordinates(position).r).toBeCloseTo(radius + .7);
  }
  expect(walkPath(passageEnd + 1, radius)).toEqual(pathFrame(passageEnd, radius));
});
