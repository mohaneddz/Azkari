import { TrayIcon } from '@tauri-apps/api/tray';
import { defaultWindowIcon } from '@tauri-apps/api/app';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { Menu } from '@tauri-apps/api/menu';

let trayRef: TrayIcon | null = null;
let initializing = false;

export async function initTray() {
  const appWindow = getCurrentWindow();
  if (appWindow.label !== 'main') return; // only main can init the tray
  if (trayRef || initializing) return;
  initializing = true;
  try {
    const menu = await Menu.new({
      items: [
        {
          id: 'open',
          text: 'Open',
          action: async () => {
            await appWindow.show();
            await appWindow.setSkipTaskbar(false);
            try { await appWindow.unminimize(); } catch {}
            try { await appWindow.setFocus(); } catch {}
          },
        },
        {
          id: 'quit',
          text: 'Quit',
          action: () => {
            appWindow.close();
          },
        },
      ],
    });

    const icon = (await defaultWindowIcon()) ?? undefined; 

    trayRef = await TrayIcon.new({
      tooltip: 'Your reminder of Allah!',
      menu,
      menuOnLeftClick: false,
      icon,
      action(event) {
        if (event.type === 'Click' && event.button === 'Left') {
          void (async () => {
            const visible = await appWindow.isVisible();
            if (visible) {
              await appWindow.hide();
              await appWindow.setSkipTaskbar(true);
            } else {
              await appWindow.show();
              await appWindow.setSkipTaskbar(false);
              try { await appWindow.unminimize(); } catch {}
              try { await appWindow.setFocus(); } catch {}
            }
          })();
        }
      },
    });
  } finally {
    initializing = false;
  }
}

export function cleanupTray() {
  trayRef?.close();
  trayRef = null;
}
