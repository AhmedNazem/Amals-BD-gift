export function NoteNightScene({scene,id}:{scene:string;id:string}){
  if(scene==='lantern')return <>
    <ellipse className="scene-light" cx="160" cy="217" rx="139" ry="155" fill={`url(#${id}-halo)`}/>
    <path d="M114 336Q158 331 206 338L240 400H71Z" fill="#565867"/>
    <g className="scene-lantern" stroke="#bca17f" strokeWidth="2" strokeLinejoin="round">
      <path d="M143 125v-18a17 17 0 0 1 34 0v18" fill="none"/><path d="M112 159l31-35h34l31 35Z" fill="#7a706e"/>
      <path d="M119 163h82l-6 124h-70Z" fill={`url(#${id}-door)`}/><path d="M119 163h82M160 163v121M125 284h70l10 15h-90Z" fill="#88716a"/>
      <path d="M137 270v-46q6-6 13 0v46" fill="#eee0bd" stroke="none"/>
      <path className="scene-flame" d="M144 225q-15-13 0-32q11 20 0 32Z" fill="#ffedbe" stroke="none"/>
      <path d="M127 171l-4 98" stroke="#fff7df" opacity=".55"/>
    </g>
    <g className="scene-sparks" fill="#ebcd9d"><circle cx="77" cy="203" r="1.5"/><circle cx="240" cy="147" r="2"/><circle cx="215" cy="260" r="1"/><circle cx="97" cy="114" r="1"/></g>
  </>;
  if(scene==='tide')return <>
    <g className="scene-light"><circle cx="203" cy="118" r="95" fill={`url(#${id}-halo)`}/><circle cx="203" cy="118" r="25" fill="#f0ddbb"/></g>
    <path d="M0 240Q86 215 170 238T320 229V400H0Z" fill="#7b8a98"/>
    <path className="scene-middle" d="M-20 274Q53 239 145 267T340 251V400H-20Z" fill="#5d7485"/>
    <path className="scene-front" d="M-20 316Q81 271 172 308T340 297V400H-20Z" fill="#40576d"/>
    <g className="scene-water" fill="none" stroke="#c3c7c0" strokeWidth="1.2" opacity=".7"><path d="M174 245h55m-66 9h79m-90 11h102m-110 13h112M29 315q46-14 84 0M163 350q54-14 112 0M16 376q60-12 108 0"/></g>
    <path d="M-5 400v-56q22 12 43 56M290 400q7-64 35-73v73" fill="#303d55"/>
  </>;
  return <>
    <ellipse className="scene-light" cx="158" cy="182" rx="130" ry="125" fill={`url(#${id}-halo)`} opacity=".5"/>
    <path className="scene-constellation" d="M77 234l37-84l66 24l58-66M114 150l43-48l81 6M180 174l26 83" fill="none" stroke="#d4bfa4" strokeWidth="1"/>
    <g className="scene-sparks" fill="#f3dfb7">{[[77,234],[114,150],[180,174],[238,108],[157,102],[206,257]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r={i===2?5:3}/><path d={`M${x-8} ${y}h16M${x} ${y-8}v16`} stroke="#ddc3a0" strokeWidth=".6"/></g>)}</g>
    <g fill="#d3ccbd" opacity=".5">{[[48,112],[70,172],[271,201],[138,264],[243,305],[161,64],[46,293]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="1"/>)}</g>
    <path className="scene-middle" d="M-20 354Q72 298 162 340T340 316V410H-20Z" fill="#414c67"/>
    <path className="scene-front" d="M-20 384Q70 333 170 375T340 350V410H-20Z" fill="#2b344c"/>
  </>;
}
