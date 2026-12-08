import type {NoteStudyProps} from './note-study-types';

export function NoteStudyDaydreams({scene,id}:NoteStudyProps){
  if(scene==='paper-plane')return <>
    <path className="study-flight-path" d="M45 330q118 15 95-50t-71-13q-24 58 101 2q42-21 61-64" fill="none" stroke="#b198a2" strokeWidth="1.5" strokeDasharray="4 6"/>
    <g className="study-plane"><path d="M59 158l209-66-79 150-28-58Z" fill={`url(#${id}-paper)`} stroke="#b9a18f"/>
      <path d="M59 158l102 26 107-92-124 109Z" fill="#e5cdb9"/><path d="M144 201l45 41-28-58 107-92" fill="#c7a9a1"/>
    </g>
    <g fill="#f6ead7" opacity=".8"><ellipse cx="61" cy="113" rx="64" ry="14"/><ellipse cx="276" cy="286" rx="62" ry="18"/></g>
    <path d="M53 358q101-22 215-4" fill="none" stroke="#b3bcaa" strokeWidth="3"/>
  </>;
  if(scene==='travel-case')return <>
    <ellipse cx="164" cy="344" rx="114" ry="12" fill="#977c7b" opacity=".17"/>
    <path d="M125 167v-23q0-12 13-12h47q13 0 13 12v23" fill="none" stroke="#846b70" strokeWidth="9"/>
    <rect x="62" y="167" width="198" height="164" rx="17" fill={`url(#${id}-wood)`}/><path d="M98 169v161M222 169v161" stroke="#d2b18e" strokeWidth="10"/>
    <rect x="88" y="230" width="20" height="26" rx="3" fill="#d2b78d"/><rect x="212" y="230" width="20" height="26" rx="3" fill="#d2b78d"/>
    <g className="study-map"><path d="M117 211l27-12 27 9 28-14v74l-28 13-27-9-27 12Z" fill={`url(#${id}-paper)`}/><path d="M144 200v72M171 208v73" stroke="#c0a18e"/><path d="M128 256q19-42 54-31" stroke="#aa7c87" fill="none" strokeDasharray="3 3"/></g>
    <path d="M246 289h28l-4 26h-20Z" fill="#ead9bd"/><path d="M274 294q19-1 9 14q-5 4-12 2" fill="none" stroke="#d0bda2" strokeWidth="4"/>
    <path className="study-steam" d="M260 282q-10-14 0-25" fill="none" stroke="#eee0ca" strokeWidth="2"/>
  </>;
  if(scene==='bottle-message')return <>
    <circle cx="237" cy="110" r="21" fill="#e7d4b0"/>
    <g className="study-bottle"><path d="M139 132h40v60q42 19 42 61v71q-62 25-121 0v-71q0-42 39-61Z" fill={`url(#${id}-glass)`} stroke="#a2b8b6" strokeWidth="2"/>
      <path d="M136 128h46v20h-46Z" fill="#aa8a6f"/><path d="M126 237l55-11 18 80-55 10Z" fill={`url(#${id}-paper)`}/>
      <path d="M139 248l30-5m-28 17l30-5m-27 18l28-5" stroke="#ad8d85" strokeWidth="1.5"/>
      <path d="M114 267v48M147 157v26" stroke="#edf1db" strokeWidth="3" opacity=".6"/>
    </g>
    <path d="M0 318q77-22 160 0t160 0v82H0Z" fill={`url(#${id}-water)`} opacity=".85"/>
    <path className="study-ripples" d="M54 340q103-25 214 0M88 357q70-16 143 0" stroke="#c2ccc6" fill="none" strokeWidth="1.3"/>
  </>;
  if(scene==='blossom-arch')return <>
    <path d="M67 359V172a93 93 0 0 1 186 0v187M83 359V172a77 77 0 0 1 154 0v187" fill="none" stroke="#b39c8c" strokeWidth="4"/>
    <path d="M100 398q60-53 120 0M113 359h94" stroke="#d9c6aa" strokeWidth="14" fill="none"/>
    <g fill="#8d9c84"><path d="M62 300q-35-33-26-63q39 15 26 63M80 171q-16-44 16-66q18 36-16 66M227 130q30-32 54-11q-24 31-54 11M245 254q39-27 45 8q-27 20-45-8"/></g>
    <g className="study-arch-blossoms" fill={`url(#${id}-petal)`}>{[[68,232],[81,161],[121,107],[183,98],[236,170],[251,272],[68,330]].map(([x,y],i)=><g key={i}><circle cx={x-9} cy={y} r="11"/><circle cx={x+8} cy={y} r="11"/><circle cx={x} cy={y-9} r="11"/><circle cx={x} cy={y+7} r="11"/><circle cx={x} cy={y} r="4" fill="#e2bf7c"/></g>)}</g>
    <path className="study-falling-petal" d="M164 207q21-3 10 13q-16 7-10-13Z" fill="#d4a0aa"/>
  </>;
  if(scene==='music-box')return <>
    <ellipse className="scene-light" cx="162" cy="196" rx="105" ry="130" fill={`url(#${id}-halo)`}/>
    <ellipse cx="159" cy="348" rx="111" ry="12" fill="#181f32" opacity=".2"/>
    <path d="M66 258h188v76q-94 24-188 0Z" fill={`url(#${id}-wood)`}/><ellipse cx="160" cy="260" rx="94" ry="24" fill="#bd9d7c"/>
    <g className="study-music-lid"><path d="M71 245l8-111q81-33 162 0l8 111Z" fill={`url(#${id}-wood)`} stroke="#d1b189" strokeWidth="3"/><path d="M89 224l6-77q65-23 130 0l6 77Z" fill="#b99da1"/>
      <path d="M120 184q40-42 80 0q-40 39-80 0Z" fill="none" stroke="#ead2ad" strokeWidth="1.2"/>
    </g>
    <g className="study-music-turn" fill={`url(#${id}-metal)`}><ellipse cx="156" cy="260" rx="40" ry="12"/><path d="M131 246v-25h52v25Z"/><path d="M133 226l7 22m4-22l7 22m4-22l7 22m4-22l7 22" stroke="#f3dab1" strokeWidth="2"/></g>
    <path d="M256 292h17v24h-10" fill="none" stroke="#c6aa86" strokeWidth="4"/>
    <g className="study-music-sparks" fill="#f1d49d"><path d="M160 105l4 10 11 1-9 7 3 10-9-6-9 6 3-10-9-7 11-1Z"/><circle cx="115" cy="93" r="2"/><circle cx="219" cy="108" r="2"/></g>
  </>;
  return null;
}
