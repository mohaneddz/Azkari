import { invoke } from '@tauri-apps/api/core';
import { resolveResource } from '@tauri-apps/api/path';

type azkar = {
	title: string;
	content: zikr[];
};

type zikr = {
	zekr: string;
	repeat: number;
	bless: string;
};

const paths = ['data/azkar_sabah.json', 'data/azkar_massa.json'];

export async function readZikr(filePath?: string): Promise<string[]> {
	try {
		// Make sure filePath is string, otherwise fallback
		let path: string;
		// get current time, if it's morning, use azkar_massa [0], if it's evening, use azkar_sabah [1]

		if (filePath && typeof filePath === 'string') {
			path = filePath;
		} else {
			const hour = new Date().getHours();
			path = await resolveResource(paths[hour < 12 ? 0 : 1]);
		}
		// console.log('Reading Zikr from:', path);
		const content = await invoke<string>('read_file', { path });
		const final = await parseAzkar(JSON.parse(content));
		// console.log('Zikr content:', final);
		return final;
	} catch (error) {
		return Promise.reject(error);
	}
}

export async function parseAzkar(content: azkar): Promise<string[]> {
	try {
		const data = content.content;
		const azkar = data.map((item: zikr) => item.zekr.trim());
		return azkar;
	} catch (error) {
		return Promise.reject(error);
	}
}

export async function readAzkar(number: number): Promise<string[]> {
	try {
		number < 0 && (number = 0);
		number >= paths.length && (number %= paths.length);
		const path = await resolveResource(paths[number]);
		const content = await invoke<string>('read_file', { path });
		const final = await parseAzkar(JSON.parse(content));
		return final;
	} catch (error) {
		return Promise.reject(error);
	}
}

export function pickRandomZikr(azkar: string[]): string {
	const randomIndex = Math.floor(Math.random() * azkar.length);
	return azkar?.[randomIndex] ?? '';
}
