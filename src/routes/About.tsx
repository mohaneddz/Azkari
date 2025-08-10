import Button from "@/components/Button";

import useSettings from "@/hooks/useSettings";

export default function Settings() {

  const {
    handleGoBack,
  } = useSettings();

  return (
    <section class="flex flex-col items-center justify-around h-full w-full max-w-80 my-4">
      <h1 class="text-7xl font-bold mb-8">About</h1>

      <div class="mt-4 gap-8 w-full justify-center items-center content-center px-4">

        <p class="text-center text-lg leading-relaxed">
          This app was created to provide a simple, lightweight way to display Azkar reminders throughout the day. It adapts to the time, offering relevant zikr, and is fully customizable to fit your routine and preferences.<br /><br />
          Made with passion by &nbsp;
           <a href="https://github.com/mohanedddz" class="text-primary hover:underline">
           Mohaned
           </a>
        </p>

        <div class="flex gap-4 col-span-2 items-center">
          <Button class="w-full mt-8" variant="ghost" onClick={handleGoBack}>
            Go Back
          </Button>
        </div>

      </div>
      <div />
    </section>
  );
};

