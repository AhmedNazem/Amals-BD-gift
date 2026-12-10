'use client';
import { useEffect, useRef, useState } from 'react';

const carriesFiles = (event: DragEvent) => [...(event.dataTransfer?.types ?? [])].includes('Files');

/**
 * While the editor is open, a file dropped anywhere on the page becomes the painting's image,
 * instead of the browser leaving the page to open it. Returns whether a file is held over the page.
 */
export function useFileDrop(onFile: (file: File) => void, enabled: boolean) {
  const [over, setOver] = useState(false);
  const handler = useRef(onFile), allowed = useRef(enabled);
  handler.current = onFile;
  allowed.current = enabled;
  useEffect(() => {
    let depth = 0;
    const enter = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      depth += 1;
      setOver(true);
    };
    const leave = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      depth = Math.max(0, depth - 1);
      if (!depth) setOver(false);
    };
    const hover = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = allowed.current ? 'copy' : 'none';
    };
    const drop = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      depth = 0;
      setOver(false);
      const file = event.dataTransfer?.files[0];
      if (file && allowed.current) handler.current(file);
    };
    const events = [['dragenter', enter], ['dragleave', leave], ['dragover', hover], ['drop', drop]] as const;
    events.forEach(([name, listener]) => window.addEventListener(name, listener));
    return () => events.forEach(([name, listener]) => window.removeEventListener(name, listener));
  }, []);
  return over && enabled;
}
