"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { RatingSelector } from "@/components/lesson/RatingSelector";
import type { CustomLessonParameter } from "@/types/app";

export function CustomParameters({
  parameters,
  onAdd,
  onChange,
  onRemove,
}: {
  parameters: CustomLessonParameter[];
  onAdd: (label: string) => void;
  onChange: (id: string, value: number) => void;
  onRemove: (id: string) => void;
}) {
  const [label, setLabel] = useState("");

  function submitParameter() {
    const trimmedLabel = label.trim();

    if (!trimmedLabel) {
      return;
    }

    onAdd(trimmedLabel);
    setLabel("");
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3">
        <h2 className="text-base font-bold text-slate-950">
          Parametros extras
        </h2>
        <p className="mt-1 text-sm leading-5 text-slate-500">
          Crie criterios especificos para esta aluna ou aula.
        </p>
      </div>

      <div className="flex gap-2">
        <input
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          className="min-h-12 min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-base outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
          placeholder="Ex: vibrato, diccao..."
        />
        <button
          type="button"
          onClick={submitParameter}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-teal-600 text-white active:scale-95"
          aria-label="Adicionar parametro"
        >
          <Plus size={22} />
        </button>
      </div>

      {parameters.length > 0 ? (
        <div className="mt-4 space-y-3">
          {parameters.map((parameter) => (
            <div key={parameter.id} className="relative">
              <button
                type="button"
                onClick={() => onRemove(parameter.id)}
                className="absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-md bg-slate-100 text-slate-500 active:scale-95"
                aria-label={`Remover ${parameter.label}`}
              >
                <X size={16} />
              </button>
              <RatingSelector
                label={parameter.label}
                value={parameter.value}
                onChange={(value) => onChange(parameter.id, value)}
              />
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
