import { grain, pointDistance, rough } from './noise.mjs';
import { channel } from './paths.mjs';

export function waterField(id, aspect) {
  if (id === 'tidal-wash') return (x, y) => {
    const level=1-y;
    return level+.073*Math.sin(x*7+level*4)+.035*Math.sin(x*16-level*8)
      +.035*Math.sin(x*24+level*19)*Math.sin(level*11)-grain(x,y,7)*.065;
  };
  if (id === 'rain-rings') {
    const drops=[[.29,.27,0],[.74,.57,.12],[.34,.81,.25]];
    return (x,y) => Math.min(...drops.map(([cx,cy,t]) => {
      const r=pointDistance(x,y,cx,cy,aspect);
      return r*1.5+t+.023*Math.sin(r*85)*Math.min(1,r*15);
    }))+rough(x,y,8,.02);
  }
  if (id === 'river-delta') {
    const channels=[channel([[.47,1,0],[.5,.66,.18],[.45,.35,.36],[.51,0,.6]],aspect,2.1,.5)];
    for(const side of [-1,1]) for(let i=0;i<3;i++) {
      const y=.7-i*.22;
      channels.push(channel([[.49,y,.15+i*.15],[.5+side*.2,y-.18,.4+i*.13],
        [.5+side*.5,y-.27,.62+i*.1]],aspect,2.2,.53));
    }
    return (x,y)=>Math.min(...channels.map(p=>p(x,y)))+rough(x,y,9,.05);
  }
  if (id === 'mist-lifting') return (x,y)=>1-y+.12*Math.sin(x*4.3+y*3)
    +.055*Math.sin(x*11-y*6)+grain(x*.7,y*1.5,10)*.18+rough(x,y,10,.015);
  if (id === 'waterline') return (x,y)=>1-y+.009*Math.sin(x*26)
    +.018*Math.sin(x*7)+.006*Math.sin(y*90+x*12)+rough(x,y,11,.012);
  if (id === 'capillary-ink') {
    const veins=[channel([[0,.91,0],[.25,.7,.16],[.46,.55,.31],[.61,.32,.48],[.93,.05,.66]],aspect,2.1,.6)];
    for(const [cx,cy,t] of [[.25,.7,.16],[.46,.55,.31],[.61,.32,.48]]) {
      veins.push(channel([[cx,cy,t],[cx-.03,cy-.2,t+.1],[cx-.16,cy-.36,t+.22]],aspect,2.4,.6));
      veins.push(channel([[cx,cy,t],[cx+.23,cy+.02,t+.12],[cx+.4,cy-.07,t+.24]],aspect,2.4,.6));
    }
    return (x,y)=>Math.min(...veins.map(p=>p(x,y)))+rough(x,y,12,.075);
  }
}
