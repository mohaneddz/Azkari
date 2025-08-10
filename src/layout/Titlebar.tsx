import { createSignal, onMount, Show } from 'solid-js';
import { getCurrentWindow, getAllWindows } from '@tauri-apps/api/window';
import { listen } from '@tauri-apps/api/event';

export default function Titlebar() {
  const appWindow = getCurrentWindow();

  const [isFullscreen, setIsFullscreen] = createSignal(false);
  const [isMaximized, setIsMaximized] = createSignal(false);
  const [isHidden, setIsHidden] = createSignal(false);

  const toggleFullscreen = async () => {
    const fullscreen = await appWindow.isFullscreen();
    const maximized = await appWindow.isMaximized();

    if (!fullscreen && maximized) {
      await appWindow.unmaximize();
      setTimeout(() => appWindow.setFullscreen(true), 50);
    } else {
      appWindow.setFullscreen(!fullscreen);
    }
  };

  // Sync state on mount + listen to window events
  onMount(async () => {
    setIsFullscreen(await appWindow.isFullscreen());
    setIsMaximized(await appWindow.isMaximized());

    const windowLabel = appWindow.label;
    if (windowLabel.startsWith('azkar')) {
      setIsHidden(true);
    }

    await listen('tauri://fullscreen', () => setIsFullscreen(true));
    await listen('tauri://enter-fullscreen', () => setIsFullscreen(true));
    await listen('tauri://exit-fullscreen', () => setIsFullscreen(false));

    await listen('tauri://maximize', () => setIsMaximized(true));
    await listen('tauri://unmaximize', () => setIsMaximized(false));

    // Start minimized to the taskbar (do not hide to tray)
    if (windowLabel === 'main') {
      await appWindow.setSkipTaskbar(false);
      await appWindow.hide();
    }

    await listen('tauri://resize', async () => {
      const max = await appWindow.isMaximized();
      setIsMaximized(max);
    });
  });

  // F11 toggle
  window.addEventListener("keydown", (e) => {
    if (e.key === "F11") {
      e.preventDefault();
      toggleFullscreen();
    }
  });

  return (
    <Show when={!isHidden()}>
      <div data-tauri-drag-region class="titlebar">
        <Show when={!isFullscreen()}>
          <button
            onClick={async () => {
              // minimize to tray via button
              await appWindow.hide();
              await appWindow.setSkipTaskbar(true);
            }}
            class="titlebar-button"
            id="titlebar-minimize"
          >
            {/* inline minimize icon */}
            <svg width="18" height="18" viewBox="0 0 24 24" aria-label="minimize">
              <rect x="5" y="11.5" width="14" height="1.5" fill="currentColor" />
            </svg>
          </button>

          <button
            onClick={async () => {
              await appWindow.toggleMaximize();
              const max = await appWindow.isMaximized();
              setIsMaximized(max);
            }}
            class="titlebar-button"
            id="titlebar-maximize"
          >
            <Show when={!isMaximized()}>
              {/* inline maximize icon */}
              <svg width="18" height="18" viewBox="0 0 24 24" aria-label="maximize">
                <rect x="6" y="6" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" />
              </svg>
            </Show>
            <Show when={isMaximized()}>
              {/* inline restore icon */}
              <svg width="18" height="18" viewBox="0 0 24 24" aria-label="restore">
                <rect x="8" y="8" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.5" />
                <rect x="6" y="6" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.5" />
              </svg>
            </Show>
          </button>

          <button
            onClick={async () => {
              // close all windows
              const windows = await getAllWindows();
              await Promise.all(windows.map(w => w.close()));
            }}
            class="titlebar-button"
            id="titlebar-close"
          >
            {/* inline close icon */}
            <svg width="18" height="18" viewBox="0 0 24 24" aria-label="close">
              <path d="M7 7 L17 17 M17 7 L7 17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            </svg>
          </button>
        </Show>
      </div>
    </Show>
  );
}
