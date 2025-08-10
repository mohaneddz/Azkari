import { onMount } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { createSignal } from 'solid-js';
import { createWindowAtStoredLocation } from '@/utils/windowUtils';
import { pickRandomZikr, readZikr } from '@/utils/zikrUtils';
import { getStoreValue, setStoreValue } from '@/utils/store';

export default function useMain() {
	const navigate = useNavigate();
	const [enabled, setEnabled] = createSignal(false);

	const handleSettingsClick = () => navigate('/settings');
	const handleAboutClick = () => navigate('/about');
	const ToggleEnabled = () => {
		if (!enabled()) {
			console.log('Enabling Azkari...');
			setEnabled(true);
			setStoreValue('enabled', true);
		}else{
			console.log('Disabling Azkari...');
			setEnabled(false);
			setStoreValue('enabled', false);
		}
	};

	const newWindow = async () => {
		try {
			const azkar = await readZikr();
			const text = pickRandomZikr(azkar);
			const linesCount = Math.ceil(text.length / 30);
			const lineHeight = 24;
			const padding = 20;
			const height = Math.max(140, linesCount * lineHeight + padding);
			await createWindowAtStoredLocation(text, height);
		} catch (err) {
			console.error('Failed to read zikr:', err);
			await createWindowAtStoredLocation('', 140);
		}
	};

	onMount(async () => {
		const storedEnabled = await getStoreValue('enabled');
		console.log('Stored enabled value:', storedEnabled);
		typeof storedEnabled === 'boolean' && setEnabled(storedEnabled);
	});

	return {
		enabled,
		handleSettingsClick,
		handleAboutClick,
		newWindow,
		ToggleEnabled,
	};
}
