/** Individual layers stay separate so motion can answer the meaning of each note. */
export function NoteLandScene({scene,id}:{scene:string;id:string}){
  if(scene==='dawn')return <>
    <g className="scene-light"><circle cx="168" cy="196" r="99" fill={`url(#${id}-halo)`}/><circle cx="168" cy="196" r="38" fill="#f8d8a3"/></g>
    <path d="M0 273Q65 159 140 234T320 223V400H0Z" fill="#c5b5ad"/>
    <path className="scene-middle" d="M-25 302Q70 213 158 266T345 240V405H-25Z" fill="#928f98"/>
    <path className="scene-front" d="M-22 338Q73 266 172 312T346 302V405H-22Z" fill="#52596c"/>
    <path d="M133 400Q174 348 155 310Q137 276 174 273" fill="none" stroke="#e6ceb3" strokeWidth="5" opacity=".6"/>
    <g className="scene-flight" fill="none" stroke="#665968" strokeWidth="1.5"><path d="M76 142q8-8 16 0q8-8 16 0M222 112q6-6 12 0q6-6 12 0"/></g>
  </>;
  if(scene==='steps')return <>
    <ellipse className="scene-light" cx="187" cy="153" rx="110" ry="148" fill={`url(#${id}-halo)`}/>
    <path d="M142 212V111a45 45 0 0 1 90 0v101" fill="#74636d" stroke="#cfb8a1" strokeWidth="7"/>
    <path className="scene-light" d="M151 209V112a36 36 0 0 1 72 0v97Z" fill={`url(#${id}-door)`}/>
    <path d="M158 200l-20 27h93l-7-27M138 227l-30 33h131l-8-33M108 260l-39 40h183l-13-40M69 300l-48 49h254l-23-49M21 349l-42 51h327l-31-51" fill="#b2a3a1" stroke="#e3d3bd" strokeWidth="1.5"/>
    <g className="scene-middle" fill="none" stroke="#7f767e" strokeWidth="1"><path d="M138 238h93M107 273h132M68 316h184M20 370h255"/></g>
    <path className="scene-front" d="M-12 404V308q33 28 27 96M288 404q-12-52 45-89v89" fill="#6a6c79"/>
  </>;
  return <>
    <path d="M-25 239Q66 179 170 242T345 225V405H-25Z" fill="#b3b1ad"/>
    <path className="scene-middle" d="M-24 320Q84 241 202 293T345 258V405H-24Z" fill="#7f9290"/>
    <path d="M189 400Q161 334 193 299Q207 282 183 265" stroke="#d0c9b3" strokeWidth="11" fill="none"/>
    <g className="scene-front" stroke="#595f63" strokeWidth="5" fill="none"><path d="M69 404Q101 233 73 100M86 242Q124 192 151 184M86 188Q49 156 19 158"/></g>
    <g className="scene-canopy" fill="#718779"><ellipse cx="37" cy="125" rx="83" ry="59"/><ellipse cx="111" cy="92" rx="74" ry="61"/><ellipse cx="148" cy="148" rx="68" ry="45"/></g>
    <g className="scene-canopy" fill="#aab59b" opacity=".7"><ellipse cx="49" cy="93" rx="51" ry="28"/><ellipse cx="125" cy="83" rx="43" ry="25"/></g>
    <g className="scene-rain" stroke="#dbe2da" strokeWidth="1.5" opacity=".6"><path d="M226 112l-9 20M254 142l-9 20M279 99l-9 20M247 194l-9 20M297 218l-9 20M212 244l-9 20"/></g>
  </>;
}
