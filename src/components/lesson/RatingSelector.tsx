"use client";

export function RatingSelector({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-base font-semibold text-slate-950">{label}</span>
        <span className="rounded-md bg-slate-100 px-2 py-1 text-sm font-semibold text-slate-600">
          {value}/5
        </span>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((score) => (
          <button
            key={score}
            type="button"
            onClick={() => onChange(score)}
            className={[
              "h-12 rounded-lg text-base font-bold transition active:scale-95",
              score === value
                ? "bg-teal-600 text-white shadow-sm"
                : "bg-slate-50 text-slate-600 ring-1 ring-slate-200",
            ].join(" ")}
          >
            {score}
          </button>
        ))}
      </div>
    </div>
  );
}
