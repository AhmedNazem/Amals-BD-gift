'use client';
import { useEffect, useMemo, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useTranslation } from 'react-i18next';
import type { Language } from '@amal/shared';

export function usePaintingTexture(url: string) {
  const texture = useTexture(url);
  const gl = useThree((state) => state.gl);
  const anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  if (texture.anisotropy !== anisotropy || texture.colorSpace !== THREE.SRGBColorSpace) {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = anisotropy;
    texture.needsUpdate = true;
  }
  // Only the wall sections near her are drawn. When a painting leaves them its GPU copy is released, so memory
  // follows what she can see rather than everything she has walked past; three.js uploads it again on return.
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

// A reflected strip of cove light across the glazing. Only the light is blended.
export function Glazing({width, height, depth}: {width:number; height:number; depth:number}) {
  return <mesh position-z={depth} raycast={() => {}}>
    <planeGeometry args={[width,height]}/>
    <shaderMaterial transparent depthWrite={false}
      vertexShader={`varying vec3 eye; varying vec2 pane;
        void main(){pane=uv;vec3 ray=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
        eye=ray*mat3(modelMatrix);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
      fragmentShader={`varying vec3 eye; varying vec2 pane;
        void main(){vec3 v=normalize(eye);float s=pane.y+.23*pane.x+.45*v.x+.22*v.y;
        float light=exp(-18.*abs(s-.93));float rim=pow(1.-abs(v.z),3.);
        gl_FragColor=vec4(1.,.93,.81,.008+.085*light+.035*rim);}`}/>
  </mesh>;
}

// Where each line sits. Arabic is set in its own faces, never slanted, and needs more room above and below.
const plaqueFaces = {
  en: { greeting: 'italic 46px Georgia', name: '84px Georgia', heading: '46px Georgia', body: '32px Arial',
    greetingAt: 74, nameAt: 100, headingAt: 163, headingRow: 55, bodyRow: 42, lift: 58, edge: 36 },
  ar: { greeting: "54px 'Aref Ruqaa'", name: "700 114px 'Aref Ruqaa'", heading: "700 60px 'Aref Ruqaa'",
    body: "40px 'Noto Sans Arabic'", greetingAt: 76, nameAt: 142, headingAt: 246, headingRow: 86, bodyRow: 64,
    lift: 82, edge: 732 },
};

// On her birthday the plaque greets her above her name, in the page's language.
export function WallPlaque({title,statement,lang,birthday=false}: {title:string;statement:string;lang:Language;birthday?:boolean}) {
  const { t } = useTranslation('visitor');
  const name = t('plaque.name'), greeting = t('plaque.birthday');
  // Draw again once the faces have arrived, if they were still loading the first time.
  const [fontReady, setFontReady] = useState(false);
  useEffect(() => {
    let live = true;
    const face = plaqueFaces[lang];
    Promise.all([
      document.fonts.load(face.greeting, greeting), document.fonts.load(face.name, name),
      document.fonts.load(face.heading, title), document.fonts.load(face.body, statement),
    ]).then(() => live && setFontReady(true), () => {});
    return () => { live = false; };
  }, [lang, name, greeting, title, statement]);
  const texture = useMemo(() => {
    const face = plaqueFaces[lang];
    const canvas=document.createElement('canvas');
    canvas.width=768;
    const ctx=canvas.getContext('2d')!;
    const lines=(value:string,font:string)=>{
      ctx.font=font;
      const rows:string[]=[];
      let row='';
      for(const word of value.split(/\s+/)){
        const next=row?row+' '+word:word;
        if(row && ctx.measureText(next).width>696){rows.push(row);row=word;}
        else row=next;
      }
      if(row)rows.push(row);
      return rows;
    };
    const headings=lines(title,face.heading), copy=lines(statement,face.body);
    const lift=birthday?face.lift:0;
    canvas.height=face.headingAt+13+lift+headings.length*face.headingRow+copy.length*face.bodyRow;
    // Resizing clears the context, so direction is set only now. Arabic starts from the right edge.
    ctx.direction=lang==='ar'?'rtl':'ltr';
    ctx.fillStyle='#dfd4bd';ctx.fillRect(0,0,canvas.width,canvas.height);
    if(birthday){ctx.fillStyle='#8a5a24';ctx.font=face.greeting;ctx.fillText(greeting,lang==='ar'?face.edge:38,face.greetingAt);}
    ctx.fillStyle='#352c24';ctx.font=face.name;ctx.fillText(name,face.edge,face.nameAt+lift);
    let y=face.headingAt+lift;
    for(const row of headings){ctx.font=face.heading;ctx.fillText(row,face.edge,y);y+=face.headingRow;}
    for(const row of copy){ctx.font=face.body;ctx.fillText(row,face.edge,y);y+=face.bodyRow;}
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    return map;
  },[title,statement,birthday,lang,name,greeting,fontReady]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  const width=1.08, height=width*texture.image.height/texture.image.width;
  return <group>
    <mesh><boxGeometry args={[width+.014,height+.014,.022]}/><meshStandardMaterial color="#806c53" roughness={.58}/></mesh>
    <mesh position-z={.012}><planeGeometry args={[width,height]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>
  </group>;
}
