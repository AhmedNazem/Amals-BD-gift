import type {NoteStudyProps} from './note-study-types';

export function NoteStudyTogether({scene,id}:NoteStudyProps){
  if(scene==='garden-bridge')return <>
    <path d="M0 334q89-78 154 14q73-83 166-18v70H0Z" fill="#92a08b"/>
    <path d="M109 400q13-46 46-59q29 16 52 59Z" fill={`url(#${id}-water)`}/>
    <path className="study-bridge" d="M41 311q119-116 238 0M41 284q119-116 238 0" fill="none" stroke="#d2bba0" strokeWidth="9"/>
    <g stroke="#aa9182" strokeWidth="4"><path d="M48 282v40M81 259v36M115 245v34M154 238v31M193 244v34M232 258v37M272 283v39"/></g>
    <path d="M42 311q119-116 237 0" fill="none" stroke="#8d756f" strokeWidth="2"/>
    <g className="study-bridge-thread" fill="#c28c9d"><path d="M100 198q-18-18-6-25q10-6 15 6q7-10 16-3q9 10-25 22Z"/></g>
    <path d="M52 334v-45m0 10q-24-19-25-4q5 16 25 4M269 341v-44m0 11q25-24 27-6q-7 17-27 6" stroke="#75917d" fill="#75917d" strokeWidth="3"/>
  </>;
  if(scene==='hammock')return <>
    <path d="M43 379l20-221M281 379l-25-221" stroke="#8d7466" strokeWidth="12"/>
    <path d="M66 146q-30-24-55-6M61 132q-8-38 22-59M257 145q29-38 64-27M259 126q6-35-20-58" stroke="#859a81" strokeWidth="18" fill="none" strokeLinecap="round"/>
    <path d="M65 189l26 47M257 189l-26 47" stroke="#b7987f" strokeWidth="3"/>
    <g className="study-hammock"><path d="M83 226q79 72 157 0q-24 121-80 121q-54 0-77-121Z" fill="#d5b6ad"/><path d="M83 226q79 72 157 0" fill="none" stroke="#a9818c" strokeWidth="5"/>
      <path d="M95 245q58 93 127 4M109 257q44 85 95 5M127 269q27 63 61 3" stroke="#ead7bd" fill="none" strokeWidth="2"/>
      <path d="M139 265l47-7 5 25-47 7Z" fill="#f0ddbb"/>
    </g>
    <path d="M26 382q131-25 272 0" stroke="#a5ae98" strokeWidth="4" fill="none"/>
  </>;
  if(scene==='moon-balcony')return <>
    <circle className="scene-light" cx="177" cy="134" r="95" fill={`url(#${id}-halo)`}/>
    <path className="study-moon" d="M193 87q-51 9-41 58q13 44 57 18q-61 7-16-76Z" fill="#efdab0"/>
    <path d="M28 327q133 30 265 0v32q-131 29-265 0Z" fill="#806c74"/>
    <path d="M38 266q121 33 244 0M39 274v59M281 274v59" stroke="#c3ac96" strokeWidth="5" fill="none"/>
    <g fill="none" stroke="#b8a18d" strokeWidth="2">{[65,103,141,179,217,255].map(x=><path key={x} d={`M${x} 282v60m-10-42q10-20 20 0q-10 20-20 0Z`}/>)}</g>
    <path d="M53 330l-8-44h40l-8 44" fill="#ac8b80"/><path d="M65 285v-66q-27-22-27-1q8 19 27 15m0 22q27-27 30-7q-7 21-30 16" stroke="#8d9b87" fill="#80917c" strokeWidth="3"/>
    <g className="study-stars" fill="#e8d5b0"><circle cx="79" cy="119" r="2"/><circle cx="243" cy="204" r="2"/><circle cx="226" cy="72" r="1.5"/></g>
  </>;
  if(scene==='ribbon-bouquet')return <>
    <ellipse cx="163" cy="354" rx="77" ry="10" fill="#8c7777" opacity=".12"/>
    <g stroke="#7e957b" strokeWidth="3"><path d="M157 335l-49-163M157 335l4-185M157 335l48-170M157 335l-67-93M157 335l76-117"/></g>
    <g className="study-bouquet" fill={`url(#${id}-petal)`} stroke="#b77b90" strokeWidth=".8">
      <path d="M107 187q-42-18-25-43l25 14 23-18q20 28-23 47Z"/><path d="M162 169q-44-24-22-53l22 16 22-16q22 29-22 53Z"/><path d="M208 184q-43-20-24-46l24 15 21-18q22 29-21 49Z"/>
      <circle cx="91" cy="229" r="21"/><circle cx="223" cy="222" r="22"/><circle cx="91" cy="229" r="9" fill="#efd5ad"/><circle cx="223" cy="222" r="9" fill="#efd5ad"/>
    </g>
    <path d="M91 259l67 86 73-87-69 21Z" fill={`url(#${id}-paper)`} stroke="#c1a591"/>
    <path className="study-ribbon" d="M159 316q-55-25-39-38q21-10 39 38q20-49 40-34q14 13-40 34m0 0l-21 39m21-39 19 39" fill="none" stroke="#af778b" strokeWidth="7"/>
  </>;
  if(scene==='glass-prism')return <>
    <path d="M21 188l111 28-8 10L21 210Z" fill="#fff0cf" opacity=".85"/>
    <g className="study-spectrum" opacity=".55"><path d="M185 221l135-29v18l-130 23Z" fill="#d59ba8"/><path d="M189 228l131-19v19l-130 13Z" fill="#e4c19c"/><path d="M192 237l128-7v19l-128-4Z" fill="#c3d3b0"/><path d="M192 244l128 6v18l-133-15Z" fill="#9bbec9"/><path d="M187 251l133 19v19l-140-29Z" fill="#b5a4c9"/></g>
    <ellipse cx="160" cy="330" rx="100" ry="12" fill="#998b92" opacity=".16"/>
    <path d="M160 128l-72 185h150Z" fill={`url(#${id}-glass)`} stroke="#c6d7d1" strokeWidth="2"/>
    <path d="M160 128l20 185M88 313l92-45 58 45" fill="none" stroke="#f6f0da" strokeWidth="1.2" opacity=".8"/>
    <path className="study-glass-glint" d="M151 157l-47 132" stroke="#fff7df" strokeWidth="3" opacity=".7"/>
  </>;
  return null;
}
