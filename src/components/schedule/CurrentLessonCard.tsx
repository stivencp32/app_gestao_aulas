import Link from "next/link";
import { CheckCircle2, Mic2, Play } from "lucide-react";
import { formatLessonTime } from "@/lib/mock-data";
import { OriginBadge } from "@/components/students/OriginBadge";
import type { ScheduleLesson } from "@/types/app";

export function CurrentLessonCard({ lesson }: { lesson: ScheduleLesson }) {
  const isFinished = lesson.status === "concluida";

  return (
    <section
      className={[
        "rounded-lg p-4 text-white",
        isFinished ? "bg-slate-600" : "bg-slate-950",
      ].join(" ")}
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-teal-200">
            {isFinished ? "Aula encerrada" : "Aula atual"}
          </p>
          <h2 className="mt-1 text-2xl font-semibold">{lesson.studentName}</h2>
          <div className="mt-2">
            <OriginBadge
              origin={lesson.studentOrigin}
              schoolName={lesson.schoolName}
              compact
            />
          </div>
        </div>
        <div className="grid h-12 w-12 place-items-center rounded-lg bg-white/10">
          {isFinished ? <CheckCircle2 size={24} /> : <Mic2 size={24} />}
        </div>
      </div>

      <p className="text-sm leading-6 text-slate-300">{lesson.focus}</p>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase text-slate-400">Horario</p>
          <p className="text-base font-semibold">
            {formatLessonTime(lesson.startsAt)} - {formatLessonTime(lesson.endsAt)}
          </p>
        </div>
        {isFinished ? (
          <span className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white/10 px-4 text-sm font-bold text-white">
            <CheckCircle2 size={18} />
            Encerrada
          </span>
        ) : (
          <Link
            href={`/aula?id=${lesson.id}`}
            className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-teal-400 px-4 text-sm font-bold text-slate-950 active:scale-95"
          >
            <Play size={18} fill="currentColor" />
            Iniciar
          </Link>
        )}
      </div>
    </section>
  );
}
