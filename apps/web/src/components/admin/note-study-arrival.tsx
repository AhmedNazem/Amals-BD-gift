import type {NoteStudyProps} from './note-study-types';

export function NoteStudyArrival({scene,id}:NoteStudyProps){
  if(scene==='sunlit-letter')return <>
    <circle className="study-sun" cx="160" cy="158" r="43" fill="#efd09c"/>
    <g className="study-rays" stroke="#f6dfb4" strokeWidth="2"><path d="M160 87v-18M210 105l13-13M230 156h18M110 105L97 92M90 156H72"/></g>
    <ellipse cx="160" cy="344" rx="108" ry="10" fill="#6d5969" opacity=".13"/>
    <path d="M57 218l103-65 103 65v116H57Z" fill="#ceb09a"/>
    <g className="study-paper"><path d="M82 172l149 7-7 133-149-7Z" fill={`url(#${id}-paper)`}/><path d="M103 209q45-14 95 4M102 226q31-8 75 2M100 244h69" fill="none" stroke="#ac8b89" strokeWidth="2"/></g>
    <path d="M57 218l103 69 103-69v116H57Z" fill="#e3c8af"/>
    <path d="M57 334l103-77 103 77M57 218l103 69 103-69" fill="none" stroke="#b59686" strokeWidth="1"/>
    <circle cx="160" cy="284" r="12" fill="#a26976"/><path d="M154 283q0-6 6-2q6-4 6 2l-6 7Z" fill="#e4bfc1"/>
  </>;
  if(scene==='rose-tea')return <>
    <ellipse cx="156" cy="322" rx="111" ry="15" fill="#b9a4a2"/>
    <ellipse cx="150" cy="311" rx="91" ry="11" fill={`url(#${id}-paper)`}/>
    <path d="M217 226q61-5 36 42q-12 18-42 12" fill="none" stroke="#b18f84" strokeWidth="11"/>
    <path d="M74 224h151l-15 64q-8 30-58 30t-65-30Z" fill={`url(#${id}-paper)`}/>
    <ellipse cx="150" cy="224" rx="76" ry="15" fill="#c3a48a"/><ellipse cx="150" cy="223" rx="65" ry="10" fill="#8a6556"/>
    <g className="study-steam" fill="none" stroke="#f5e3d0" strokeWidth="3"><path d="M127 203q-20-22 0-41t0-40M165 199q18-24-1-43t0-43"/></g>
    <path d="M72 299q-28-43-25-93" fill="none" stroke="#819183" strokeWidth="3"/>
    <path d="M49 253q-27-23-27-3q6 21 27 3M48 234q23-28 31-9q-1 17-31 9" fill="#8a9b87"/>
    <g className="study-rose" fill={`url(#${id}-petal)`}><circle cx="47" cy="197" r="22"/><path d="M34 194q12-19 25-2q-1 20-19 12q-13-7 2-13q15-1 9 10" stroke="#a36f7d" fill="none" strokeWidth="1.4"/></g>
  </>;
  if(scene==='conversation-book')return <>
    <ellipse cx="162" cy="333" rx="119" ry="13" fill="#80747b" opacity=".15"/>
    <path d="M41 231l116-28 119 35-4 88-115-16-112 13Z" fill="#786674"/>
    <g className="study-book"><path d="M48 217q60-17 109 11q51-28 112-7v93q-57-19-112-2q-51-22-109-3Z" fill={`url(#${id}-paper)`}/>
      <path d="M157 228v84M66 246q30-7 60 6M66 262q22-4 44 4M66 278q30-6 58 6" fill="none" stroke="#b59c91" strokeWidth="1.6"/>
      <path d="M148 226v-32l13 8 13-8v33" fill="#bd8791"/>
    </g>
    <path className="study-sketch-line" pathLength={1} d="M214 300q-5-20 0-40M214 260q-17-6-12-21q13-2 12 21q2-21 15-18q3 15-15 18M214 282q10-12 21-8" fill="none" stroke="#7c6472" strokeWidth="1.8" strokeLinecap="round"/>
    <g transform="translate(236 274)"><g className="study-pencil"><path d="M0 0l5-15 42-44 10 10-42 44Z" fill="#d7a46b"/><path d="M0 0l5-15 10 10Z" fill="#f0d9b5"/><path d="M0 0l2-6 4 4Z" fill="#5d5060"/><path d="M47-59l10 10 6-6-10-10Z" fill="#c48b97"/></g></g>
  </>;
  if(scene==='umbrella-bench')return <>
    <path d="M36 345q124-41 248 0" fill="none" stroke="#d7c4b0" strokeWidth="12"/>
    <g stroke="#695d66" strokeWidth="4"><path d="M86 288v51M231 288v51M77 280h164M81 267h156M86 254h145"/></g>
    <path d="M162 126v180q0 15 15 15t15-15" fill="none" stroke={`url(#${id}-metal)`} strokeWidth="4"/>
    <g className="study-umbrella"><path d="M54 168q107-129 214 0q-27-20-53 0q-27-20-53 0q-27-20-54 0q-27-20-54 0Z" fill="#a77f8d"/>
      <path d="M162 109q-56 25-54 59M162 109q57 25 53 59M162 109v59" fill="none" stroke="#d9b8bc"/>
    </g>
    <g className="study-rain" stroke="#c3d0d0" strokeWidth="2"><path d="M43 186l-8 20M279 187l-8 20M45 233l-8 20M280 244l-8 20M55 116l-8 20M256 100l-8 20"/></g>
    <path d="M124 273v-21q8-7 17 0v21" fill="#e4c399"/>
  </>;
  if(scene==='lily-pond')return <>
    <circle cx="223" cy="119" r="24" fill="#f1ddbd"/><ellipse className="scene-light" cx="223" cy="135" rx="80" ry="90" fill={`url(#${id}-halo)`}/>
    <path d="M0 275q83-22 160 0t160 0v125H0Z" fill={`url(#${id}-water)`}/>
    <g className="study-ripples" fill="none" stroke="#d9d3bf" strokeWidth="1"><ellipse cx="149" cy="288" rx="75" ry="14"/><ellipse cx="149" cy="288" rx="110" ry="25"/></g>
    <path d="M92 289q44-35 100 0q-35 30-100 0Z" fill="#728e83"/>
    <g className="study-lily" fill={`url(#${id}-petal)`}><path d="M151 281q-47-5-37-34q36 3 37 34M151 281q47-5 37-34q-36 3-37 34M151 281q-27-25 0-52q27 27 0 52"/></g>
    <path d="M44 353v-72q-23-35-15-61M54 361v-57q28-40 25-67" stroke="#9dad9b" strokeWidth="3" fill="none"/>
  </>;
  return null;
}
