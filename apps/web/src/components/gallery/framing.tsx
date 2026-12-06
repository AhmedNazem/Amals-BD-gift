'use client';
import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

export function usePaintingTexture(url: string) {
  const texture = useTexture(url);
  const gl = useThree((state) => state.gl);
  const anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  if (texture.anisotropy !== anisotropy || texture.colorSpace !== THREE.SRGBColorSpace) {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = anisotropy;
    texture.needsUpdate = true;
  }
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

// On her birthday the plaque greets her above her name: "Happy birthday, Amal."
export function WallPlaque({title,statement,birthday=false}: {title:string;statement:string;birthday?:boolean}) {
  const texture = useMemo(() => {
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
    const heading='46px Georgia', body='32px Arial';
    const headings=lines(title,heading), copy=lines(statement,body);
    const lift=birthday?58:0;
    canvas.height=176+lift+headings.length*55+copy.length*42;
    ctx.fillStyle='#dfd4bd';ctx.fillRect(0,0,canvas.width,canvas.height);
    if(birthday){ctx.fillStyle='#8a5a24';ctx.font='italic 46px Georgia';ctx.fillText('Happy birthday,',38,74);}
    ctx.fillStyle='#352c24';ctx.font='84px Georgia';ctx.fillText('Amal.',36,100+lift);
    let y=163+lift;
    for(const row of headings){ctx.font=heading;ctx.fillText(row,36,y);y+=55;}
    for(const row of copy){ctx.font=body;ctx.fillText(row,36,y);y+=42;}
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    return map;
  },[title,statement,birthday]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  const width=1.08, height=width*texture.image.height/texture.image.width;
  return <group>
    <mesh><boxGeometry args={[width+.014,height+.014,.022]}/><meshStandardMaterial color="#806c53" roughness={.58}/></mesh>
    <mesh position-z={.012}><planeGeometry args={[width,height]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>
  </group>;
}
