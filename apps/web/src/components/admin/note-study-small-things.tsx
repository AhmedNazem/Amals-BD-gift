import type {NoteStudyProps} from './note-study-types';

export function NoteStudySmallThings({scene,id}:NoteStudyProps){
  if(scene==='ribbon-parcel')return <>
    <ellipse cx="150" cy="330" rx="104" ry="12" fill="#8c6b77" opacity=".17"/>
    <clipPath id={`${id}-lens`}><circle cx="176" cy="178" r="31"/></clipPath>
    <path d="M56 116h184v196H56Z" fill={`url(#${id}-wood)`}/><path d="M68 128h160v172H68Z" fill="#ead6c0"/>
    <circle cx="104" cy="168" r="14" fill="#f3cf98"/><path d="M68 252q40-40 82-14q38-26 78 6v56H68Z" fill="#93a48d"/><path d="M68 276q50-18 92 0t68-4v28H68Z" fill="#b98394"/>
    <path d="M171 178l5 3 5-3" fill="none" stroke="#6f5d68" strokeWidth="1.2"/>
    <g className="study-lens"><g clipPath={`url(#${id}-lens)`}><circle cx="176" cy="178" r="31" fill="#efe0cc"/>
        <g className="study-lens-detail" fill="none" stroke="#6f5d68" strokeWidth="2.6" strokeLinecap="round"><path d="M161 180q8-9 15 2q7-11 15-2"/><circle cx="176" cy="184" r="2" fill="#c48b5f" stroke="none"/></g>
      </g>
      <circle cx="176" cy="178" r="31" fill="none" stroke={`url(#${id}-metal)`} strokeWidth="7"/><path d="M198 200l38 38" stroke="#5b4c5c" strokeWidth="11" strokeLinecap="round"/>
      <path d="M160 160q8-7 18-7" fill="none" stroke="#fff6e6" strokeWidth="2" opacity=".7"/>
    </g>
    <g className="study-gift-spark" stroke="#f2d8a6" strokeWidth="2"><path d="M224 140v14m-7-7h14M142 146v10m-5-5h10"/></g>
  </>;
  if(scene==='songbird')return <>
    <path d="M17 338q113-89 287-62" fill="none" stroke="#8b766b" strokeWidth="9" strokeLinecap="round"/>
    <g fill="#839780"><path d="M80 302q-49-33-45-8q15 21 45 8M226 279q29-39 43-18q-5 19-43 18M264 278q26 32 37 13q-8-14-37-13"/></g>
    <path d="M160 272l-6 21M180 273l-3 18" stroke="#a58066" strokeWidth="3"/>
    <g className="study-bird"><path d="M111 245q15-47 49-41q26-35 47-9q13 14 5 34q-19 58-70 44l-43 10 18-27Z" fill="#9e7e88"/>
      <path d="M121 239q31-20 57 11q-29 27-57-11Z" fill="#d2afaa"/><path d="M209 210l24 6-24 7Z" fill="#d5b27a"/>
      <circle cx="195" cy="207" r="3" fill="#4d414e"/><path d="M160 204q25 15 15 46" fill="none" stroke="#ead8c1"/>
    </g>
    <g className="study-song" fill="#9b7888"><path d="M230 176v-47l31-7v40h-5v-31l-21 5v39Z"/><ellipse cx="225" cy="176" rx="10" ry="7"/><ellipse cx="251" cy="165" rx="10" ry="7"/></g>
  </>;
  if(scene==='candle-paper')return <>
    <ellipse className="scene-light" cx="153" cy="193" rx="121" ry="144" fill={`url(#${id}-halo)`}/>
    <path d="M37 321h245v14H37Z" fill={`url(#${id}-wood)`}/><path d="M62 335v55M260 335v55" stroke="#62535c" strokeWidth="6"/>
    <path d="M137 279l111-14 21 51-113 4Z" fill={`url(#${id}-paper)`}/><path className="study-writing" d="M159 287l68-9m-62 20l72-10M173 308l38-5" fill="none" stroke="#a58b86" strokeWidth="1.5"/>
    <path d="M85 312h52l-9-17H94Z" fill={`url(#${id}-metal)`}/><path d="M104 295v-57h14v57" fill="#bda17d"/>
    <path d="M89 239h44v-82H89Z" fill="#f0dfbd"/><path d="M89 177q10-11 14 7t9-4t21-7" fill="none" stroke="#d0b895" strokeWidth="4"/>
    <path className="study-flame" d="M111 157q-22-17 0-43q20 29 0 43Z" fill="#ffe6a5"/><path d="M111 157v-7" stroke="#6b5261" strokeWidth="2"/>
    <path d="M253 283l16 30" stroke="#8d6e78" strokeWidth="4"/>
  </>;
  if(scene==='warm-doorway')return <>
    <path d="M75 352V139a85 85 0 0 1 170 0v213Z" fill="#665765" stroke="#ab9084" strokeWidth="9"/>
    <path className="study-door-light" d="M90 345V140a70 70 0 0 1 140 0v205Z" fill={`url(#${id}-door)`}/>
    <path d="M92 348l137-2 68 54H25Z" fill="#e9cf9d" opacity=".3"/>
    <g className="study-door"><path d="M94 116l94 25v204l-94 3Z" fill={`url(#${id}-wood)`}/><path d="M110 147l60 14v66l-60-7Zm0 93l60 4v72l-60 6Z" fill="none" stroke="#a98d80"/><circle cx="173" cy="238" r="5" fill="#dec598"/></g>
    <path d="M42 341h40l-5 37H48Z" fill="#a1837d"/><path d="M62 344v-58m0 28q-31-30-29-7q8 18 29 7m0-18q30-30 32-9q-7 20-32 9" stroke="#8fa08b" strokeWidth="3" fill="#81927f"/>
    <path d="M117 360h115" stroke="#d4bca2" strokeWidth="5"/>
  </>;
  if(scene==='telescope')return <>
    <g className="study-telescope-star" fill="#f2dbaa"><path d="M229 98l6 17 18 1-14 11 4 18-14-11-15 11 5-18-14-11 18-1Z"/><circle cx="79" cy="122" r="2"/><circle cx="124" cy="78" r="1.5"/></g>
    <ellipse cx="158" cy="356" rx="103" ry="11" fill="#191f35" opacity=".25"/>
    <path d="M157 239l-57 112M157 239l63 112M157 239v116" stroke="#b4a09a" strokeWidth="5"/>
    <circle cx="157" cy="239" r="13" fill="#897e8a"/>
    <g className="study-telescope"><path d="M88 217l120-59 15 34-120 58Z" fill={`url(#${id}-metal)`}/><path d="M196 155l18-8 22 47-18 8Z" fill="#d1ba91"/>
      <path d="M82 219l14-7 15 31-14 7Z" fill="#65566d"/><ellipse cx="225" cy="171" rx="10" ry="23" transform="rotate(-25 225 171)" fill="#8fa7b0" stroke="#e3cda3" strokeWidth="3"/>
      <path d="M113 216l83-40" stroke="#f4dfb7" opacity=".6" strokeWidth="2"/>
    </g>
  </>;
  return null;
}
