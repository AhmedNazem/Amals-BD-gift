import {arrangement, type Bouquet} from './bouquet-catalog';

const leaves = {
  willow:'M0 0Q-24-54 7-109Q1-67 0 0',
  blade:'M0 0C-23-106-57-122 4-208Q-27-139 5-75Q18-31 0 0',
  round:'M0 1Q-52-53 1-90C50-68 27-21 0 1',
  twig:'M0 2Q-35-49 6-93Q37-42 0 2',
};

export function BouquetFoliage({id,kind}:{id:string;kind:Bouquet}){
  const {leaves:shape,heads}=arrangement(kind);
  const woody=shape==='twig';
  return <>
    <defs>
      <linearGradient id={id+'sage'} x1="0" x2=".85" y2=".6">
        <stop stopColor="#b3bf8c"/><stop offset=".53" stopColor="#668368"/><stop offset="1" stopColor="#274f4a"/>
      </linearGradient>
      <g id={id+'leaf'}>
        <path d={leaves[shape]} fill={`url(#${id}sage)`}/>
        <path d="M0 0Q-9-41 2-80M-3-24L-11-43M-2-41L9-60" stroke="#fff1bc" fill="none" opacity=".5"/>
      </g>
      <g id={id+'sprig'}>
        <path d="M0 0Q-54-62-34-146" fill="none" stroke="#748866" strokeWidth="2"/>
        {[0,1,2,3,4].map(i=><g key={i} transform={`translate(${-16-i*5} ${-24-i*23})`}>
          <ellipse rx="9" ry="23" cy="-19" transform={`rotate(${i%2?33:-62})`} fill={`url(#${id}sage)`}/>
        </g>)}
        {[-1,0,1].map(n=><g key={n} transform={`translate(-35 -128) rotate(${n*28})`}>
          <path d="M0 0V-46" stroke="#95865b"/>
          <ellipse cy="-45" rx="4" ry="8" fill={`url(#${id}color)`}/>
        </g>)}
      </g>
    </defs>
    <g className="bouquet-green">
      <use href={'#'+id+'sprig'} transform="translate(200 327) rotate(-48)"/>
      <use href={'#'+id+'sprig'} transform="translate(216 311) scale(-.95 1) rotate(-36)"/>
      {heads.map(([x,y],i)=>{
        const dx=(i%2?-1:1)*(woody?43:16);
        const curve=`M${210+i%4*5} 353Q${(x+210)/2+dx} ${y+53} ${x} ${y}`;
        return <g key={i}>
          <path d={curve} fill="none" stroke={woody?'#674337':'#345c48'} strokeWidth={woody?5:3.6}/>
          <path d={curve} fill="none" stroke="#e4ca8a" opacity=".5" strokeWidth="1.2"/>
        </g>;
      })}
      {[-71,-49,-24,20,46,68].map((angle,i)=>
        <use key={angle} href={'#'+id+'leaf'} transform={`translate(${199+i*4} ${322-i%3*11}) rotate(${angle}) scale(${shape==='blade'?.86:i%2?1.12:.95})`}/>)}
    </g>
  </>;
}
