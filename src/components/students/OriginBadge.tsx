import type { StudentOrigin } from "@/types/app";

export function OriginBadge({
  origin,
  schoolName,
  compact = false,
}: {
  origin: StudentOrigin;
  schoolName?: string;
  compact?: boolean;
}) {
  const isSchool = origin === "escola";
  const label = isSchool ? schoolName ?? "Escola" : "Particular";

  return (
    <span
      className={[
        "inline-flex min-h-7 items-center rounded-md px-2 font-bold",
        compact ? "text-xs" : "text-sm",
        isSchool ? "bg-sky-50 text-sky-700" : "bg-amber-50 text-amber-700",
      ].join(" ")}
    >
      {label}
    </span>
  );
}
