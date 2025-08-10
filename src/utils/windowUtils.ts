import { WebviewWindow } from '@tauri-apps/api/webviewWindow';
import { getAllWindows, LogicalSize, LogicalPosition } from '@tauri-apps/api/window';
import { getStoreValue } from '@/utils/store';

export async function createWindowAtStoredLocation(
  text = '',
  width = 320,
  height = 240
) {
  const label = 'azkar_popup';
  const margin = 8;

  await closeExistingWindow(label);

  const screenWidth = window.screen.availWidth;
  const screenHeight = window.screen.availHeight;

  // read stored location (one of LOCATIONS), fallback to 'top-right'
  const storedLocation = (await getStoreValue('location')) as string | undefined;
  const loc = typeof storedLocation === 'string' ? storedLocation : 'top-right';

  // compute target position and start position + slide direction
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
      // fallback to top-right
      targetX = Math.max(0, screenWidth - width - margin);
      targetY = margin;
      startX = screenWidth + width;
      slideDirection = 'left';
  }

  // If startY wasn't explicitly set for horizontal slides, keep it equal to targetY
  if (slideDirection === 'left' || slideDirection === 'right') {
    startY = targetY;
  } else {
    // vertical slides: startX should be the targetX
    startX = targetX;
  }

  const win = new WebviewWindow(label, {
    url: `/notification${text ? `?text=${encodeURIComponent(text)}` : ''}`,
    title: 'Azkar',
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
      const storedDuration = (await getStoreValue('duration')) as number | undefined;
      const durationMs = typeof storedDuration === 'number' && storedDuration > 0 ? storedDuration * 1000 : 4000;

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
  setTimeout(() => slideOutAndCloseWindow(win, targetX, targetY, startX, startY, slideDirection), duration);
}

// Slide in animation according to direction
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
    const slide = setInterval(async () => {
      try {
        if (direction === 'left') {
          currentX -= step;
          if (currentX <= targetX) {
            currentX = targetX;
            clearInterval(slide);
            await win.setPosition(new LogicalPosition(currentX, targetY));
            resolve();
            return;
          }
          await win.setPosition(new LogicalPosition(currentX, targetY));
        } else if (direction === 'right') {
          currentX += step;
          if (currentX >= targetX) {
            currentX = targetX;
            clearInterval(slide);
            await win.setPosition(new LogicalPosition(currentX, targetY));
            resolve();
            return;
          }
          await win.setPosition(new LogicalPosition(currentX, targetY));
        } else if (direction === 'up') {
          currentY -= step;
          if (currentY <= targetY) {
            currentY = targetY;
            clearInterval(slide);
            await win.setPosition(new LogicalPosition(targetX, currentY));
            resolve();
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
            resolve();
            return;
          }
          await win.setPosition(new LogicalPosition(targetX, currentY));
        }
      } catch (e) {
        console.error('slideInWindow error', e);
      }
    }, interval);
  });
}

// Slide out and close window animation according to direction
function slideOutAndCloseWindow(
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

  const slideOut = setInterval(async () => {
    try {
      if (direction === 'left') {
        currentX += step;
        if (currentX >= startX) {
          clearInterval(slideOut);
          await win.close();
          return;
        }
        await win.setPosition(new LogicalPosition(currentX, targetY));
      } else if (direction === 'right') {
        currentX -= step;
        if (currentX <= startX) {
          clearInterval(slideOut);
          await win.close();
          return;
        }
        await win.setPosition(new LogicalPosition(currentX, targetY));
      } else if (direction === 'up') {
        currentY += step;
        if (currentY >= startY) {
          clearInterval(slideOut);
          await win.close();
          return;
        }
        await win.setPosition(new LogicalPosition(targetX, currentY));
      } else {
        // down
        currentY -= step;
        if (currentY <= startY) {
          clearInterval(slideOut);
          await win.close();
          return;
        }
        await win.setPosition(new LogicalPosition(targetX, currentY));
      }
    } catch (e) {
      console.error('slideOutAndCloseWindow error', e);
    }
  }, interval);
}
