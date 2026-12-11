'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * A choice that waits for intent. Leaning on an option (hover, focus) takes effect only once it has rested there for
 * `wait` ms, so sweeping past titles on the way to another changes nothing; a deliberate choice (a tap) is at once.
 */
export function steadyChoice<T>(set: (value: T) => void, wait: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cancel = () => clearTimeout(timer);
  return {
    lean: (value: T) => { cancel(); timer = setTimeout(() => set(value), wait); },
    choose: (value: T) => { cancel(); set(value); },
    cancel,
  };
}

/** The menu's chosen painting: steady while the pointer or focus passes over titles. */
export function useSteadyChoice<T>(initial: T, wait = 180) {
  const [value, set] = useState(initial);
  const choice = useRef(steadyChoice(set, wait)).current;
  useEffect(() => choice.cancel, [choice]);
  return [value, choice] as const;
}
