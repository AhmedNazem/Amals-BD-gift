type Position = { timeline:string; index:number };
type Check = () => Promise<boolean>;
const key = 'amalHistory';
const checks = new Set<Check>();
let installed = false;

function position(state: unknown): Position | null {
  const value = (state as Record<string, unknown> | null)?.[key] as Position | undefined;
  return value && typeof value.timeline === 'string' && Number.isInteger(value.index) ? value : null;
}

/** Track real entries before Next.js wraps History, preserving all router state. */
export function installHistoryGuard() {
  if (installed) return;
  installed = true;
  const push = history.pushState;
  const replace = history.replaceState;
  let current = position(history.state) ?? { timeline:crypto.randomUUID(), index:0 };
  let target: Position | null = null;
  let deciding = false;
  let allowed: number | null = null;
  const stamp = (state: unknown, at: Position) => ({ ...(state as object | null), [key]:at });
  replace.call(history, stamp(history.state,current), '', location.href);
  history.pushState = function(state, unused, url) {
    const next = { ...current, index:current.index + 1 };
    push.call(this,stamp(state,next),unused,url);
    current = next;
    target = null;
  };
  history.replaceState = function(state, unused, url) {
    replace.call(this,stamp(state,current),unused,url);
  };

  const decide = async () => {
    if (deciding || !target) return;
    deciding = true;
    const destination = target;
    let accepted = true;
    try {
      for (const check of checks) {
        if (!await check()) { accepted = false; break; }
      }
    } catch { accepted = false; }
    deciding = false;
    if (target !== destination) return;
    target = null;
    if (accepted) {
      allowed = destination.index;
      history.go(destination.index - current.index);
    }
  };

  window.addEventListener('popstate', event => {
    const next = position(event.state);
    if (!next || next.timeline !== current.timeline) {
      current = next ?? { timeline:crypto.randomUUID(), index:0 };
      target = null;
      return;
    }
    if (allowed === next.index) {
      allowed = null;
      current = next;
      return;
    }
    const delta = next.index - current.index;
    if (target) {
      event.stopImmediatePropagation();
      if (delta) history.go(-delta);
      else void decide();
      return;
    }
    if (!delta || !checks.size) { current = next; return; }
    event.stopImmediatePropagation();
    target = next;
    // Restore the current entry before showing a dialog or making a decision.
    history.go(-delta);
  });
}

/** The editor owns its confirmation and removes its check when clean or unmounted. */
export function registerHistoryCheck(check: Check) {
  checks.add(check);
  return () => { checks.delete(check); };
}
