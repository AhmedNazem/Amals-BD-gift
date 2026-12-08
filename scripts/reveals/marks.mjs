import { noise, rough } from './noise.mjs';
import { channel, curvePath } from './paths.mjs';

export function markField(id, aspect) {
  if(id==='charcoal-sweep') return (x,y)=> {
    const stroke=x*.34+(1-y)*.75;
    return stroke+.045*Math.sin(y*64+x*8)+.025*Math.sin(y*133)
      +rough(x*.6,y*1.8,16,.085);
  };
  if(id==='dry-brush') return (x,y)=>x+.032*Math.sin(y*98)
    +.06*Math.sin(y*29+x*3)+.05*(noise(x*5,y*180,17)-.5)+rough(x,y,17,.027);
  if(id==='palette-knife') {
    const strokes=[[.07,.2,.65,.4,0],[.23,.44,.89,.61,.19],[.09,.69,.76,.91,.38]];
    const paths=strokes.map(([x,y,ex,ey,t])=>channel([[x,y,t],[ex,ey,t+.25]],aspect,2.9,.8));
    return (x,y)=>Math.min(...paths.map(p=>p(x,y)))+.016*Math.sin(x*110+y*29)+rough(x,y,18,.012);
  }
  if(id==='violin-resonance') return (x,y)=> {
    const dx=(x-.5)*aspect,dy=y-.55,r=Math.hypot(dx*1.7,dy*.8);
    return r+.033*Math.sin(r*68)*Math.min(1,r*10)+.05*Math.sin(dy*11)*Math.cos(dx*9)
      +rough(x,y,19,.028);
  };
  if(id==='ribbon-phrase') {
    const ribbon=channel(curvePath(t=>[.1+.8*t,.65-.32*Math.sin(t*Math.PI*2-.2)-.15*t],36),aspect,2.8,.48);
    return (x,y)=>ribbon(x,y)+rough(x,y,20,.035);
  }
}
