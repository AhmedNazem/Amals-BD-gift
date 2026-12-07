'use client';
import type { RefObject } from 'react';
import * as THREE from 'three';
import type { Pose, Room } from '@/lib/journey';
import { inside, routeAround, type cabinetBounds } from '@/lib/room-layout';
import { menuOffset, walkingSpeed, travelSpeed } from '@/lib/scene-motion';
import type { Runtime } from './types';

export type WorldRoute = {target: Pose | null; points: Pose[]};

type MotionOptions = {
  state: Runtime;
  route: RefObject<WorldRoute>;
  doorway: RefObject<number>;
  bounds: ReturnType<typeof cabinetBounds>;
  room: Room;
  roomWidth: number;
  extra: number;
  wall: number;
  dt: number;
  disabled: boolean;
  onDoor: () => void;
  onGalleryEnd: () => void;
};

export function stepWorldMotion({
  state, route, doorway, bounds, room, roomWidth, extra, wall, dt, disabled, onDoor, onGalleryEnd,
}: MotionOptions) {
  let dx = 0,
    dz = 0;
  let remaining = Infinity;
  if (!disabled) {
    const k = state.keys;
    dx = (k.has('ArrowRight') || k.has('d') ? 1 : 0) - (k.has('ArrowLeft') || k.has('a') ? 1 : 0);
    dz = (k.has('ArrowDown') || k.has('s') ? 1 : 0) - (k.has('ArrowUp') || k.has('w') ? 1 : 0);
    if (state.stick) { dx = state.stick.x; dz = room === 'gallery' ? 0 : state.stick.y; }
    if (dx || dz) state.moveTo = null;
    if (state.moveTo) {
      if(route.current.target!==state.moveTo){
        route.current={target:state.moveTo,points:room==='home'?routeAround(state.pose,state.moveTo,bounds,4.5*roomWidth):[state.moveTo]};
      }
      const point=route.current.points[0]??state.pose;
      const x=point.x-state.pose.x,z=room==='gallery'?0:point.z-state.pose.z;
      remaining = Math.hypot(x, z);
      dx = x;
      dz = z;
    }
    if (room === 'gallery') {
      if (!dx) dx = -dz;
      dz = 0;
    }
    const length = Math.hypot(dx, dz);
    if (length) {
      dx /= length;
      dz /= length;
    }
  }
  const throttle = state.stick ? Math.hypot(state.stick.x, room === 'gallery' ? 0 : state.stick.y) : 1;
  const speed = !disabled && (dx || dz) ? throttle * walkingSpeed(room, state.keys.has('Shift') || state.gatheredWalk) : 0;
  const previousX = state.pose.x,
    previousZ = state.pose.z;
  state.velocity = THREE.MathUtils.damp(state.velocity, speed, speed ? 8 : 20, dt);
  if (!disabled) {
    const distance = Math.min(remaining, state.velocity * dt);
    const nextX=state.pose.x+dx*distance, nextZ=state.pose.z+dz*distance;
    if(room!=='home'||!inside({x:nextX,z:state.pose.z},bounds))state.pose.x=nextX;
    if(room!=='home'||!inside({x:state.pose.x,z:nextZ},bounds))state.pose.z=nextZ;
    if(distance>=remaining){route.current.points.shift();if(!route.current.points.length)state.moveTo=null;}
    state.pose.x = THREE.MathUtils.clamp(
      state.pose.x,
      room === 'home' ? -4.5 * roomWidth : -2.8,
      room === 'home' ? 4.5 * roomWidth : wall + menuOffset,
    );
    state.pose.z = THREE.MathUtils.clamp(
      state.pose.z,
      room === 'home' ? -6.4 - extra : 0.4,
      room === 'home' ? 5.4 : 1.5,
    );
    if (speed)
      state.facing = room === 'gallery' ? (dx > 0 ? Math.PI * 0.52 : -Math.PI * 0.52) : Math.atan2(dx, dz);
  }
  state.velocity = Math.min(
    state.velocity,
    travelSpeed(previousX, previousZ, state.pose.x, state.pose.z, dt),
  );
  if (
    room === 'home' &&
    !disabled &&
    state.pose.z < -5.5 - extra &&
    Math.abs(state.pose.x - 2.45 * roomWidth) < 1.2 * roomWidth &&
    performance.now() > doorway.current
  ) {
    doorway.current = performance.now() + 2000;
    state.keys.clear();
    onDoor();
  }
  if (
    room === 'gallery' &&
    !disabled &&
    state.pose.x < -2.5 && dx < 0 &&
    performance.now() > doorway.current
  ) {
    doorway.current = performance.now() + 2000;
    state.keys.clear();
    onDoor();
  }
  const finish = wall + menuOffset - .08;
  if (room === 'gallery' && !disabled && previousX < finish && state.pose.x >= finish) {
    onGalleryEnd();
  }
}
