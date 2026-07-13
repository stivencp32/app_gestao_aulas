"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { LessonCard } from "@/components/schedule/LessonCard";
import { useScheduleLessons } from "@/lib/use-schedule-lessons";

const BRAZIL_TIME_ZONE = "America/Sao_Paulo";

function getBrazilDateKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BRAZIL_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function addDays(date: Date, days: number) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}

function formatAgendaTitle(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    timeZone: BRAZIL_TIME_ZONE,
  }).format(date);
}

function formatTabDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: BRAZIL_TIME_ZONE,
  }).format(date);
}

export function AgendaClient() {
  const days = useMemo(() => {
    const today = new Date();
    return [0, 1, 2, 3].map((offset) => {
      const date = addDays(today, offset);
      const weekday = new Intl.DateTimeFormat("pt-BR", {
        weekday: "short",
        timeZone: BRAZIL_TIME_ZONE,
      })
        .format(date)
        .replace(".", "");

      return {
        key: getBrazilDateKey(date),
        label: offset === 0 ? "Hoje" : offset === 1 ? "Amanha" : weekday,
        dateLabel: formatTabDate(date),
        date,
      };
    });
  }, []);
  const [selectedDay, setSelectedDay] = useState(days[0].key);
  const { lessons } = useScheduleLessons();
  const selectedDate = days.find((day) => day.key === selectedDay) ?? days[0];
  const filteredLessons = lessons.filter(
    (lesson) => getBrazilDateKey(new Date(lesson.startsAt)) === selectedDay,
  );

  return (
    <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="mb-5">
        <p className="text-sm font-semibold text-teal-700">Agenda</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">
          {formatAgendaTitle(selectedDate.date)}
        </h1>
      </header>

      <div className="mb-5 grid grid-cols-4 gap-2">
        {days.map((day) => (
          <button
            key={day.key}
            className={[
              "min-h-14 rounded-lg text-sm font-bold active:scale-95",
              selectedDay === day.key
                ? "bg-teal-600 text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-200",
            ].join(" ")}
            type="button"
            onClick={() => setSelectedDay(day.key)}
          >
            <span className="block">{day.label}</span>
            <span className="mt-0.5 block text-xs opacity-80">
              {day.dateLabel}
            </span>
          </button>
        ))}
      </div>

      <section className="space-y-3">
        {filteredLessons.length > 0 ? (
          filteredLessons.map((lesson) => (
            <LessonCard key={lesson.id} lesson={lesson} />
          ))
        ) : (
          <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm font-bold text-slate-500">
            Nenhuma aula cadastrada para este dia.
          </div>
        )}
      </section>

      <Link
        href="/agenda/novo"
        className="fixed bottom-24 right-[max(1rem,calc((100vw-28rem)/2+1rem))] grid h-14 w-14 place-items-center rounded-lg bg-teal-600 text-white shadow-lg shadow-teal-900/20 active:scale-95"
        aria-label="Adicionar agendamento"
      >
        <Plus size={26} />
      </Link>
    </main>
  );
}
