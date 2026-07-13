import Link from "next/link";
import { CheckCircle2, MapPin } from "lucide-react";
import { formatLessonTime } from "@/lib/mock-data";
import { OriginBadge } from "@/components/students/OriginBadge";
import type { ScheduleLesson } from "@/types/app";

export function LessonCard({ lesson }: { lesson: ScheduleLesson }) {
  const isFinished = lesson.status === "concluida";
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-lg font-semibold text-slate-950">{lesson.studentName}</p>
          <div className="mt-2">
            <OriginBadge
              origin={lesson.studentOrigin}
              schoolName={lesson.schoolName}
              compact
            />
          </div>
          <p className="mt-2 text-sm text-slate-500">{lesson.focus}</p>
        </div>
        <span className="rounded-md bg-slate-100 px-2 py-1 text-sm font-semibold text-slate-700">
          {isFinished ? "Encerrada" : formatLessonTime(lesson.startsAt)}
        </span>
      </div>
      <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
        {isFinished ? <CheckCircle2 size={16} /> : <MapPin size={16} />}
        <span>{isFinished ? "Aula encerrada" : lesson.room}</span>
      </div>
    </>
  );

  if (isFinished) {
    return (
      <article className="block rounded-lg border border-slate-200 bg-slate-50 p-4 opacity-85">
        {content}
      </article>
    );
  }

  return (
    <Link
      href={`/aula?id=${lesson.id}`}
      className="block rounded-lg border border-slate-200 bg-white p-4 active:scale-[0.99]"
    >
      {content}
    </Link>
  );
}
