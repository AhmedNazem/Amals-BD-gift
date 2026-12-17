import {arrangement,type Bouquet} from './bouquet-catalog';

const glazes = {
  jade:['#224342','#91bdab','#315d57','#192e33'],
  pearl:['#aa7766','#fffff1','#e5c7ac','#986861'],
  wine:['#4e1d39','#c47b83','#86324b','#401b35'],
  blue:['#162841','#7996b2','#2a4866','#13243c'],
};
const silhouettes = {
  jade:'M168 313Q210 325 252 313C238 354 325 371 255 435Q210 448 165 435C95 371 182 354 168 313Z',
  pearl:'M168 313Q210 325 252 313Q285 392 255 435Q210 448 165 435Q135 392 168 313Z',
  wine:'M168 313Q210 325 252 313C221 359 308 396 255 435Q210 448 165 435C112 396 199 359 168 313Z',
  blue:'M168 313Q210 325 252 313Q262 385 255 435Q210 448 165 435Q158 385 168 313Z',
};

export function BouquetVessel({id,kind}:{id:string;kind:Bouquet}){
  const {vase}=arrangement(kind);
  const [edge,shine,body,shade]=glazes[vase];
  const gold=`url(#${id}amber)`;
  return <>
    <defs>
      <linearGradient id={id+'amber'}>
        {['#885129','#e6af59','#fff0b6','#b07732','#fcd891','#8c522d'].map((tone,i)=>
          <stop key={tone} offset={i/5} stopColor={tone}/>)}
      </linearGradient>
      <linearGradient id={id+'glaze'}>
        {[edge,shine,body,shade,edge].map((tone,i)=>
          <stop key={i} offset={[0,.29,.52,.9,1][i]} stopColor={tone}/>)}
      </linearGradient>
      <linearGradient id={id+'light'} x2="0" y2="1">
        <stop stopColor="#301827" stopOpacity=".45"/><stop offset=".33" stopColor="#fff" stopOpacity=".18"/>
        <stop offset=".7" stopColor="#fff1d5" stopOpacity="0"/><stop offset="1" stopColor="#281120" stopOpacity=".4"/>
      </linearGradient>
      <radialGradient id={id+'shadow'}>
        <stop stopColor="#56333b" stopOpacity=".43"/><stop offset="1" stopColor="#8e6955" stopOpacity="0"/>
      </radialGradient>
      <clipPath id={id+'pot'}><path d={silhouettes[vase]}/></clipPath>
    </defs>
    <ellipse cx="217" cy="439" rx="141" ry="18" fill={`url(#${id}shadow)`}/>
    <ellipse cx="210" cy="313" rx="43" ry="6" fill="#392b2a"/>
    <g clipPath={`url(#${id}pot)`}>
      <path d={silhouettes[vase]} fill={`url(#${id}glaze)`}/>
      <path d={silhouettes[vase]} fill={`url(#${id}light)`}/>
      {[-1,1].map(sign=><g key={sign} transform={`translate(210 0) scale(${sign} 1)`}>
        {[0,1,2,3].map(i=><path key={i} d={`M${32+i*5} 331Q${42+i*12} 386 ${34+i*5} 435`}
          stroke={gold} fill="none" opacity=".62" strokeWidth="1.25"/>)}
      </g>)}
      <path d="M183 340Q177 361 165 384M193 348L187 369" fill="none" stroke="#fffae7" opacity=".38" strokeWidth="5" strokeLinecap="round"/>
      <path className="bouquet-glint" d="M75 304L34 448H68L96 304Z" fill="#fffce6" opacity="0"/>
      <ellipse cx="210" cy="382" rx="25" ry="31" fill={shade} stroke={gold} strokeWidth="2"/>
      <path d="M190 394L199 370L210 385L222 369L220 389Q227 392 230 388" stroke={gold} strokeWidth="2.7" fill="none"/>
      <path d="M210 355Q211 362 215 363Q211 364 210 370Q209 364 205 363Q209 362 210 355" fill="#fff0be"/>
    </g>
    <path d="M167 313Q210 325 253 313M165 435Q210 447 255 435" fill="none" stroke={gold} strokeWidth="5"/>
    <path d="M170 322Q210 334 250 322M169 430Q210 441 251 430" fill="none" stroke={gold} strokeWidth="1.8"/>
  </>;
}
