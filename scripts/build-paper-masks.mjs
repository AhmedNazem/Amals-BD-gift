import sharp from 'sharp';

// Arrival maps use normalized artwork coordinates. White pixels receive ink first.
const size = 384;
const clamp = x => Math.min(1, Math.max(0, x));
const output = 'apps/web/public/reveals/';
for (const motif of ['rose', 'nocturne']) {
  const tones = await sharp('assets/studies/'+motif+'-study.png')
    .resize(size, size, {fit:'fill'}).greyscale().raw().toBuffer();
  const field = Buffer.alloc(size*size);
  for (let i=0;i<field.length;i++) {
    const x=(i%size+.5)/size, y=(Math.floor(i/size)+.5)/size;
    const paper=tones[i]/255;
    let time;
    if (motif==='rose') {
      const dx=x-.55, dy=(y-.26)*1.5;
      const angle=Math.atan2(dy,dx), radius=Math.hypot(dx,dy);
      const petals=Math.sin(angle*5+radius*15)*Math.min(.035,radius*.21);
      time=.90*Math.pow(radius, .83)+petals+.07*paper*paper;
    } else {
      const dx=x-.58, dy=y-.55;
      const radius=Math.hypot(dx*.73,dy*1.45);
      const ripple=.028*Math.sin(radius*64+dx*4)*Math.min(1,radius*10);
      time=radius*1.08+ripple+.055*paper;
    }
    field[i]=Math.round(255*(1-clamp(time)));
  }
  await sharp(field,{raw:{width:size,height:size,channels:1}}).png().toFile(output+motif+'-arrival.png');
}

// Fixed paper fibres keep the outline steady after the wet edge has passed.
const side=720, edge=Buffer.alloc(side*side);
function margin(t, seed) {
  return .020+.008*Math.sin(t*16+seed)+.004*Math.sin(t*43+seed*2)
    +.002*Math.sin(t*157+seed)+.0015*Math.sin(t*711+seed);
}
for(let i=0;i<edge.length;i++){
  const x=(i%side+.5)/side,y=(Math.floor(i/side)+.5)/side;
  const dx=Math.min(x-margin(y,2),1-x-margin(y,4));
  const dy=Math.min(y-margin(x,7),1-y-margin(x,11));
  const corner=Math.max(.033-dx,0)*Math.max(.033-dy,0)/.033;
  const d=Math.min(dx,dy)-corner*.72;
  edge[i]=Math.round(255*clamp(d/.006));
}
await sharp(edge,{raw:{width:side,height:side,channels:1}}).png().toFile(output+'deckle.png');
