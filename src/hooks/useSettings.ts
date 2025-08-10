import { createSignal, onMount } from 'solid-js';
import { getStoreValue, setStoreValue } from '@/utils/store';
import { LOCATIONS } from '@/config/constants';
import { enable, isEnabled, disable } from '@tauri-apps/plugin-autostart';

export default function useSettings() {
	const [autostart, setAutostart] = createSignal(false);
	const [delay, setDelay] = createSignal(45);
	const [location, setLocation] = createSignal('top-right');
	const [duration, setDurationState] = createSignal(10);

	onMount(async () => {
		const storedAutostart = await getStoreValue('autostart');
		const storedDelay = await getStoreValue('delay');
		const storedLocation = await getStoreValue('location');
		const storedDuration = await getStoreValue('duration');

		typeof storedAutostart === 'boolean' && setAutostart(storedAutostart);
		typeof storedDelay === 'number' && setDelay(storedDelay);
		typeof storedLocation === 'string' && setLocation(storedLocation);
		typeof storedDuration === 'number' && setDurationState(storedDuration);
	});

	const toggleAutostart = async () => {
		const newValue = !autostart();
		setAutostart(newValue);
		setStoreValue('autostart', newValue);
		if (newValue) {
			await enable();
		} else {
			await disable();
		}
		console.log(`registered for autostart? ${await isEnabled()}`);
	};

	const setZikrDelay = (newDelay: number) => {
		if (typeof newDelay !== 'number' || newDelay < 0) {
			console.error(`Invalid delay value: ${newDelay}. It must be a non-negative number.`);
			return;
		}
		setDelay(newDelay);
		setStoreValue('delay', newDelay);
	};

	const changeLocation = (newLocation: any) => {
		if (!LOCATIONS.includes(newLocation)) {
			console.error(`Invalid location: ${newLocation}. Valid locations are: ${LOCATIONS.join(', ')}`);
			return;
		}
		setLocation(newLocation);
		setStoreValue('location', newLocation);
	};

	const setDuration = (newDuration: number) => {
		if (typeof newDuration !== 'number' || newDuration <= 0) {
			console.error(`Invalid duration value: ${newDuration}. It must be a positive number.`);
			return;
		}
		setDurationState(newDuration);
		setStoreValue('duration', newDuration);
	};

	async function handleSaveSettings() {
		await setStoreValue('autostart', autostart());
		await setStoreValue('delay', delay());
		await setStoreValue('location', location());
		await setStoreValue('duration', duration());

		console.log('Settings saved:', {
			autostart: autostart(),
			delay: delay(),
			location: location(),
			duration: duration(),
		});
	}

	function handleGoBack() {
		window.history.back();
	}

	return {
		autostart,
		delay,
		location,
		duration,
		toggleAutostart,
		setZikrDelay,
		changeLocation,
		setDuration,
		handleGoBack,
		handleSaveSettings,
	};
}
