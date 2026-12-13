import type {NoteStudyProps} from './note-study-types';

export function NoteStudyEvening({scene,id}:NoteStudyProps){
  if(scene==='wind-chimes')return <>
    <path d="M160 49v45M81 142l79-48 79 48" fill="none" stroke="#ae907d" strokeWidth="2"/>
    <ellipse cx="160" cy="144" rx="82" ry="16" fill={`url(#${id}-wood)`}/>
    <g className="study-chimes" stroke="#c7ab88" strokeWidth="2"><path d="M105 147v48M140 149v30M180 149v42M216 147v28"/>
      <path d="M98 195h14v113H98ZM133 179h14v151h-14ZM173 191h14v119h-14ZM209 175h14v153h-14Z" fill={`url(#${id}-metal)`}/>
    </g>
    <path d="M160 155v124M160 290v44" stroke="#a68b7d" fill="none"/><circle cx="160" cy="284" r="11" fill="#b49a7c"/>
    <path className="study-chime-leaf" d="M160 334q-40 18 0 43q38-25 0-43Z" fill="#b38193"/><path d="M160 342v28" stroke="#d7b5b6"/>
    <path className="study-breeze" d="M37 220q30-17 46-3M239 264q31-14 52 0" fill="none" stroke="#d6c7b2" strokeWidth="2"/>
    <rect x="232" y="306" width="36" height="58" rx="7" fill="#57495a"/><rect x="236" y="312" width="28" height="44" rx="3" fill="#7d6e7e"/>
    <g className="study-hush" fill="#e7a98f"><circle cx="268" cy="304" r="6"/><circle cx="280" cy="294" r="4"/><circle cx="288" cy="285" r="2.5"/></g>
    <g className="study-mute" fill="none" stroke="#f0dcc0" strokeWidth="2" strokeLinecap="round"><path d="M243 342q0-16 7-16t7 16Z"/><path d="M247 346h6M241 324l18 22"/></g>
  </>;
  if(scene==='facing-chairs')return <>
    <path d="M159 31v83" stroke="#9f8779" strokeWidth="2"/><path d="M127 146q31-65 64 0Z" fill={`url(#${id}-metal)`}/>
    <ellipse className="study-conversation-glow" cx="160" cy="219" rx="104" ry="91" fill={`url(#${id}-halo)`}/>
    <ellipse cx="160" cy="356" rx="124" ry="12" fill="#ab918b" opacity=".15"/>
    <g stroke="#846b72" strokeWidth="5" fill="#b98e99"><path d="M55 223q-5-39 37-35v91H58Z"/><path d="M265 223q5-39-37-35v91h34Z"/>
      <path d="M58 279h64v19H58ZM198 279h64v19h-64Z"/><path d="M61 297v49M114 297v49M206 297v49M258 297v49" fill="none"/>
    </g>
    <path d="M134 270h53v9h-53ZM160 279v66" fill="#9b8273" stroke="#9b8273" strokeWidth="4"/>
    <path d="M148 266v-30h25v30" fill={`url(#${id}-glass)`}/><path d="M161 237v-24" stroke="#81947b" strokeWidth="2"/>
    <g fill={`url(#${id}-glass)`} stroke="#cdb79a"><path d="M126 256h11l-2 14h-7ZM184 256h11l-2 14h-7Z"/></g><path d="M128 262h7M186 262h7" stroke="#a8643f" strokeWidth="4"/>
    <g className="study-chair-blossom" fill="#d2a2ab"><circle cx="158" cy="205" r="9"/><circle cx="166" cy="208" r="9"/><circle cx="160" cy="215" r="9"/></g>
  </>;
  if(scene==='velvet-heart')return <>
    <ellipse cx="160" cy="342" rx="111" ry="15" fill="#9c848b" opacity=".2"/>
    <path d="M64 320l20-31 153-6 28 38q-100 32-201-1Z" fill="#d9c3ad"/>
    <g transform="rotate(-5 106 222)"><path d="M62 150h88v142H62Z" fill="#e6d6c0" stroke="#c4ae95"/>
      <path d="M106 268q-3-22 1-44M107 224q-14-4-11-17q11 0 10 15q2-16 12-14q2 12-11 16" fill="none" stroke="#a5979b" strokeWidth="1.4" strokeDasharray="5 2 3 2" opacity=".75"/>
    </g>
    <g transform="rotate(4 214 218)"><path d="M170 146h90v146h-90Z" fill={`url(#${id}-paper)`} stroke="#c4ae95"/>
      <path className="study-sketch-line" pathLength={1} d="M215 272q-6-26 0-50M215 222q-21-7-15-26q17-2 15 26q3-26 19-22q4 19-19 22M215 248q12-15 26-10M215 256q-12-12-24-6" fill="none" stroke="#7c5c6c" strokeWidth="2.2" strokeLinecap="round"/>
    </g>
    <path className="study-then-now" d="M150 214q10-12 22-4" fill="none" stroke="#b08a96" strokeWidth="1.6" strokeDasharray="3 4"/>
    <g className="study-gift-spark" stroke="#f2d8a6" strokeWidth="2"><path d="M262 136v14m-7-7h14"/></g>
  </>;
  if(scene==='reading-lamp')return <>
    <path className="study-lamp-light" d="M183 172l-72 145h195l-74-145Z" fill="#f4d79c" opacity=".25"/>
    <path d="M26 322h278v15H26Z" fill={`url(#${id}-wood)`}/>
    <path d="M190 311h70l-13-10h-45Z" fill={`url(#${id}-metal)`}/><path d="M224 302V179" stroke="#c5aa84" strokeWidth="6"/>
    <path d="M224 177q-19-15-31 3" fill="none" stroke="#ceaf85" strokeWidth="4"/>
    <path d="M185 115h72l24 77H160Z" fill="#d6b89b"/><path d="M197 119l-13 66M247 119l13 66" stroke="#ead0ad"/>
    <ellipse className="study-lamp-glow" cx="220" cy="192" rx="61" ry="9" fill="#f5deb0"/>
    <path d="M57 281q50-15 91 9l52-11v37l-52 8-91-7Z" fill={`url(#${id}-paper)`}/><path d="M148 290v34M70 294l60 5M70 304l60 5M160 297l27-7" stroke="#b89b87" fill="none"/>
    <path d="M41 322v53M288 335v40" stroke="#685765" strokeWidth="6"/>
  </>;
  if(scene==='letter-garland')return <>
    <ellipse className="scene-light" cx="159" cy="213" rx="135" ry="142" fill={`url(#${id}-halo)`} opacity=".5"/>
    <path d="M12 156q147 83 297-6M20 265q139 67 280 0" fill="none" stroke="#bda187" strokeWidth="2"/>
    <g className="study-garland">{[[59,180,-12],[158,199,3],[257,178,13],[107,286,-7],[214,285,9]].map(([x,y,angle],i)=><g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M-27 0h54v38h-54Z" fill={`url(#${id}-paper)`}/><path d="M-27 0L0 23 27 0M-27 38l20-19M27 38L7 19" fill="none" stroke="#b69a89"/>
      <path d="M0-12v18" stroke="#b9a182" strokeWidth="3"/><circle cx="0" cy="23" r="4" fill="#b58292"/>
    </g>)}</g>
    <g className="study-garland-stars" fill="#f0d7a4">{[[93,136],[213,127],[58,262],[272,246],[161,340]].map(([x,y],i)=><path key={i} d={`M${x} ${y-7}l2 5 6 2-6 2-2 5-2-5-6-2 6-2Z`}/>)}</g>
  </>;
  return null;
}
