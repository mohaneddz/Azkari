// import { TrayIcon } from '@tauri-apps/api/tray};
import { render } from "solid-js/web";
import App from "./App";

import '@/styles/App.css';
import '@/styles/Theme.css';
import '@/styles/Titlebar.css';

import { initTray, cleanupTray } from '@/config/tray';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { enable, disable, isEnabled } from '@tauri-apps/plugin-autostart';
import { getStoreValue } from '@/utils/store';

async function syncAutostartSetting() {
  const storedAutostart = await getStoreValue<boolean>('autostart');
  const shouldEnable = storedAutostart ?? true;
  const currentlyEnabled = await isEnabled();

  if (shouldEnable && !currentlyEnabled) {
    await enable();
  } else if (!shouldEnable && currentlyEnabled) {
    await disable();
  }
}

// initialize the tray only from the main window
const currentWindow = getCurrentWindow();
if (currentWindow.label === 'main') {
  void syncAutostartSetting();
  void initTray();
  // ensure tray is closed only when the main window exits
  window.addEventListener('beforeunload', () => cleanupTray());
}

render(() => <App />, document.getElementById("root") as HTMLElement);
