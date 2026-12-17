import {type CSSProperties} from 'react';
import {arrangement, type Bouquet} from './bouquet-catalog';

type Props = {kind:Bouquet; id:string};

function Pollen({kind,id}:{kind:Bouquet;id:string}){
  const {eye}=arrangement(kind);
  const dark=['anemone','poppy','sunflower'].includes(kind);
  return <g className="bouquet-pollen">
    <circle r={eye} fill={dark?'#3d1c32':`url(#${id}amber)`}/>
    {Array.from({length:kind==='sunflower'?102:36},(_,i)=>{
      const r=eye*Math.sqrt((i+2)/(kind==='sunflower'?103:37)),angle=i*2.4;
      return <circle key={i} cx={r*Math.sin(angle)} cy={r*Math.cos(angle)} r={eye*.076}
        fill={dark?(i%3?'#814546':'#261329'):(i%3?'#fcec91':'#cc7930')}/>;
    })}
    {Array.from({length:23},(_,i)=>{
      const r=eye+(i%3)*2+3;
      return <g key={i} transform={`rotate(${i*360/23})`}>
        <path d={`M0 -${eye-1}l2 -${r-eye+1}`} stroke={dark?'#563041':'#bd733c'} strokeWidth="1.2"/>
        <ellipse cx="2" cy={-r} rx="1.65" ry="2.35" fill={kind==='poppy'?'#392232':'#ffd785'}/>
      </g>;
    })}
  </g>;
}

export function FlowerDefs({kind,id}:Props){
  const {colors:[rim,light,middle,base],petal}=arrangement(kind);
  return <defs>
    <linearGradient id={id+'color'} x1=".35" x2=".58" y2="1">
      <stop stopColor={rim}/><stop offset=".23" stopColor={light}/>
      <stop offset=".65" stopColor={middle}/><stop offset="1" stopColor={base}/>
    </linearGradient>
    <linearGradient id={id+'fold'}>
      <stop stopColor="#fff5d5" stopOpacity=".6"/><stop offset=".38" stopColor={rim} stopOpacity="0"/>
      <stop offset=".74" stopColor={base} stopOpacity=".18"/><stop offset=".94" stopColor={rim} stopOpacity=".46"/>
    </linearGradient>
    <clipPath id={id+'clip'}><path d={petal}/></clipPath>
    <g id={id+'blade'}>
      <path d={petal} fill={`url(#${id}color)`} stroke={base} strokeOpacity=".16" strokeWidth=".8"/>
      <g clipPath={`url(#${id}clip)`}>
        <path d="M-78 5V-108H74V5Z" fill={`url(#${id}fold)`}/>
        <path d="M0 4Q-66-77-19-108Q-45-54 0 4M0 4C52-36 13-68 55-110Q35-42 0 4"
          fill={base} opacity=".14"/>
        <path d="M-1 0Q-15-30-8-100M1-8Q14-64 5-87M3-19Q49-85 20-98M-4-7Q-38-58-30-93"
          fill="none" stroke={rim} strokeWidth="1.4" opacity=".46"/>
        <path d={petal} fill="none" stroke={rim} strokeWidth="4" opacity=".56"/>
      </g>
    </g>
    {kind!=='tulip' && <g id={id+'eye'}><Pollen kind={kind} id={id}/></g>}
  </defs>;
}

function Tulip({id}:{id:string}){
  return <>
    <path d="M0 0C-56-20-34-66 6-94Q59-23 0 0" fill={`url(#${id}color)`}/>
    {[-1,1].map(side=><g key={side} transform={`scale(${side} 1)`}>
      <g className="bouquet-tulip"><use href={'#'+id+'blade'}/></g>
    </g>)}
    <path d="M-4 2Q-47-16 29-75Q42-10-4 2" fill={`url(#${id}color)`}/>
    <path d="M-7-1Q-22-29 29-75Q-9-30-7-1" fill="#fffcd5" opacity=".56"/>
  </>;
}

export function FlowerHeads({kind,id}:Props){
  const {heads,rings}=arrangement(kind);
  return heads.map(([x,y,s,tilt,ratio],i)=>
    <g key={i} transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s} ${s*ratio})`}
      style={{'--start':`${100+i*68}ms`} as CSSProperties}>
      <g className="bouquet-head">
        {kind==='tulip'?<Tulip id={id}/>:<>
          {rings.map(([count,length,width,twist],j)=>Array.from({length:count},(_,n)=>{
            const angle=360*n/count+twist+i*11+Math.sin(n*3.2)*4;
            const size=length*(1+Math.sin(n*13+i*7)*.052);
            return <g key={n} transform={`rotate(${angle}) scale(${width} ${size})`}>
              <g className="bouquet-part" style={{'--lag':`${j*98+32*(n%4)}ms`} as CSSProperties}>
                <use href={'#'+id+'blade'}/>
              </g>
            </g>;
          }))}
          <use href={'#'+id+'eye'}/>
        </>}
      </g>
    </g>);
}
