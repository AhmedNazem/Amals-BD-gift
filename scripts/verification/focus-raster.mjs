export async function focusRaster(page,progress) {
  return page.evaluate(async value=>{
    const original=document.querySelector('.artwork-reveal .paper-preview');
    const animation=original.querySelector('animate');
    if(animation){original.pauseAnimations();original.setCurrentTime(animation.getStartTime()+Number.parseFloat(animation.getAttribute('dur'))*value);}
    await new Promise(requestAnimationFrame);
    const svg=original.cloneNode(true);svg.setAttribute('width','200');svg.setAttribute('height','200');
    const alpha=original.querySelector('feFuncA');
    if(alpha)svg.querySelector('feFuncA').setAttribute('intercept',String(alpha.intercept.animVal));
    svg.querySelectorAll('animate').forEach(node=>node.remove());
    window.focusRasterImages ||= {};
    await Promise.all([...svg.querySelectorAll('image')].map(async node=>{
      const url=node.getAttribute('href');
      window.focusRasterImages[url] ||= fetch(url).then(response=>response.blob()).then(blob=>new Promise(resolve=>{
        const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(blob);
      }));
      node.setAttribute('href',await window.focusRasterImages[url]);
    }));
    const source=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'}));
    const image=new Image();image.src=source;await image.decode();
    const canvas=document.createElement('canvas');canvas.width=canvas.height=200;
    const context=canvas.getContext('2d');context.drawImage(image,0,0);URL.revokeObjectURL(source);
    const pixels=context.getImageData(0,0,200,200).data;
    const sample=(x,y)=>{
      let sum=0,count=0;
      for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
        const px=Math.max(0,Math.min(199,Math.round(x*199)+dx)),py=Math.max(0,Math.min(199,Math.round(y*199)+dy));
        sum+=pixels[(py*200+px)*4+3]/255;count++;
      }
      return sum/count;
    };
    let coverage=0;for(let i=3;i<pixels.length;i+=4)coverage+=pixels[i]/255;
    return {coverage:coverage/40000,target:sample(.255,.47),opposite:sample(.85,.85)};
  },progress);
}
