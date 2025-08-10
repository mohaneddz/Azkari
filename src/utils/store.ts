import { load, Store } from '@tauri-apps/plugin-store';

let store: Store;

const defaultValues = {
	autostart: false,
	location: 'top-right',
	duration: 10,
	delay: 45,
	enabled: true,
};

export const initStore = async (filename = 'store.json') => {
	store = await load(filename, { autoSave: true });

	// Ensure default values are applied for missing keys
	for (const [key, value] of Object.entries(defaultValues)) {
		const existingValue = await store.get(key);
		if (existingValue === null || existingValue === undefined) {
			await store.set(key, value);
		}
	}

	return store;
};

initStore();

export const setStoreValue = async <T>(key: string, value: T): Promise<void> => {
	if (!store) {
		throw new Error('Store not initialized');
	}
	await store.set(key, value);
};

export const getStoreValue = async <T>(key: string): Promise<T | null> => {
	if (!store) {
		console.warn('Store not initialized, initializing now...');
		await initStore();
	}
	const value = await store.get<T>(key);
	return value ?? null;
};

export const deleteStoreKey = async (key: string): Promise<void> => {
	if (!store) throw new Error('Store not initialized');
	await store.delete(key);
};

export const clearStore = async (): Promise<void> => {
	if (!store) throw new Error('Store not initialized');
	await store.clear();
};

export const saveStore = async (): Promise<void> => {
	if (!store) throw new Error('Store not initialized');
	await store.save();
};

export const entries = async (): Promise<[string, any][]> => {
	if (!store) throw new Error('Store not initialized');
	return await store.entries();
};

export const keys = async (): Promise<string[]> => {
	if (!store) throw new Error('Store not initialized');
	return await store.keys();
};

export const values = async (): Promise<any[]> => {
	if (!store) throw new Error('Store not initialized');
	return await store.values();
};
