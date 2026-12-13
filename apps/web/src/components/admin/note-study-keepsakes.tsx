import type {NoteStudyProps} from './note-study-types';

export function NoteStudyKeepsakes({scene,id}:NoteStudyProps){
  if(scene==='keepsake-locket')return <>
    <ellipse className="scene-light" cx="162" cy="235" rx="120" ry="140" fill={`url(#${id}-halo)`}/>
    <clipPath id={`${id}-photo`}><ellipse cx="188" cy="258" rx="41" ry="55"/></clipPath>
    <path d="M73 61q-10 90 82 130M249 61q10 90-82 130" fill="none" stroke={`url(#${id}-metal)`} strokeWidth="3" strokeDasharray="3 3"/>
    <circle cx="161" cy="189" r="9" fill="none" stroke="#d5ba91" strokeWidth="4"/>
    <g className="study-locket"><ellipse cx="111" cy="258" rx="47" ry="65" fill={`url(#${id}-metal)`}/><ellipse cx="111" cy="258" rx="38" ry="55" fill="#9a8290"/>
      <ellipse cx="188" cy="258" rx="51" ry="65" fill={`url(#${id}-metal)`}/>
      <g clipPath={`url(#${id}-photo)`}><path d="M140 200h100v120H140Z" fill="#ecd3bf"/><circle cx="202" cy="240" r="9" fill="#f3c98c"/>
        <path d="M140 284q22-26 46-10q20-16 54 4v42H140Z" fill="#8fa08a"/><path d="M140 300q30-14 58-2t42 0v22H140Z" fill="#b98394"/>
      </g>
      <path d="M141 231v53" stroke="#a98e79" strokeWidth="5"/><path d="M91 235q28-19 34 9M86 274q28 25 44-1" fill="none" stroke="#d4bfa6"/>
    </g>
    <g className="scene-sparks" fill="#f8e6c3"><circle cx="67" cy="203" r="2"/><circle cx="260" cy="272" r="2"/><circle cx="220" cy="165" r="1.5"/></g>
  </>;
  if(scene==='drifting-kite')return <>
    <g fill="#f9eddb" opacity=".7"><ellipse cx="76" cy="155" rx="65" ry="18"/><ellipse cx="260" cy="250" rx="75" ry="18"/></g>
    <path d="M25 360q66-20 126 0t160 0v50H25Z" fill="#a2ac9e"/>
    <g className="study-kite"><path d="M165 94l63 71-46 91-67-66Z" fill="#bb8795"/><path d="M165 94l17 162M115 190l113-25" stroke="#f1d7c8" strokeWidth="2"/>
      <path d="M182 256q-55 27-20 58t-25 48" fill="none" stroke="#8d7780" strokeWidth="1.5"/>
      <path d="M171 285l-19-9 1 15 18-6 14 14 4-17-18 3M164 327l-16-4 3 14 13-10 14 8-1-15-13 7" fill="#e1b39b"/>
    </g>
    <path d="M66 322q13-12 26 0q13-12 26 0" stroke="#7f8088" fill="none" strokeWidth="1.5"/>
  </>;
  if(scene==='fountain-letter')return <>
    <ellipse cx="161" cy="334" rx="115" ry="13" fill="#8f7d7e" opacity=".15"/>
    <path d="M68 143l171 19-12 166-171-19Z" fill={`url(#${id}-paper)`} stroke="#bca58c"/>
    <g className="study-writing" fill="none" stroke="#8b6979" strokeWidth="1.7"><path d="M87 202q23-16 37 2t34 0t42 5M85 223q22-11 35 4t36-1t39 5M83 246q34-8 53 5M83 274q10 12 22 0t25 6"/></g>
    <g className="study-pen"><path d="M195 93l25 11-55 142-24 23 1-34Z" fill="#514b60"/><path d="M195 93l25 11-8 21-25-11Z" fill={`url(#${id}-metal)`}/>
      <path d="M142 235l23 11-24 23Z" fill={`url(#${id}-metal)`}/><path d="M150 248l-9 21" stroke="#735e69"/>
    </g>
    <path d="M252 290v-23q15-11 28 0v23q-15 10-28 0Z" fill="#646476"/><ellipse cx="266" cy="265" rx="15" ry="5" fill="#d2bda1"/>
  </>;
  if(scene==='opening-flower')return <>
    <ellipse cx="163" cy="354" rx="81" ry="9" fill="#819083" opacity=".18"/>
    <path d="M160 351q15-72 0-139" fill="none" stroke="#718f7d" strokeWidth="5"/>
    <path className="study-leaf" d="M167 299q-69 4-76-45q60-5 76 45M165 327q69-3 70-51q-56 0-70 51" fill="#879e86"/>
    <g className="study-bloom" fill={`url(#${id}-petal)`} stroke="#b77d90" strokeWidth=".7">
      <ellipse cx="160" cy="160" rx="27" ry="55"/><ellipse cx="124" cy="186" rx="27" ry="55" transform="rotate(-60 124 186)"/>
      <ellipse cx="196" cy="186" rx="27" ry="55" transform="rotate(60 196 186)"/><ellipse cx="137" cy="219" rx="27" ry="44" transform="rotate(-145 137 219)"/><ellipse cx="182" cy="219" rx="27" ry="44" transform="rotate(145 182 219)"/>
    </g>
    <circle className="study-pollen" cx="160" cy="195" r="17" fill="#d9b271"/><g fill="#fae2aa"><circle cx="155" cy="189" r="2"/><circle cx="167" cy="194" r="2"/><circle cx="156" cy="201" r="2"/></g>
  </>;
  if(scene==='curtain-window')return <>
    <path d="M63 326V132a97 97 0 0 1 194 0v194Z" fill="#8d7b79"/><path d="M72 316V134a88 88 0 0 1 176 0v182Z" fill="#bdcfcd"/>
    <circle cx="200" cy="141" r="29" fill="#f5d5a0"/><path d="M74 266q77-59 173 0v50H74Z" fill="#a6b39d"/>
    <path d="M160 47v273M71 205h177M58 327h204" stroke="#e4ccb0" strokeWidth="7"/>
    <g className="study-curtain" fill="#f6e6cf" opacity=".92"><path d="M61 79q30-30 61-33q-26 124-2 219q-13-15-58 2Z"/><path d="M259 78q-32-29-60-32q25 121 0 216q25-16 60 5Z"/></g>
    <path d="M96 341h49l-7 32h-35Z" fill="#b08d80"/><path d="M121 342v-39m0 16q-24-23-24-5q5 15 24 5m0-10q23-21 26-5q-7 15-26 5" fill="#809683" stroke="#809683" strokeWidth="2"/>
  </>;
  return null;
}
