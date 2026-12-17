export function BloomVase({id}:{id:string}) {
  const leaf = '#'+id+'leaf';
  return <>
    <defs>
      <linearGradient id={id+'jade'}>
        <stop stopColor="#203e3c"/><stop offset=".24" stopColor="#609183"/>
        <stop offset=".4" stopColor="#82ab98"/><stop offset=".8" stopColor="#315858"/>
        <stop offset="1" stopColor="#192f35"/>
      </linearGradient>
      <linearGradient id={id+'brass'}>
        <stop stopColor="#936039"/><stop offset=".36" stopColor="#ffe6a8"/>
        <stop offset=".76" stopColor="#c99459"/><stop offset="1" stopColor="#785438"/>
      </linearGradient>
      <radialGradient id={id+'shadow'}>
        <stop stopColor="#451d2c" stopOpacity=".4"/><stop offset="1" stopColor="#693e46" stopOpacity="0"/>
      </radialGradient>
      <g id={id+'leaf'}>
        <path fill={`url(#${id}jade)`} d="M0 0Q-9-75 103-68C60-56 72 10 0 0"/>
        <path fill="#abbd8d" opacity=".46" d="M0 0Q-9-75 103-68Q39-55 0 0"/>
        <path fill="none" stroke="#fae6ad" strokeWidth="1.3" opacity=".74"
          d="M-7 8Q38-55 93-66M17-21L23-45M34-37L48-57M27-31L53-30M11-14L35-11"/>
      </g>
    </defs>
    <ellipse cx="222" cy="484" rx="148" ry="21" fill={`url(#${id}shadow)`}/>
    <path d="M217 364C198 300 237 262 218 194" fill="none" stroke="#34584b" strokeWidth="9"/>
    <path d="M215 354C196 300 235 262 216 194" fill="none" stroke="#acc291" strokeWidth="2"/>
    <g transform="translate(218 321)"><use className="bloom-leaf" href={leaf}/></g>
    <g transform="translate(218 294) scale(-.91 .91)"><use className="bloom-leaf" href={leaf}/></g>
    <use href={leaf} transform="translate(210 335) scale(-.65 .62) rotate(30)"/>
    <path fill="#47705b" d="M221 232Q185 225 167 170Q207 200 218 173Q234 204 271 170Q253 220 221 232"/>
    <g fill={`url(#${id}jade)`}>
      <ellipse cx="220" cy="349" rx="48" ry="8" fill="#233632"/>
      <path d="M173 349Q220 359 267 349C246 389 344 402 264 481Q220 492 176 481C96 402 194 389 173 349Z"/>
      <path d="M178 375C152 412 133 428 182 473M187 377Q142 429 191 483M262 375C288 412 307 428 258 473M253 377Q298 429 249 483"
        fill="none" stroke="#f5daa2" strokeWidth="1" opacity=".55"/>
      <path fill="none" stroke={`url(#${id}brass)`} strokeWidth="6" d="M171 349Q220 358 269 349M175 481Q220 490 265 481"/>
      <path d="M177 368Q220 379 263 368M177 373Q220 384 263 373" fill="none" stroke="#ffe5ae" strokeWidth="2"/>
      <ellipse cx="220" cy="426" rx="29" ry="36" fill="#234244" stroke="#eed29b" strokeWidth="2"/>
      <path d="M197 440L207 412L220 429L234 411L231 434Q242 436 245 432" stroke="#ffe7b2" strokeWidth="3" fill="none"/>
      <path d="M220 394Q221 402 226 403Q221 404 220 410Q219 404 214 403Q219 402 220 394" fill="#ffe6b6"/>
    </g>
  </>;
}
