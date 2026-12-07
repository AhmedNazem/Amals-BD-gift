'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { Artwork } from '@amal/shared';
import * as THREE from 'three';
import { pathFrame, pathCoordinates, walkPath, stations, passageEnd, exitAngle, outer, radius } from '@/lib/crescent';
import { walkingSpeed } from '@/lib/scene-motion';
import { handheldFov } from '@/lib/camera-framing';
import type { SceneProps } from './scene';

export function useCrescentMovement(props: SceneProps, works: (Artwork | null)[]) {
  const { runtime, onReady, onFailure, restore, selected, paused, reduced, onDoor, onNear } = props;
  const { camera, size, gl } = useThree();
  const near = useRef<string | null>(null),
    doorTriggered = useRef(false);
  const cast = useRef<THREE.Group>(null);
  const initialized = useRef(false);
  const tracking = useRef({ angle: 0, lead: 0 });
  const aim = useMemo(() => new THREE.Vector3(), []),
    eye = useMemo(() => new THREE.Vector3(), []),
    look = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => {
    const r = runtime.current;
    r.keys.clear();
    r.moveTo = null;
    r.velocity = 0;
    r.room = 'home';
    r.facing = Math.PI;
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(onReady); });
    const lost = (e: Event) => {
      e.preventDefault();
      onFailure();
    };
    const canvas = gl.domElement;
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('webglcontextlost', lost);
    };
  }, [runtime, gl, onReady, onFailure]);
  useEffect(() => {
    if (restore?.room === 'home') {
      runtime.current.pose = { ...restore.pose };
      initialized.current = false;
    }
  }, [restore, runtime]);
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = handheldFov(size.width, size.height, size.width / size.height < 0.8 ? 62 : 48);
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);
  useFrame((_, elapsed) => {
    const dt = Math.min(0.055, elapsed),
      s = runtime.current;
    const before = s.pose,
      from = pathCoordinates(before),
      k = s.keys;
    let forward = Number(k.has('w') || k.has('ArrowUp')) - Number(k.has('s') || k.has('ArrowDown'));
    let outward = Number(k.has('a') || k.has('ArrowLeft')) - Number(k.has('d') || k.has('ArrowRight'));
    if (s.stick) { forward = -s.stick.y; outward = -s.stick.x; }
    if (forward || outward) s.moveTo = null;
    let remaining = Infinity;
    if (s.moveTo) {
      const target = pathCoordinates(s.moveTo);
      forward = (target.a - from.a) * from.r;
      outward = target.r - from.r;
      remaining = Math.hypot(forward, outward);
    }
    const magnitude = Math.hypot(forward, outward);
    if (!paused && !selected) {
      const throttle = s.stick ? magnitude : 1;
      s.velocity = THREE.MathUtils.damp(s.velocity, magnitude > 0.001 ? throttle * walkingSpeed('home', s.keys.has('Shift') || s.gatheredWalk) : 0, 9, dt);
      if (magnitude > 0.001) {
        const step = Math.min(s.velocity * dt, remaining) / magnitude;
        s.pose = walkPath(from.a + (forward * step) / (from.a >= exitAngle ? radius : from.r), from.r + outward * step);
        const dx = s.pose.x - before.x,
          dz = s.pose.z - before.z;
        s.velocity = Math.min(s.velocity, Math.hypot(dx, dz) / Math.max(dt, 0.001));
        if (s.velocity > 0.03) s.facing = Math.atan2(dx, dz);
        if (forward > 0 && pathCoordinates(s.pose).a >= passageEnd - 0.012 && !doorTriggered.current) {
          doorTriggered.current = true;
          s.keys.clear();
          s.moveTo = null;
          onDoor();
        }
      } else s.velocity = 0;
      if (remaining < 0.02) s.moveTo = null;
    } else s.velocity = 0;
    const { a, r } = pathCoordinates(s.pose);
    if (cast.current) {
      cast.current.position.set(s.pose.x, 0.003, s.pose.z);
      cast.current.rotation.y = Math.PI / 2 - a - 0.58;
    }
    let nearest: string | null = null,
      dist = 1.32;
    works.forEach((art, i) => {
      if (!art) return;
      const d = Math.hypot((stations[i] - a) * radius, r - (outer - 1.05));
      if (d < dist) {
        nearest = art.slug;
        dist = d;
      }
    });
    if (nearest !== near.current) {
      near.current = nearest;
      onNear(nearest);
    }
    const slim = size.width / size.height < 0.8;
    const direction = Math.sign(a - tracking.current.angle);
    const lead = slim && s.velocity > .05 ? direction * .13 : 0;
    tracking.current.lead = THREE.MathUtils.damp(tracking.current.lead, lead, 2.8, dt);
    tracking.current.angle = a;
    const cam = pathFrame(a - (slim ? 0.94 : 0.77), radius + 0.16 + (r - radius) * 0.44);
    const target = pathFrame(a + (slim ? 0.13 + tracking.current.lead : 0.25), radius + (slim ? 0.64 : 0.86) + (r - radius) * 0.26);
    eye.set(cam.x, slim ? 2.30 : 2.06, cam.z);
    aim.set(target.x, 1.48, target.z);
    if (reduced || !initialized.current) {
      camera.position.copy(eye);
      look.copy(aim);
      initialized.current = true;
    } else {
      const f = 1 - Math.exp(-(slim ? 4.5 : 8) * dt);
      camera.position.lerp(eye, f);
      look.lerp(aim, f);
    }
    camera.lookAt(look);
    camera.position.toArray(s.camera);
    look.toArray(s.look);
  });
  return cast;
}
