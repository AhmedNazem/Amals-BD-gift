import { useEffect, useState, useRef } from 'react';

const preference = 'amal-atelier-music';
// A four-bar, freely spaced original phrase for felt keys and a low drone.
const bars = [
  [50, 57, 64, 69, 66],
  [47, 54, 62, 66, 69],
  [43, 55, 62, 71, 69],
  [45, 57, 64, 67, 62],
];
export function useAtelierMusic() {
  const unlocked = useRef<AudioContext | null>(null);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    try {
      setEnabled(localStorage.getItem(preference) === 'on');
    } catch {
      // Sound stays off if this browser blocks local preferences.
    }
  }, []);
  useEffect(() => {
    if (!enabled || !window.AudioContext) return;
    const audio = unlocked.current ?? new AudioContext();
    unlocked.current = null;
    const master = audio.createGain();
    master.gain.value = 0.12;
    master.connect(audio.destination);
    let beat = 0,
      next = audio.currentTime + 0.12;
    const schedule = () => {
      if (audio.state !== 'running' || document.hidden) return;
      next = Math.max(audio.currentTime + 0.03, next);
      while (next < audio.currentTime + 0.65) {
        const index = beat % 5;
        const note = bars[Math.floor(beat / 5) % bars.length][index];
        const voice = audio.createOscillator();
        const envelope = audio.createGain();
        voice.type = index === 0 ? 'sine' : 'triangle';
        voice.frequency.value = 440 * 2 ** ((note - 69) / 12);
        envelope.gain.setValueAtTime(0.0001, next);
        envelope.gain.exponentialRampToValueAtTime(index === 0 ? 0.27 : 0.12, next + 0.12);
        envelope.gain.exponentialRampToValueAtTime(0.0001, next + 3.6);
        voice.connect(envelope).connect(master);
        voice.start(next);
        voice.stop(next + 3.65);
        voice.onended = () => {
          voice.disconnect();
          envelope.disconnect();
        };
        next += [1.65, 0.82, 1.24, 0.82, 2.07][index];
        beat++;
      }
    };
    const resume = () => {
      if (!document.hidden && audio.state === 'suspended')
        void audio
          .resume()
          .then(schedule)
          .catch(() => {});
    };
    const visibility = () => {
      if (document.hidden) void audio.suspend().catch(() => {});
      else resume();
    };
    resume();
    document.addEventListener('pointerdown', resume);
    document.addEventListener('keydown', resume);
    document.addEventListener('visibilitychange', visibility);
    const timer = window.setInterval(schedule, 250);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('pointerdown', resume);
      document.removeEventListener('keydown', resume);
      document.removeEventListener('visibilitychange', visibility);
      void audio.close().catch(() => {});
    };
  }, [enabled]);
  return {
    enabled,
    toggle: () => {
      const value = !enabled;
      if(value && window.AudioContext){const ctx = new AudioContext();unlocked.current=ctx;void ctx.resume().catch(()=>{});}
      try {
        localStorage.setItem(preference, value ? 'on' : 'off');
      } catch {
        // The current session can play music without storing the preference.
      }
      setEnabled(value);
    },
  };
}
