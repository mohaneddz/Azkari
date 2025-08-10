import { WebviewWindow } from '@tauri-apps/api/webviewWindow';
import { getAllWindows, LogicalSize, LogicalPosition } from '@tauri-apps/api/window';
import { getStoreValue } from '@/utils/store';

function generateRandomHash() {
  return Math.random().toString(36).substring(2, 10); // 8-char random hash
}

const AZKAR_PREFIX = 'azkar_';

// Close any existing azkar_* windows to enforce single popup
async function closeAzkarWindows() {
  try {
    const windows = await getAllWindows();
    const toClose = windows.filter((w) => w.label.startsWith(AZKAR_PREFIX));
    await Promise.allSettled(toClose.map((w) => w.close()));
  } catch (e) {
    console.error('Failed closing existing Azkar windows:', e);
  }
}

export async function createWindowAtStoredLocation(
  text = '',
  width = 320,
  height = 240
) {
  // For debugging, use fixed label, comment this out after testing
  // const label = `${AZKAR_PREFIX}test`;
  const label = `${AZKAR_PREFIX}${generateRandomHash()}`; // Dynamic label

  const margin = 8;

  // Close existing windows before opening new one
  await closeAzkarWindows();

  const screenWidth = window.screen.availWidth;
  const screenHeight = window.screen.availHeight;

  const storedLocation = (await getStoreValue('location')) as string | undefined;
  const loc = typeof storedLocation === 'string' ? storedLocation : 'top-right';

  let targetX = margin;
  let targetY = margin;
  let startX = targetX;
  let startY = targetY;
  let slideDirection: 'left' | 'right' | 'up' | 'down' = 'left';

  switch (loc) {
    case 'top-right':
      targetX = Math.max(0, screenWidth - width - margin);
      targetY = margin;
      startX = screenWidth + width;
      slideDirection = 'left';
      break;
    case 'top-left':
      targetX = margin;
      targetY = margin;
      startX = -width;
      slideDirection = 'right';
      break;
    case 'bottom-right':
      targetX = Math.max(0, screenWidth - width - margin);
      targetY = Math.max(0, screenHeight - height - margin);
      startX = screenWidth + width;
      slideDirection = 'left';
      break;
    case 'bottom-left':
      targetX = margin;
      targetY = Math.max(0, screenHeight - height - margin);
      startX = -width;
      slideDirection = 'right';
      break;
    case 'middle-left':
      targetX = margin;
      targetY = Math.round((screenHeight - height) / 2);
      startX = -width;
      slideDirection = 'right';
      break;
    case 'middle-right':
      targetX = Math.max(0, screenWidth - width - margin);
      targetY = Math.round((screenHeight - height) / 2);
      startX = screenWidth + width;
      slideDirection = 'left';
      break;
    case 'middle-top':
      targetX = Math.round((screenWidth - width) / 2);
      targetY = margin;
      startY = -height;
      slideDirection = 'down';
      break;
    case 'middle-bottom':
      targetX = Math.round((screenWidth - width) / 2);
      targetY = Math.max(0, screenHeight - height - margin);
      startY = screenHeight + height;
      slideDirection = 'up';
      break;
    default:
      targetX = Math.max(0, screenWidth - width - margin);
      targetY = margin;
      startX = screenWidth + width;
      slideDirection = 'left';
  }

  if (slideDirection === 'left' || slideDirection === 'right') {
    startY = targetY;
  } else {
    startX = targetX;
  }

  const win = new WebviewWindow(label, {
    url: `/notification${text ? `?text=${encodeURIComponent(text)}` : ''}`,
    title: `Azkar - ${label}`,
    decorations: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    width,
    height,
    resizable: true,
    visible: false,
  });

  win.once('tauri://created', async () => {
    try {
      const rawDuration = await getStoreValue('duration');
      const parsed = parseInt(String(rawDuration), 10);
      const durationSec = Number.isFinite(parsed) && parsed > 0 ? parsed : 10;

      // Clamp between 1 and 600 seconds
      const durationMs = Math.min(600, Math.max(1, durationSec)) * 1000;

      console.log(`Showing window "${label}" for ${durationMs} ms`);

      await initializeWindow(
        win,
        width,
        height,
        startX,
        startY,
        targetX,
        targetY,
        durationMs,
        slideDirection
      );
    } catch (error) {
      console.error('Error initializing Azkar window:', error);
    }
  });

  win.once('tauri://error', (err) => {
    console.error('Error creating Azkar window:', err);
  });
}

export async function closeExistingWindow(label: string) {
  const windows = await getAllWindows();
  const existing = windows.find((w) => w.label === label);
  if (existing) await existing.close();
}

export async function initializeWindow(
  win: WebviewWindow,
  width: number,
  height: number,
  startX: number,
  startY: number,
  targetX: number,
  targetY: number,
  duration = 5000,
  slideDirection: 'left' | 'right' | 'up' | 'down'
) {
  await win.setSize(new LogicalSize(width, height));
  await win.setPosition(new LogicalPosition(startX, startY));
  await win.show();

  await slideInWindow(win, startX, startY, targetX, targetY, slideDirection);

  console.log(`Window ${win.label} slid in, will stay for ${duration} ms`);

  setTimeout(() => {
    console.log(`Starting slide out and close for window ${win.label}`);
    slideOutAndCloseWindow(win, targetX, targetY, startX, startY, slideDirection);
  }, duration);
}

function isWindowAlive(label: string) {
  try {
    const alive = !!WebviewWindow.getByLabel(label);
    console.log(`Window "${label}" alive: ${alive}`);
    return alive;
  } catch (e) {
    console.log(`Window "${label}" is not alive (error):`, e);
    return false;
  }
}

export function slideInWindow(
  win: WebviewWindow,
  currentX: number,
  currentY: number,
  targetX: number,
  targetY: number,
  direction: 'left' | 'right' | 'up' | 'down',
  interval = 10
): Promise<void> {
  return new Promise((resolve) => {
    const step = 20;
    let done = false;

    const slide = setInterval(async () => {
      if (!isWindowAlive(win.label)) {
        clearInterval(slide);
        if (!done) { done = true; resolve(); }
        return;
      }
      try {
        if (direction === 'left') {
          currentX -= step;
          if (currentX <= targetX) {
            currentX = targetX;
            clearInterval(slide);
            await win.setPosition(new LogicalPosition(currentX, targetY));
            if (!done) { done = true; resolve(); }
            return;
          }
          await win.setPosition(new LogicalPosition(currentX, targetY));
        } else if (direction === 'right') {
          currentX += step;
          if (currentX >= targetX) {
            currentX = targetX;
            clearInterval(slide);
            await win.setPosition(new LogicalPosition(currentX, targetY));
            if (!done) { done = true; resolve(); }
            return;
          }
          await win.setPosition(new LogicalPosition(currentX, targetY));
        } else if (direction === 'up') {
          currentY -= step;
          if (currentY <= targetY) {
            currentY = targetY;
            clearInterval(slide);
            await win.setPosition(new LogicalPosition(targetX, currentY));
            if (!done) { done = true; resolve(); }
            return;
          }
          await win.setPosition(new LogicalPosition(targetX, currentY));
        } else {
          // down
          currentY += step;
          if (currentY >= targetY) {
            currentY = targetY;
            clearInterval(slide);
            await win.setPosition(new LogicalPosition(targetX, currentY));
            if (!done) { done = true; resolve(); }
            return;
          }
          await win.setPosition(new LogicalPosition(targetX, currentY));
        }
      } catch (e: any) {
        const msg = String(e?.message || e || '').toLowerCase();
        clearInterval(slide);
        if (!msg.includes('not found')) {
          console.error('slideInWindow error', e);
        }
        if (!done) { done = true; resolve(); }
      }
    }, interval);
  });
}

async function slideOutAndCloseWindow(
  win: WebviewWindow,
  targetX: number,
  targetY: number,
  startX: number,
  startY: number,
  direction: 'left' | 'right' | 'up' | 'down',
  interval = 10
) {
  const step = 20;
  let currentX = targetX;
  let currentY = targetY;

  async function slideStep() {
    if (!isWindowAlive(win.label)) {
      return;
    }

    try {
      if (direction === 'left') {
        currentX += step;
        if (currentX >= startX) {
          await win.close();
          return;
        }
        await win.setPosition(new LogicalPosition(currentX, targetY));
      } else if (direction === 'right') {
        currentX -= step;
        if (currentX <= startX) {
          await win.close();
          return;
        }
        await win.setPosition(new LogicalPosition(currentX, targetY));
      } else if (direction === 'up') {
        currentY += step;
        if (currentY >= startY) {
          await win.close();
          return;
        }
        await win.setPosition(new LogicalPosition(targetX, currentY));
      } else {
        // down
        currentY -= step;
        if (currentY <= startY) {
          await win.close();
          return;
        }
        await win.setPosition(new LogicalPosition(targetX, currentY));
      }
      setTimeout(slideStep, interval);
    } catch (e: any) {
      const msg = String(e?.message || e || '').toLowerCase();
      if (!msg.includes('not found')) {
        console.error('slideOutAndCloseWindow error', e);
      }
    }
  }

  slideStep();
}