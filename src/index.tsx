// import { TrayIcon } from '@tauri-apps/api/tray};
import { render } from "solid-js/web";
import App from "./App";

import '@/styles/App.css';
import '@/styles/Theme.css';
import '@/styles/Titlebar.css';

import { initTray, cleanupTray } from '@/config/tray';
import { getCurrentWindow } from '@tauri-apps/api/window';

// initialize the tray only from the main window
const currentWindow = getCurrentWindow();
if (currentWindow.label === 'main') {
  void initTray();
  // ensure tray is closed only when the main window exits
  window.addEventListener('beforeunload', () => cleanupTray());
}

render(() => <App />, document.getElementById("root") as HTMLElement);