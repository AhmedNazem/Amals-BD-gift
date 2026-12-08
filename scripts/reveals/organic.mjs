import { grain, pointDistance, rough } from './noise.mjs';
import { channel } from './paths.mjs';

function blossom(x, y, cx, cy, aspect, twist = 0) {
  const dx = (x - cx) * aspect, dy = y - cy;
  const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
  return r * (1 + .16 * Math.sin(a * 5 - r * 12 + twist)
    + .035 * Math.sin(a * 10 + r * 17)) + rough(x, y, 2, .038);
}
export function organicField(id, aspect) {
  if (id === 'ink-drop') return (x, y) => {
    const dx = (x - .5) * aspect, dy = y - .47;
    const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const fingers = .025 * Math.sin(a * 13 + r * 10) + .014 * Math.sin(a * 23 - r * 8);
    return r + fingers * Math.min(1, r * 8) - grain(x, y, 1) * .19
      + .012 * Math.sin(r * 83 + grain(x, y, 4) * 8) + rough(x, y, 1, .008);
  };
  if (id === 'rose-unfurl') return (x, y) => blossom(x, y, .5, .47, aspect);
  if (id === 'leaf-veins') {
    const paths = [channel([[.49,.98,0],[.5,.06,.9]], aspect, 2.8, .34)];
    for (let i = 0; i < 5; i++) for (const side of [-1, 1]) {
      const y = .8 - i * .135;
      paths.push(channel([[.5,y,.2 + i*.12],[.5+side*.32,y-.22,.46+i*.1]], aspect, 2.5, .45));
    }
    return (x, y) => Math.min(...paths.map(p => p(x, y))) + rough(x, y, 3, .04);
  }
  if (id === 'pollen-drift') {
    const motes = [[.18,.77,0],[.33,.65,.06],[.48,.55,.1],[.63,.4,.16],
      [.8,.23,.23],[.24,.32,.3],[.7,.74,.36],[.47,.13,.42],[.88,.54,.49]];
    return (x, y) => Math.min(...motes.map(([px, py, t]) =>
      pointDistance(x, y, px, py, aspect) * 1.8 + t)) + rough(x, y, 4, .055);
  }
  if (id === 'twin-blossoms') return (x, y) => Math.min(
    blossom(x,y,.31,.67,aspect,.6), blossom(x,y,.69,.3,aspect,2.8) + .11);
  if (id === 'petal-fall') {
    const petals = [[.32,.25,0,-.5],[.67,.46,.13,.45],[.38,.74,.26,-.3]];
    return (x, y) => Math.min(...petals.map(([cx,cy,t,a]) => {
      const dx=(x-cx)*aspect,dy=y-cy;
      const u=dx*Math.cos(a)+dy*Math.sin(a),v=dy*Math.cos(a)-dx*Math.sin(a);
      return Math.hypot(u*1.2,v*2.4)+t;
    })) + rough(x,y,6,.045);
  }
}
