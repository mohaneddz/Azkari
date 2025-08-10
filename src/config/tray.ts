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

    const icon = (await defaultWindowIcon()) ?? undefined; // fix TS: null -> undefined

    trayRef = await TrayIcon.new({
      tooltip: 'Your AllNighter Companion!',
      menu,
      menuOnLeftClick: false,
      icon,
      action(event) {
        if (event.type === 'Click' && event.button === 'Left') {
          appWindow.show();
          appWindow.setSkipTaskbar(false);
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