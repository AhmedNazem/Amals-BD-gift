import { useId, type CSSProperties } from 'react';
import { BloomVase } from './bloom-vase';

// Each whorl opens out from a cupped bud. Its local origin is the narrow base of a petal.
const whorls = [
  { count: 11, length: 1.22, width: 1.24, angle: 0, depth: 0 },
  { count: 9, length: .92, width: 1.05, angle: 21, depth: .14 },
  { count: 7, length: .66, width: .82, angle: 5, depth: .26 },
  { count: 5, length: .41, width: .62, angle: 34, depth: .36 },
];
const petals = whorls.flatMap(({ count, length, width, angle, depth }, ring) =>
  Array.from({ length: count }, (_, i) => {
    const turn = angle + 360 * i / count;
    const x = Math.sin(turn * Math.PI / 180);
    const y = -Math.cos(turn * Math.PI / 180);
    // Take the short route around the bud when unfolding the left-hand side.
    const end = turn > 180 ? turn - 360 : turn;
    return { ring, y, style: {
      '--lag': depth, '--span': 1 / (1 - depth),
      '--curl': (x * 22 + 6) + 'deg', '--turn': (end - x * 22 - 6) + 'deg',
      '--length': length * (1 + .055 * Math.sin(17 * i)), '--width': width,
      '--height': (.86 - y * .19) * (1 - ring * .085),
      '--base': (95 - ring * 24) + 'px', '--offset': x * (18 - ring * 4) + 'px',
    } as CSSProperties };
  }).sort((a,b) => a.y - b.y)
);

const colors = [
  ['#fff2df','#ffb5bd','#dd6984','#8a294d'],
  ['#ffe0ce','#ff99a9','#ce446b','#862346'],
  ['#ffd9bc','#ff91a3','#cc3c62','#7c193c'],
  ['#ffcb9f','#f87387','#b42f52','#6e1832'],
];

export function BloomRose() {
  const id = useId();
  return <svg className="bloom-rose" viewBox="0 0 440 510" aria-hidden="true">
    <defs>
      {colors.map(([rim,light,shade,base],i)=>
        <linearGradient key={rim} id={id+i} x1=".3" x2=".6" y2="1">
          <stop stopColor={rim}/><stop offset=".23" stopColor={light}/>
          <stop offset=".63" stopColor={shade}/><stop offset="1" stopColor={base}/>
        </linearGradient>)}
      <linearGradient id={id+'fold'}>
        <stop stopColor="#fff9dd" stopOpacity=".48"/><stop offset=".44" stopColor="#fff8da" stopOpacity="0"/>
        <stop offset="1" stopColor="#8c153c" stopOpacity=".32"/>
      </linearGradient>
      <g id={id+'petal'}>
        <path d="M0 4C-13-22-67-50-58-102Q-54-129-22-130C-7-130-10-121 4-126C42-140 76-111 53-69Q40-42 0 4Z"/>
        <path fill={`url(#${id}fold)`} d="M0 4C-32-50-68-54-58-102Q-39-117-32-94Q-8-42 0 4M0 4Q57-88 18-129C75-127 83-69 0 4"/>
        <path fill="#fff6de" opacity=".54" d="M-56-107Q-51-131-21-130C-9-130-9-122 4-126Q32-135 50-117Q31-129 6-119C-14-112-20-140-56-107"/>
        <path fill="none" stroke="#fff1ce" strokeWidth=".85" opacity=".34" d="M-1-12Q-9-57-37-100M-4-25Q-8-77-2-97M-3-34Q9-70 23-85"/>
      </g>
    </defs>
    <BloomVase id={id}/>
    <g transform="translate(220 142) scale(1 .77)">
      {petals.map(({ring,style},i)=><g key={i} className="bloom-petal" style={style}>
        <use href={'#'+id+'petal'} fill={`url(#${id}${ring})`}/>
      </g>)}
      <g className="bloom-pollen">
        <ellipse rx="23" ry="22" fill="#892637"/>
        {Array.from({length:37},(_,i)=>{
          const r=4+Math.sqrt(i)*3.5;
          return <ellipse key={i} cx={Math.sin(i*2.4)*r} cy={Math.cos(i*2.4)*r}
            rx="2.2" ry="3" fill={i%3?'#ffd67e':'#fff3bf'}/>;
        })}
      </g>
    </g>
  </svg>;
}
