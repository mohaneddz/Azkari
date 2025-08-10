import { Router, Route } from "@solidjs/router";
import { onCleanup, onMount, createSignal } from "solid-js";
import { listen } from "@tauri-apps/api/event";

import Titlebar from "@/layout/Titlebar";
import { routes } from "@/routes/Routes";
import { getStoreValue } from "@/utils/store";
import { createWindowAtStoredLocation } from "@/utils/windowUtils";
import { pickRandomZikr, readZikr } from "@/utils/zikrUtils";

function App() {
  const [delay, setDelay] = createSignal(0);
  const [enabled, setEnabled] = createSignal(false);
  const [counter, setCounter] = createSignal(0);
  let isOpening = false;

  const newWindow = async () => {
    try {
      const azkar = await readZikr();
      const text = pickRandomZikr(azkar);
      const height = Math.max(140, Math.ceil(text.length / 30) * 24 + 50);
      await createWindowAtStoredLocation(text, height);
    } catch {
      await createWindowAtStoredLocation("", 140);
    }
  };

  onMount(async () => {
    // Listen for backend "time-tick" events
    const unlisten = await listen<number>("time-tick", (event) => {
      console.log("tick", event.payload);
      if (!enabled()) return;

      setCounter((c) => {
        const next = c + 1;
        console.log("Counter:", next);
        if (next >= delay() && !isOpening) {
          isOpening = true;
          newWindow().finally(() => (isOpening = false));
          return 0; // reset after firing
        }
        return next;
      });
    });

    // Load stored settings
    Promise.all([getStoreValue("delay"), getStoreValue("enabled")]).then(
      ([d, en]) => {
        setDelay(Number(d) || 0);
        setEnabled(Boolean(en));
      }
    );

    // Clean up on component unmount
    onCleanup(() => unlisten());
  });

  return (
    <Router
      root={(props) => (
        <section class="h-screen w-screen flex flex-col">
          <Titlebar />
          <div class="flex-1 flex">{props.children}</div>
        </section>
      )}
    >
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
