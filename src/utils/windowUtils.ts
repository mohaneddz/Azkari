import { WebviewWindow } from '@tauri-apps/api/webviewWindow';
import { getAllWindows, LogicalSize, LogicalPosition } from '@tauri-apps/api/window';

export async function createTopRightWindow(text = '', height: number) {
	const label = 'azkar_popup';
	const width = 320;
	const margin = 8;

	await closeExistingWindow(label);

	const screenWidth = window.screen.availWidth;
	const targetX = Math.max(0, screenWidth - width - margin);
	const targetY = margin;
	const startX = screenWidth + width;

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
		await initializeWindow(win, width, height, startX, targetX, targetY, 50000);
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
	targetX: number,
	targetY: number,
	duration = 5000
) {
	await win.setSize(new LogicalSize(width, height));
	await win.setPosition(new LogicalPosition(startX, targetY));
	await win.show();

	await slideInWindow(win, startX, targetX, targetY);
	setTimeout(() => slideOutAndCloseWindow(win, targetX, startX, targetY), duration);
}

export async function slideInWindow(win: WebviewWindow, startX: number, targetX: number, targetY: number) {
	let currentX = startX;
	const step = 20;
	const interval = 10;
	const slideIn = setInterval(async () => {
		currentX -= step;
		if (currentX <= targetX) {
			currentX = targetX;
			clearInterval(slideIn);
		}
		await win.setPosition(new LogicalPosition(currentX, targetY));
	}, interval);
}

function slideOutAndCloseWindow(win: WebviewWindow, targetX: number, startX: number, targetY: number) {
	let outX = targetX;
	const step = 20;
	const interval = 10;
	const slideOut = setInterval(async () => {
		outX += step;
		if (outX >= startX) {
			clearInterval(slideOut);
			await win.close();
			return;
		}
		await win.setPosition(new LogicalPosition(outX, targetY));
	}, interval);
}