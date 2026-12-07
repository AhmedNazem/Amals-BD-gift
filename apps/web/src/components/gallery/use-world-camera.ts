'use client';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { menuOffset } from '@/lib/scene-motion';
import { handheldFov } from '@/lib/camera-framing';
import type { Runtime } from './types';
import type { SceneProps } from './scene';

export function useWorldCamera(
  {runtime, room, restore, reduced, selected}: SceneProps, wall: number, initialized: RefObject<boolean>,
) {
  const { camera } = useThree();
  const { width, height } = useThree((state) => state.size);
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    camera.fov = handheldFov(width, height, room === 'home' && width / height < 0.85 ? 62 : 43);
    camera.updateProjectionMatrix();
  }, [camera, width, height, room]);
  const phase = useRef(0);
  const restorePhase = useRef(false);
  const mobileLead = useRef(0);
  const lookTarget=useMemo(()=>new THREE.Vector3(),[]);
  const v1 = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(...runtime.current.look), [runtime]);
  useEffect(() => {
    if (restore) {
      runtime.current.pose = { ...restore.pose };
      runtime.current.camera = [...restore.camera];
      runtime.current.look = [...restore.look];
      camera.position.set(...restore.camera);
      look.set(...restore.look);
      camera.lookAt(look);
      restorePhase.current = true;
      phase.current = performance.now() + 650;
    }
  }, [restore, runtime, camera, look]);
  return (state: Runtime, dt: number) => {
    if (selected) {
      v1.set(0, 3, 12);
      look.set(0, 3, 0);
    } else if (restorePhase.current && performance.now() < phase.current) {
      v1.set(...state.camera);
      look.set(...state.look);
    } else {
      restorePhase.current = false;
      if (room === 'home') {
        const followX = Math.abs(state.pose.x) > 0.6 ? state.pose.x * 0.32 : 0;
        v1.set(followX, 2.65, state.pose.z + (width / height < 0.85 ? 9 : 7.65));
        look.lerp(lookTarget.set(followX, 2.35, state.pose.z - 5.1), 1 - Math.exp(-4 * dt));
      } else {
        const aspect = (camera as THREE.PerspectiveCamera).aspect;
        const slim = aspect < .85;
        const moving = state.velocity > .05;
        const direction = Math.sin(state.facing);
        mobileLead.current = THREE.MathUtils.damp(mobileLead.current, moving ? direction * 1.25 : 0, 2.8, dt);
        const distance = Math.max(10.4, 5.3 / aspect) + (slim ? .65 : 0);
        const lead = Math.min(3.75, 2.15 * aspect) + (slim ? mobileLead.current : 0);
        const halfView = distance * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2)) * aspect;
        const centerX = Math.min(state.pose.x + lead, wall + menuOffset - Math.min(3.2, halfView * .53));
        v1.set(centerX, 3.8, distance - 0.8);
        look.lerp(lookTarget.set(centerX, 3.02, -1.2), 1 - Math.exp(-5 * dt));
      }
    }
    if (!initialized.current || reduced || selected) {
      camera.position.copy(v1);
      initialized.current = true;
    } else camera.position.lerp(v1, 1 - Math.exp(-6 * dt));
    camera.lookAt(look);
    state.camera = camera.position.toArray() as [number, number, number];
    state.look = look.toArray() as [number, number, number];
  };
}
