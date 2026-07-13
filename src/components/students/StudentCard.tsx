import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { OriginBadge } from "@/components/students/OriginBadge";
import type { Student } from "@/types/app";

export function StudentCard({ student }: { student: Student }) {
  return (
    <Link
      href={`/alunos/perfil?id=${student.id}`}
      className="block rounded-lg border border-slate-200 bg-white p-4 active:scale-[0.99]"
    >
      <div className="flex items-center gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-rose-100 text-base font-bold text-rose-700">
          {student.name
            .split(" ")
            .slice(0, 2)
            .map((part) => part[0])
            .join("")}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-slate-950">
            {student.name}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <p className="text-sm capitalize text-slate-500">{student.level}</p>
            <OriginBadge
              origin={student.origin}
              schoolName={student.schoolName}
              compact
            />
          </div>
        </div>
        <ChevronRight className="text-slate-400" size={22} />
      </div>
      <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
        {student.nextGoal}
      </p>
    </Link>
  );
}
