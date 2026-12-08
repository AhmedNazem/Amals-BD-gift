import { createRenderer } from './renderer.mjs';
const clamp = value => Math.max(0,Math.min(1,value));
export function createIntroMotion() {
  const root=document.querySelector('.intro-motion'),frame=root.querySelector('.intro-frame'),art=root.querySelector('.intro-art');
  const buttons=[...root.querySelectorAll('[data-phase]')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let renderer=null,progress=1,visible=false,pointerFrame=0,active=-1;
  function paint(value) {
    progress=clamp(value);
    if(visible)renderer?.render(progress);
    root.style.setProperty('--intro-progress',String(progress));
    const next=progress<.32?0:progress<.76?1:2;
    if(next!==active){active=next;buttons.forEach((button,index)=>button.setAttribute('aria-pressed',String(index===active)));}
  }
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;root.classList.toggle('is-visible',visible);
    if(visible)paint(progress);
  });
  observer.observe(root);
  buttons.forEach(button=>button.addEventListener('click',()=>window.revealReview?.seek(Number(button.dataset.phase))));
  frame.addEventListener('pointermove',event=>{
    if(reduced.matches||event.pointerType!=='mouse')return;
    const box=frame.getBoundingClientRect(),x=clamp((event.clientX-box.left)/box.width)-.5,y=clamp((event.clientY-box.top)/box.height)-.5;
    cancelAnimationFrame(pointerFrame);pointerFrame=requestAnimationFrame(()=>{
      root.style.setProperty('--tilt-x',`${-y*5}deg`);root.style.setProperty('--tilt-y',`${x*7}deg`);
    });
  });
  function reset(){cancelAnimationFrame(pointerFrame);root.style.setProperty('--tilt-x','0deg');root.style.setProperty('--tilt-y','0deg');}
  frame.addEventListener('pointerleave',reset);reduced.addEventListener('change',reset);
  return {
    render:paint,
    prepare(work,study){art.style.setProperty('--ratio',String(work.ratio));renderer=createRenderer(art,work,study,'intro-');buttons.forEach(button=>{button.disabled=false;});paint(progress);},
  };
}
