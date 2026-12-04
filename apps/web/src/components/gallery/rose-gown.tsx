'use client';
import {useEffect,useMemo} from 'react';
import * as THREE from 'three';

// A petal is cut on the bias. The upper edge tucks under the preceding tier;
// the reverse shows a wine-coloured facing as the hem curls away.
function petals(){
 const pos:number[]=[],uv:number[]=[],idx:number[]=[];
 for(let tier=0;tier<3;tier++)for(let petal=0;petal<8;petal++){
  const start=pos.length/3;
  for(let row=0;row<=12;row++)for(let col=0;col<=10;col++){
   const t=row/12,u=col/10,x=u*2-1;
   const a=(petal+tier*.45)*Math.PI/4+x*(.46-.06*t)+.16*t;
   const y=1.0-tier*.20-t*(.22+.14*(1-x*x))+.075*x*t;
   const radius=.153+(1-y)*.315+.022*Math.sin(Math.PI*u)*t+.029*t*t;
   pos.push(Math.sin(a)*radius,y,Math.cos(a)*radius*.78);uv.push(u,1-t);
   const k=start+row*11+col;if(row&&col)idx.push(k-12,k-1,k,k-12,k,k-11);
  }
 }
 const geo=new THREE.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return geo;
}
function jacquard(){
 const c=document.createElement('canvas');c.width=192;c.height=256;const p=c.getContext('2d')!;
 const g=p.createLinearGradient(0,0,192,50);g.addColorStop(0,'#402d37');g.addColorStop(.38,'#504047');g.addColorStop(.8,'#332d35');g.addColorStop(1,'#61424c');p.fillStyle=g;p.fillRect(0,0,192,256);
 for(let y=0;y<256;y+=3){p.fillStyle=y%2?'#c2a79b0b':'#10091112';p.fillRect(0,y,192,1);}
 for(let k=0;k<3;k++){p.save();p.translate(25+k*56,0);p.strokeStyle='#887473';p.lineWidth=1.2;p.beginPath();p.moveTo(0,0);p.bezierCurveTo(28,80,-22,143,12,241);p.stroke();
 for(let j=0;j<9;j++){const y=21+j*24,s=j%2?1:-1,x=Math.sin(y/38)*6;p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(x+22*s,y-7,x+15*s,y-21);p.quadraticCurveTo(x+4*s,y-13,x,y);p.stroke();}p.restore();}
 p.strokeStyle='#b09278';p.lineWidth=2;p.strokeRect(2,2,188,252);p.setLineDash([2,4]);p.strokeRect(6,6,180,244);
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;return map;
}
export function RoseGown(){const shell=useMemo(petals,[]),map=useMemo(jacquard,[]);
 useEffect(()=>()=>{shell.dispose();map.dispose()},[shell,map]);
 return <><mesh geometry={shell} castShadow><meshStandardMaterial map={map} side={THREE.DoubleSide} roughness={.89}/></mesh>
 {[-1,1].map(side=><mesh key={side} position={[side*.103,1.15,.106]} rotation-z={-side*.18} scale={[.009,.134,.01]}><sphereGeometry args={[1,12,12]}/><meshStandardMaterial color="#796467"/></mesh>)}
 {[0,1,2,3,4].map(i=><mesh key={i} position={[0,1.04+i*.042,.131+i*.002]} scale={[.014,.014,.009]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#b79374" metalness={.65} roughness={.43}/></mesh>)}</>
}
