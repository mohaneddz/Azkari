import Button from "@/components/Button";

export default function Settings() {

  function handleGoBack() {
    window.history.back();
  }

  return (
    <section class="flex flex-col items-center justify-around h-full w-full max-w-80 my-40">
      <h1 class="text-7xl font-bold mb-8">Settings</h1>

      <div class="mt-4 grid grid-cols-2 gap-8 w-full justify-center items-center content-center">
        <label class="flex items-center">asdasdsa</label>
        <Button class="w-full" variant="primary" onClick={() => alert("Primary button clicked!")}>
          Primary Button
        </Button>
        <label class="flex items-center">asdasdsa</label>
        <Button class="w-full" variant="primary" onClick={() => alert("Primary button clicked!")}>
          Primary Button
        </Button>
        <label class="flex items-center">asdasdsa</label>
        <Button class="w-full" variant="primary" onClick={() => alert("Primary button clicked!")}>
          Primary Button
        </Button>
        <label class="flex items-center">asdasdsa</label>
        <Button class="w-full" variant="primary" onClick={() => alert("Primary button clicked!")}>
          Primary Button
        </Button>
      </div>

      <Button class="w-full mt-8" variant="secondary" onClick={handleGoBack}>
        Go Back
      </Button>

      <div />
    </section>
  );
};

