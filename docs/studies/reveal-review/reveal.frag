precision highp float;
varying vec2 uv;
uniform sampler2D painting;
uniform sampler2D paper;
uniform float progress;
uniform float aspect;
uniform vec2 focus;
uniform int preset;
float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
float fibre(vec2 p) { return noise(p*5.)*.57+noise(p*13.)*.28+noise(p*37.)*.15; }
void main() {
  vec4 art=texture2D(painting,uv);
  float deckle=texture2D(paper,uv).r;
  if(progress>=.999) { gl_FragColor=vec4(art.rgb,deckle); return; }
  vec2 origin=focus;
  vec2 p=(uv-origin)*vec2(aspect,1.);
  float farthest=length(vec2(max(origin.x,1.-origin.x)*aspect,max(origin.y,1.-origin.y)));
  float radius=length(p)/farthest;
  float angle=atan(p.y,p.x);
  float grain=fibre(uv*1.5);
  float fine=noise(uv*155.);
  float field=radius;
  float softness=.042;
  float t=clamp((progress-.115)/.81,0.,1.);
  float reach=1.-pow(1.-t,1.55);
  if(preset==0) {
    float finger=sin(angle*13.+radius*10.)*.025+sin(angle*23.-radius*8.)*.014;
    field=radius+(.5-grain)*.19+finger*min(1.,radius*8.);
    field+=.012*sin(radius*83.+noise(uv*7.)*8.);
    softness=.035;
  } else if(preset==1) {
    float petals=sin(angle*5.-radius*12.);
    float fold=sin(angle*10.+radius*17.);
    field=radius*(1.+.16*petals+.035*fold)+(.5-grain)*.038;
    reach=1.-pow(1.-t,1.25);
    softness=.026;
  } else if(preset==2) {
    float level=1.-uv.y;
    float wave=.073*sin(uv.x*7.+level*4.)+.035*sin(uv.x*16.-level*8.);
    float eddy=.035*sin(uv.x*24.+level*19.+t*2.)*sin(level*11.);
    field=level+wave+eddy+(.5-grain)*.065;
    reach=t*1.2-.1;
    softness=.05;
  } else {
    vec2 oval=p*vec2(.82,1.17);
    field=pow(length(oval)/farthest,.83)+(.5-grain)*.055;
    field+=.014*sin(angle*4.+radius*15.);
    reach=1.-pow(1.-t,1.32);
    softness=.085;
  }
  // The late wash clears every corner, without changing the painting's colours.
  reach+=smoothstep(.72,1.,t)*.26;
  field+=(fine-.5)*.023;
  float alpha=1.-smoothstep(reach-softness,reach+softness,field);
  float wetEdge=exp(-abs(field-reach)/.035)*.12;
  alpha=max(alpha,wetEdge*step(.002,t));
  alpha*=smoothstep(0.,.04,t);
  float drop=0.;
  if(preset==0 && progress<.15) {
    float fall=clamp(progress/.115,0.,1.);
    vec2 tip=vec2(origin.x,mix(-.08,origin.y,fall*fall));
    vec2 d=(uv-tip)*vec2(aspect,1.);
    float r=mix(.009,.019,fall);
    float release=1.-smoothstep(.115,.15,progress);
    drop=(1.-smoothstep(r,r+.003,length(d*vec2(1.,.67))))*release;
  }
  float haloTouch=0.;
  if(preset==3) haloTouch=(1.-smoothstep(.0,.05,length(p)))*smoothstep(.0,.08,progress)*(1.-smoothstep(.12,.2,progress));
  vec3 colour=mix(art.rgb,vec3(.77,.63,.58),drop);
  gl_FragColor=vec4(colour,max(alpha*deckle,max(drop,haloTouch)*.8));
}
