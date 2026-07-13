"use client";

import { CurrentLessonCard } from "@/components/schedule/CurrentLessonCard";
import { LessonCard } from "@/components/schedule/LessonCard";
import { useScheduleLessons } from "@/lib/use-schedule-lessons";
import { useEffect, useState } from "react";

const BRAZIL_TIME_ZONE = "America/Sao_Paulo";

function formatTodayLabel() {
  const label = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    timeZone: BRAZIL_TIME_ZONE,
  }).format(new Date());

  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function HomeClient() {
  const { lessons, loading } = useScheduleLessons();
  const [todayLabel, setTodayLabel] = useState("Hoje");

  useEffect(() => {
    setTodayLabel(formatTodayLabel());
  }, []);

  const openLessons = lessons.filter((lesson) => lesson.status !== "concluida");
  const finishedLessons = lessons.filter(
    (lesson) => lesson.status === "concluida",
  );
  const currentLesson =
    openLessons.find((lesson) => lesson.status === "em_andamento") ??
    openLessons[0];
  const nextLessons = openLessons.filter(
    (lesson) => lesson.id !== currentLesson?.id,
  );

  return (
    <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="mb-5">
        <p className="text-sm font-semibold text-teal-700">{todayLabel}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-normal text-slate-950">
          Aulas de hoje
        </h1>
      </header>

      {loading ? (
        <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm font-bold text-slate-500">
          Carregando aulas...
        </div>
      ) : currentLesson ? (
        <>
          <CurrentLessonCard lesson={currentLesson} />

          <section className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-950">
                Proximas aulas
              </h2>
              <span className="text-sm font-semibold text-slate-500">
                {nextLessons.length}
              </span>
            </div>
            <div className="space-y-3">
              {nextLessons.map((lesson) => (
                <LessonCard key={lesson.id} lesson={lesson} />
              ))}
            </div>
          </section>
        </>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm font-bold text-slate-500">
          Nenhuma aula disponivel para iniciar.
        </div>
      )}

      {!loading && finishedLessons.length > 0 ? (
        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-950">
              Aulas encerradas
            </h2>
            <span className="text-sm font-semibold text-slate-500">
              {finishedLessons.length}
            </span>
          </div>
          <div className="space-y-3">
            {finishedLessons.map((lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
