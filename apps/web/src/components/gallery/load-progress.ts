type ProgressStore = {
  getState: () => { loaded: number; total: number };
  subscribe: (listener: () => void) => () => void;
};

/** The loader's share, out of 90: the last tenth waits for the room's first frame. */
export function progressPercent(loaded: number, total: number) {
  return total ? Math.min(90, Math.round((loaded / total) * 90)) : 0;
}

/**
 * three.js says a texture has started loading while React is still rendering the painting that asked for it.
 * Reporting then would change another component mid-render, so report just afterwards, once per burst.
 */
export function watchLoadProgress(store: ProgressStore, report: (value: number) => void,
  defer: (task: () => void) => void = queueMicrotask) {
  let queued = false, live = true;
  const send = () => {
    queued = false;
    if (!live) return;
    const { loaded, total } = store.getState();
    report(progressPercent(loaded, total));
  };
  send();
  const stop = store.subscribe(() => {
    if (queued) return;
    queued = true;
    defer(send);
  });
  return () => { live = false; stop(); };
}
