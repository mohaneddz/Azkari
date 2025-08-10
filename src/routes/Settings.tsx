import Button from "@/components/Button";
import SelectInput from "@/components/SelectInput";
import NumberInput from "@/components/NumberInput";

import useSettings from "@/hooks/useSettings";
import { LOCATIONS } from "@/config/constants";

export default function Settings() {

  const {
    autostart,
    delay,
    location,
    toggleAutostart,
    setZikrDelay,
    changeLocation,
    handleGoBack,
    handleSaveSettings,
    duration,
    setDuration,
  } = useSettings();

  return (
    <section class="flex flex-col items-center justify-around h-full w-full max-w-80 my-4">
      <h1 class="text-7xl font-bold mb-8">Settings</h1>

      <div class="mt-4 grid grid-cols-2 grid-rows-4 gap-8 w-full justify-center items-center content-center px-4">

        <label class="flex items-center">Autostart</label>
        <Button class="w-full" variant={autostart() ? "primary" : "secondary"} onClick={toggleAutostart}>
          {autostart() ? "Enabled" : "Disabled"}
        </Button>

        <label class="flex items-center">Duration (sec)</label>
        <NumberInput
          id="duration-input"
          class="w-full"
          number={String(duration())}
          setNumber={(value) => setDuration(Number(value))}
          placeholder="Enter duration in seconds"
          min={1}
          max={60}
          step={1}
        />

        <label class="flex items-center">Delay (min)</label>
        <NumberInput
          id="delay-input"
          class="w-full"
          number={String(delay())}
          setNumber={(value) => setZikrDelay(Number(value))}
          placeholder="Enter delay in seconds"
          min={1}
          step={1}
        />

        <label class="flex items-center">Location</label>
        <SelectInput
          id="location-select"
          class="w-full"
          options={LOCATIONS.map(loc => ({ value: loc, label: loc }))}
          selected={location()}
          onChange={changeLocation}
        />

        <div class="flex gap-4 col-span-2 items-center">
          <Button class="w-full mt-8" variant="ghost" onClick={handleGoBack}>
            Go Back
          </Button>

          <Button class="w-full mt-8" variant="secondary" onClick={handleSaveSettings}>
            Save Settings
          </Button>
        </div>

      </div>
      <div />
    </section>
  );
};

