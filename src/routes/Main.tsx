import { createSignal, onMount } from "solid-js";
import Button from "@/components/Button";

import Star from "lucide-solid/icons/star";
import Cog from "lucide-solid/icons/cog";
import Info from "lucide-solid/icons/info";

import useMain from "@/hooks/useMain";

export default function Main() {
  const { enabled, ToggleEnabled, handleSettingsClick, handleAboutClick } = useMain();

  const [visible, setVisible] = createSignal(false);

  onMount(() => {
    setTimeout(() => setVisible(true), 50);
  });

  return (
    <section
      class="flex flex-col items-center justify-around h-full w-full max-w-40 my-4"
      style={{
        opacity: visible() ? 1 : 0,
        transition: "opacity 0.6s ease-in-out",
      }}
    >
      <h1 class="text-7xl font-bold">Azkari</h1>

      <div class="mt-4 flex flex-col gap-2 w-full">
        <Button class="w-full" variant={enabled() ? "primary" : "disabled"} onClick={ToggleEnabled}>
          <Star class="inline mr-2" />
          {enabled() ? "Enabled" : "Disabled"}
        </Button>
        <Button class="w-full" variant="secondary" onClick={handleSettingsClick}>
          <Cog class="inline mr-2" />
          Settings
        </Button>
        <Button class="w-full" variant="secondary" onClick={handleAboutClick}>
          <Info class="inline mr-5" />
          About
        </Button>
      </div>

      <div />
    </section>
  );
}
