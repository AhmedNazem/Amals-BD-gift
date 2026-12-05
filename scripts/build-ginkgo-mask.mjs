import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

// Normalized points trace the stem and veins of the original ginkgo study.
// Each third coordinate is the arrival time of ink at that point.
const strands = [
  [[.50,.61,0],[.41,.54,.06],[.38,.49,.10],[.35,.36,.17],[.25,.29,.23],[.18,.26,.27],[.08,.12,.34],[.02,.02,.40]],
  [[.18,.26,.27],[.22,.20,.33],[.26,.10,.39],[.30,.025,.44]],
  [[.22,.21,.33],[.32,.14,.38],[.45,.11,.45]],
  [[.25,.30,.23],[.24,.35,.29],[.16,.42,.36],[.04,.44,.44]],
  [[.24,.35,.29],[.23,.46,.34],[.22,.55,.40]],
  [[.35,.36,.17],[.46,.32,.25],[.51,.29,.30],[.59,.18,.41]],
  [[.50,.61,0],[.52,.55,.08],[.54,.47,.14],[.58,.36,.24]],
  [[.52,.55,.08],[.61,.49,.15],[.72,.47,.23]],
  [[.41,.54,.06],[.40,.60,.13],[.36,.68,.22]],
  [[.50,.61,0],[.56,.66,.06],[.66,.67,.14],[.75,.64,.20],[.84,.54,.30]],
  [[.54,.65,.05],[.60,.70,.12],[.61,.77,.17],[.61,.91,.29]],
  [[.61,.77,.17],[.71,.80,.23],[.85,.79,.31]],
];
const size = 384;
const tones = await sharp('assets/studies/leaf-study.png').resize(size,size).greyscale().raw().toBuffer();
const field = Buffer.alloc(size*size);
for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
  const u=x/(size-1), v=y/(size-1);
  let arrival=Infinity;
  for (const strand of strands) for (let j=1;j<strand.length;j++) {
    const [a,b,t]=strand[j-1], [c,d,end]=strand[j];
    const dx=c-a, dy=d-b;
    const f=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy)));
    const distance=Math.hypot(u-a-f*dx,v-b-f*dy);
    arrival=Math.min(arrival,t+(end-t)*f+distance*1.95);
  }
  const paper=tones[y*size+x]/255;
  const grain=.014*Math.sin(31*u+7*Math.sin(14*v))+.009*Math.sin(56*v+4*Math.sin(23*u));
  const time=(arrival+.12*paper*paper+grain)/1.57;
  field[y*size+x]=Math.round(255*(1-Math.min(.99,Math.max(0,time))));
}
await mkdir('apps/web/public/reveals',{recursive:true});
await sharp(field,{raw:{width:size,height:size,channels:1}}).png().toFile('apps/web/public/reveals/ginkgo-arrival.png');
