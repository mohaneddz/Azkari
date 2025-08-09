import Button from "@/components/Button";
import { Star, Cog, Info, AppWindow, File } from "lucide-solid";
import { readZikr } from "@/utils/zikrUtils";
import useHello from "@/hooks/useHello";

export default function Hello() {
  const { enabled, ToggleEnabled, handleSettingsClick, handleAboutClick, newWindow } = useHello();


  return (
    <section class="flex flex-col items-center justify-around h-full w-full max-w-40 my-40">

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

      <Button class="fixed rounded-full bottom-4 right-4 center p-2 aspect-square" variant="secondary" onClick={readZikr}>
          <File class="inline" />
      </Button>

      <Button class="fixed rounded-full bottom-4 left-4 center p-2 aspect-square" variant="secondary" onClick={newWindow}>
          <AppWindow class="inline" />
      </Button>
      <div />

    </section>
  );
}