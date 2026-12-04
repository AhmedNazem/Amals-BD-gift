'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useThree, useFrame, type ThreeEvent } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { cabinetBounds, initialLayout, inside } from '@/lib/room-layout';
import { galleryFrameSpacing, homeExtension, wallEnd, isFloorReachable } from '@/lib/scene-motion';
import { placement } from './exhibition-frame';
import { stepWorldMotion, type WorldRoute } from './world-motion';
import { useWorldCamera } from './use-world-camera';
import { WorldDisplay } from './world-display';
import type { SceneProps } from './scene';

export function World(props: SceneProps) {
  const { artworks, room, runtime, paused, onDoor, onGalleryEnd, onNear, selected } =
    props;
  const { gl } = useThree();
  const { width, height } = useThree((state) => state.size);
  const plan=props.settings.roomLayout??initialLayout;
  const roomWidth = THREE.MathUtils.clamp((width / height) * 0.9, 0.46, 1)*(plan.shape==='intimate'?.88:1);
  const bounds=useMemo(()=>cabinetBounds(plan,roomWidth),[plan,roomWidth]);
  const route = useRef<WorldRoute>({ target: null, points: [] });
  const lastRoom = useRef(room);
  const doorway = useRef(0);
  const near = useRef<string | null>(null);
  const initialized = useRef(false);
  const floorDown = useRef<{ x: number; y: number } | null>(null);
  const visible=useMemo(()=>{
    if(room!=='home'||!plan.featured)return artworks;
    const featured=artworks.find(a=>a.id===plan.featured);
    return featured?[featured,...artworks.filter(a=>a!==featured)]:artworks;
  },[artworks,plan.featured,room]);
  const extra = homeExtension(artworks.length),
    wall = wallEnd(artworks.length);
  const [section, setSection] = useState(0);
  const first = Math.max(0, section - 5),
    last = section + 7;
  const critical = useMemo(() => artworks.slice(0, 3).map((a) => a.image.texture), [artworks]);
  useTexture(critical);
  useEffect(() => {
    let next = 0;
    const frame = requestAnimationFrame(() => {
      next = requestAnimationFrame(props.onReady);
    });
    const canvas = gl.domElement;
    const lost = (e: Event) => {
      e.preventDefault();
      props.onFailure();
    };
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(next);
      canvas.removeEventListener('webglcontextlost', lost);
    };
  }, [gl, props.onReady, props.onFailure, props.onProgress]);
  useEffect(() => {
    runtime.current.keys.clear();
    runtime.current.moveTo = null;
    route.current={target:null,points:[]};
    if(room==='home' && inside(runtime.current.pose,bounds))runtime.current.pose.z=bounds.front+.035;
    if (lastRoom.current !== room) {
      runtime.current.pose = room === 'home' ? { x: 2.4 * roomWidth, z: -4.65 - extra } : { x: -1.9, z: 1 };
      runtime.current.room = room;
      lastRoom.current = room;
      initialized.current = false;
      doorway.current = performance.now() + 1200;
    }
  }, [room, runtime, extra, roomWidth,bounds]);
  const stepCamera = useWorldCamera(props, wall, initialized);
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.04),
      state = runtime.current;
    const disabled = paused || !!selected;
    stepWorldMotion({state, route, doorway, bounds, room, roomWidth, extra, wall, dt, disabled, onDoor, onGalleryEnd});
    const region =
      room === 'gallery' ? Math.floor(state.pose.x / galleryFrameSpacing) : Math.floor((1.1 - state.pose.z) / 4.8) * 2;
    if (Math.abs(Math.max(0, region) - section) >= 3) setSection(Math.max(0, region));
    let closest: string | null = null,
      best = room === 'home' ? 1.95 * roomWidth : 1.15;
    for(let i=first;i<=Math.min(last,visible.length-1);i++) {
      const a=visible[i];
      const p = placement(a, i, room, roomWidth,extra);
      const dist =
        room === 'home'
          ? Math.hypot(state.pose.x - p.position[0], state.pose.z - (p.position[2]+(i===0?2:0)))
          : Math.abs(state.pose.x - p.position[0]);
      if (dist < best + (a.slug === near.current ? 0.45 : 0)) {
        best = dist;
        closest = a.slug;
      }
    }
    if (closest !== near.current) {
      near.current = closest;
      onNear(closest);
    }
    stepCamera(state, dt);
  });
  const floorClick = (e: ThreeEvent<MouseEvent>) => {
    if (paused || selected) return;
    if (floorDown.current && Math.hypot(e.clientX - floorDown.current.x, e.clientY - floorDown.current.y) > 8)
      return;
    const x = e.point.x,
      z = e.point.z;
    if (isFloorReachable(room, room === 'home' ? x / roomWidth : x, z, visible.length))
      runtime.current.moveTo = { x, z: room === 'gallery' ? 1 : z };
  };
  return <WorldDisplay scene={props} {...{plan, roomWidth, visible, first, last, wall, extra, floorDown, floorClick}} />;
}
