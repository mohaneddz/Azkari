import { createSignal, onMount } from "solid-js";
import { useLocation } from "@solidjs/router";
import { getCurrentWindow } from '@tauri-apps/api/window';
import { openUrl } from "@tauri-apps/plugin-opener";

import Copy from "lucide-solid/icons/copy";
import Link from "lucide-solid/icons/link";
import X from "lucide-solid/icons/x";

export default function Notification() {

  const location = useLocation();
  const [text, setText] = createSignal("No notification text provided");

  onMount(async () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const qpText = params.get('text');

      if (qpText && qpText.length > 0) {
        setText(qpText);
        return;
      }

      const stateObj = location.state as { text?: string } | undefined;
      if (stateObj && typeof stateObj === 'object' && typeof stateObj.text === 'string') {
        setText(stateObj.text);
      } else {
        console.error('No text provided via query or state:', stateObj);
      }

    } catch (e) {
      console.error('Failed to initialize notification text:', e);
    }
  });


  return (
    <div id="notification-container" class="fixed z-2000 px-8 text-lg my-16 py-16" style="direction: rtl;">
      {text()}
      {/* close window entirely */}
      <X size={16} class="text-white/30 cursor-pointer fixed bottom-4 left-4" onClick={() => getCurrentWindow().destroy()} />
      <Copy size={16} class="text-white/30 cursor-pointer fixed top-4 right-4" onClick={() => navigator.clipboard.writeText(text())} />
      <Link size={16} class="text-white/30 cursor-pointer fixed top-4 right-12" onClick={() => {
        const searchSentence = text() || 'Ahadith';
        const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(searchSentence)}`;
        openUrl(searchUrl);
      }} />
    </div>
  );
}