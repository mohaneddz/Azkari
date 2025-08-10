export type TimerSubscriber = (secondsElapsed: number) => void;

const START_KEY = 'azkari_timer_start_ts';
const INTERVAL_MS = 1000;

interface GlobalTimer {
  startTs: number;
  subscribe: (cb: TimerSubscriber) => () => void;
  getSeconds: () => number;
  reset: () => void; // added
}

function ensureStartTimestamp(): number {
  try {
    const existing = localStorage.getItem(START_KEY);
    if (existing) {
      const ts = parseInt(existing, 10);
      if (Number.isFinite(ts) && ts > 0) return ts;
    }
  } catch {}
  const ts = Date.now();
  try { localStorage.setItem(START_KEY, String(ts)); } catch {}
  return ts;
}

function createGlobalTimer(): GlobalTimer {
  let startTs = ensureStartTimestamp(); // was const
  const subscribers = new Set<TimerSubscriber>();

  const getSeconds = () => Math.floor((Date.now() - startTs) / 1000);

  const tick = () => {
    const secs = getSeconds();
    subscribers.forEach((cb) => {
      try { cb(secs); } catch {}
    });
  };

  // Kick a tick immediately so subscribers can get the initial value
  tick();

  // Use window to hold the interval ID so HMR or re-imports don't create duplicates
  const w = window as any;
  if (!w.__AZKARI_TIMER_INTERVAL__) {
    w.__AZKARI_TIMER_INTERVAL__ = setInterval(tick, INTERVAL_MS);
  }

  const subscribe = (cb: TimerSubscriber) => {
    subscribers.add(cb);
    // Emit current value upon subscription
    try { cb(getSeconds()); } catch {}
    return () => subscribers.delete(cb);
  };

  const reset = () => {
    startTs = Date.now();
    try { localStorage.setItem(START_KEY, String(startTs)); } catch {}
    tick(); // notify subscribers immediately
  };

  return {
    get startTs() { return startTs; },
    subscribe,
    getSeconds,
    reset,
  };
}

// Expose a singleton on window to prevent duplicates across module reloads
declare global {
  interface Window { __AZKARI_GLOBAL_TIMER__?: GlobalTimer }
}

export function getGlobalTimer(): GlobalTimer {
  if (!window.__AZKARI_GLOBAL_TIMER__) {
    window.__AZKARI_GLOBAL_TIMER__ = createGlobalTimer();
  }
  return window.__AZKARI_GLOBAL_TIMER__;
}

// Initialize immediately on module import
getGlobalTimer();

export const subscribeTimer = (cb: TimerSubscriber) => getGlobalTimer().subscribe(cb);
export const getElapsedSeconds = () => getGlobalTimer().getSeconds();
export const resetGlobalTimer = () => getGlobalTimer().reset(); // added
