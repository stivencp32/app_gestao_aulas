"use client";

import { Mic, Square } from "lucide-react";
import { useState } from "react";

export function AudioRecorderButton() {
  const [recording, setRecording] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setRecording((current) => !current)}
      className={[
        "flex min-h-14 w-full items-center justify-center gap-2 rounded-lg text-base font-bold transition active:scale-[0.98]",
        recording
          ? "bg-rose-600 text-white"
          : "bg-slate-950 text-white",
      ].join(" ")}
    >
      {recording ? <Square size={20} fill="currentColor" /> : <Mic size={21} />}
      {recording ? "Parar gravacao" : "Gravar audio curto"}
    </button>
  );
}
