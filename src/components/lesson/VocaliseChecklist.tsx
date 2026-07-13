"use client";

import { Check, Plus } from "lucide-react";
import { useState } from "react";
import type { VocaliseItem } from "@/types/app";

export function VocaliseChecklist({
  items,
  onToggle,
  onAdd,
}: {
  items: VocaliseItem[];
  onToggle: (id: string) => void;
  onAdd: (name: string) => void;
}) {
  const [name, setName] = useState("");

  function submitVocalise() {
    const trimmedName = name.trim();
    if (!trimmedName) {
      return;
    }

    onAdd(trimmedName);
    setName("");
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-base font-semibold text-slate-950">Vocalises</h2>
      <div className="mt-3 flex gap-2">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="min-h-12 min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-base outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
          placeholder="Adicionar vocalise"
        />
        <button
          type="button"
          onClick={submitVocalise}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-teal-600 text-white active:scale-95"
          aria-label="Adicionar vocalise"
        >
          <Plus size={22} />
        </button>
      </div>
      <div className="mt-3 space-y-2">
        {items.map((item) => (
          <button
            type="button"
            key={item.id}
            onClick={() => onToggle(item.id)}
            className="flex min-h-12 w-full items-center gap-3 rounded-lg bg-slate-50 px-3 text-left active:scale-[0.99]"
          >
            <span
              className={[
                "grid h-7 w-7 shrink-0 place-items-center rounded-md border",
                item.done
                  ? "border-teal-600 bg-teal-600 text-white"
                  : "border-slate-300 bg-white text-transparent",
              ].join(" ")}
            >
              <Check size={18} strokeWidth={3} />
            </span>
            <span className="font-medium text-slate-800">{item.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
