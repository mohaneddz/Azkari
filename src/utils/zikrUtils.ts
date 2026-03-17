import { invoke } from '@tauri-apps/api/core';
import { resolveResource } from '@tauri-apps/api/path';

type AzkarFile = {
	title: string;
	content: ZikrItem[];
};

type ZikrItem = {
	zekr: string;
	repeat: number;
	bless: string;
};

export type ZikrPeriod = 'morning' | 'evening';

const ZIKR_PATHS: Record<ZikrPeriod, string> = {
	morning: 'data/azkar_sabah.json',
	evening: 'data/azkar_massa.json',
};

const zikrCache = new Map<ZikrPeriod, string[]>();
const rotationPool = new Map<ZikrPeriod, string[]>();

function getCurrentZikrPeriod(date = new Date()): ZikrPeriod {
	// Keep same behavior: morning before noon, evening after noon.
	return date.getHours() < 12 ? 'morning' : 'evening';
}

function shuffle<T>(items: T[]): T[] {
	const arr = [...items];
	for (let i = arr.length - 1; i > 0; i -= 1) {
		const j = Math.floor(Math.random() * (i + 1));
		[arr[i], arr[j]] = [arr[j], arr[i]];
	}
	return arr;
}

async function readZikrForPeriod(period: ZikrPeriod): Promise<string[]> {
	const cached = zikrCache.get(period);
	if (cached && cached.length > 0) {
		return cached;
	}

	const path = await resolveResource(ZIKR_PATHS[period]);
	const content = await invoke<string>('read_file', { path });
	const parsed = await parseAzkar(JSON.parse(content));
	zikrCache.set(period, parsed);
	return parsed;
}

export async function getNextZikr(period = getCurrentZikrPeriod()): Promise<string> {
	const azkar = await readZikrForPeriod(period);
	if (azkar.length === 0) return '';

	let pool = rotationPool.get(period) ?? [];
	if (pool.length === 0) {
		pool = shuffle(azkar);
	}

	const next = pool.pop() ?? '';
	rotationPool.set(period, pool);
	return next;
}

export async function readZikr(filePath?: string): Promise<string[]> {
	try {
		if (filePath && typeof filePath === 'string') {
			const path = await resolveResource(filePath);
			const content = await invoke<string>('read_file', { path });
			return parseAzkar(JSON.parse(content));
		}

		const period = getCurrentZikrPeriod();
		return await readZikrForPeriod(period);
	} catch (error) {
		return Promise.reject(error);
	}
}

export async function parseAzkar(content: AzkarFile): Promise<string[]> {
	try {
		const data = Array.isArray(content?.content) ? content.content : [];
		const azkar = data
			.map((item: ZikrItem) => (item?.zekr ?? '').trim())
			.filter((value) => value.length > 0);
		return Array.from(new Set(azkar));
	} catch (error) {
		return Promise.reject(error);
	}
}

export async function readAzkar(number: number): Promise<string[]> {
	try {
		const period: ZikrPeriod = number % 2 === 0 ? 'morning' : 'evening';
		return await readZikrForPeriod(period);
	} catch (error) {
		return Promise.reject(error);
	}
}

export function pickRandomZikr(azkar: string[]): string {
	const randomIndex = Math.floor(Math.random() * azkar.length);
	return azkar?.[randomIndex] ?? '';
}
