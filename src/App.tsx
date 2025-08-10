import { Router, Route } from "@solidjs/router";
import { onCleanup, onMount, createSignal, createEffect } from "solid-js";

import Titlebar from "@/layout/Titlebar";
import { routes } from "@/routes/Routes";
import { subscribeTimer, resetGlobalTimer } from "@/utils/globalTimer";
import { getStoreValue } from "@/utils/store";
import { createWindowAtStoredLocation } from "@/utils/windowUtils";
import { pickRandomZikr, readZikr } from "@/utils/zikrUtils";

function App() {
  const [elapsed, setElapsed] = createSignal(0);
  const [delay, setDelay] = createSignal(0);
  const [enabled, setEnabled] = createSignal(false);

  const newWindow = async () => {
    try {
      const azkar = await readZikr();
      const text = pickRandomZikr(azkar);
      const linesCount = Math.ceil(text.length / 30);
      const lineHeight = 24;
      const padding = 50;
      const height = Math.max(140, linesCount * lineHeight + padding);
      await createWindowAtStoredLocation(text, height);
      lastFired = 0;
    } catch (err) {
      console.error("Failed to read zikr:", err);
      await createWindowAtStoredLocation("", 140);
      lastFired = 0;
    }
  };

  onMount(() => {
    const unsubscribe = subscribeTimer((secs) => setElapsed(secs));
    getStoreValue("delay").then(setDelay);
    getStoreValue("enabled").then(setEnabled);
    // console.log("App mounted :", elapsed(), delay(), enabled());
    onCleanup(() => unsubscribe());
  });

  // Trigger a new window whenever the elapsed time reaches the configured delay.
  // Repeats every `delay` seconds without resetting the global timer.
  let lastFired = 0;
  createEffect(() => {
    const sec = elapsed();

    // refresh settings every 60 seconds based on elapsed time
    if (sec % 60 === 0) {
      getStoreValue("delay").then(setDelay);
      getStoreValue("enabled").then(setEnabled);
    }

    const d = Number(delay()) * 60;
    if (!Number.isFinite(d) || d <= 0) return;
    if (sec - lastFired >= d) {
      enabled() && newWindow();
      lastFired = sec;
      resetGlobalTimer();
    }
  });

  return (
    <Router
      root={(props) => (
        <section class="h-screen w-screen overflow-hidden flex flex-col">
          <Titlebar />
          <div class="flex-1 flex">{props.children}</div>
          <div class="fixed bottom-2 right-4 text-xs text-white/60 px-2 py-1">Uptime: {elapsed()} / {delay() * 60} (s)</div>
        </section>
      )}>
      {routes.map(({ path, component: C, children }) => (
        <Route path={path} component={C}>
          {children?.map(({ path, component }) => (
            <Route path={path} component={component} />
          ))}
        </Route>
      ))}
    </Router>
  );
}

export default App;