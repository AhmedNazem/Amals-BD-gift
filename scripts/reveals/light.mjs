import { pointDistance, rough, grain, noise } from './noise.mjs';
import { channel, ellipsePath } from './paths.mjs';

export function lightField(id, aspect) {
  if(id==='portrait-halo') return (x,y)=> {
    const dx=(x-.5)*aspect,dy=y-.34,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
    return Math.pow(Math.hypot(dx*.82,dy*1.17),.83)+.014*Math.sin(a*4+r*15)+rough(x,y,13,.055);
  };
  if(id==='silhouette-trace') {
    const head=channel(ellipsePath(.5,.32,.17,.23,-Math.PI*.55,Math.PI*1.86),aspect,1.8,.32);
    const shoulder=channel([[.36,.5,.65],[.27,.62,.73],[.12,.7,.83],[.02,.94,1]],aspect,1.8,.32);
    const other=channel([[.64,.5,.65],[.73,.62,.73],[.88,.7,.83],[.98,.94,1]],aspect,1.8,.32);
    return (x,y)=>Math.min(head(x,y),shoulder(x,y),other(x,y))+rough(x,y,14,.024);
  }
  if(id==='window-light') {
    const panes=[[.2,0],[.49,.105],[.8,.21]];
    return (x,y)=>Math.min(...panes.map(([center,start],i)=>
      Math.abs((x-center-.006*Math.sin(y*6+i))*aspect)*1.8+start+.025*y))
      +rough(x,y,15,.014);
  }
  if(id==='crescent-light') {
    const arc=channel(ellipsePath(.51,.43,.24,.29,-Math.PI*.53,Math.PI*1.16),aspect,1.8,.38);
    return (x,y)=>arc(x,y)+rough(x,y,21,.035);
  }
  if(id==='constellation') {
    const stars=[[.35,.25,0],[.59,.16,.1],[.74,.42,.19],[.55,.58,.29],[.23,.66,.4],[.62,.84,.51]];
    const links=channel(stars,aspect,2.8,.7);
    return (x,y)=>Math.min(links(x,y)+.09,...stars.map(([cx,cy,t])=>
      pointDistance(x,y,cx,cy,aspect)*2.3+t*.7))+rough(x,y,22,.026);
  }
  if(id==='lantern-glow') return (x,y)=> {
    const dx=Math.abs((x-.5)*aspect),dy=Math.abs(y-.62);
    return Math.pow(Math.pow(dx,1.45)+Math.pow(dy*.85,1.45),1/1.45)
      +.022*Math.cos(Math.atan2(y-.62,(x-.5)*aspect)*8)+rough(x,y,23,.07);
  };
  if(id==='paper-develop') return (x,y)=> {
    const center=pointDistance(x,y,.5,.45,aspect);
    return center+grain(x*1.8,y*1.8,24)*.085
      +(noise(x*130,y*130,24)-.5)*.045+rough(x,y,24,.012);
  };
}
