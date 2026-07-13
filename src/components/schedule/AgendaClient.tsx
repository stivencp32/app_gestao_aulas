"use client";

import Link from "next/link";
import { CalendarRange, Plus, X } from "lucide-react";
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

function dateFromKey(dateKey: string) {
  return new Date(`${dateKey}T12:00:00-03:00`);
}

function formatAgendaTitle(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    timeZone: BRAZIL_TIME_ZONE,
  }).format(date);
}

function formatRangeTitle(startDateKey: string, endDateKey: string) {
  const startDate = dateFromKey(startDateKey);
  const endDate = dateFromKey(endDateKey);

  if (startDateKey === endDateKey) {
    return formatAgendaTitle(startDate);
  }

  return `${formatTabDate(startDate)} ate ${formatTabDate(endDate)}`;
}

function formatTabDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: BRAZIL_TIME_ZONE,
  }).format(date);
}

type FilterMode = "quick" | "single" | "range";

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
  const [filterMode, setFilterMode] = useState<FilterMode>("quick");
  const [singleDate, setSingleDate] = useState(days[0].key);
  const [rangeStart, setRangeStart] = useState(days[0].key);
  const [rangeEnd, setRangeEnd] = useState(days[3].key);
  const { lessons } = useScheduleLessons();
  const selectedDate = days.find((day) => day.key === selectedDay) ?? days[0];

  const activeRange = useMemo(() => {
    if (filterMode === "single") {
      const date = singleDate || selectedDay;
      return { start: date, end: date };
    }

    if (filterMode === "range") {
      const start = rangeStart || selectedDay;
      const end = rangeEnd || start;
      return start <= end
        ? { start, end }
        : { start: end, end: start };
    }

    return { start: selectedDay, end: selectedDay };
  }, [filterMode, rangeEnd, rangeStart, selectedDay, singleDate]);

  const agendaTitle =
    filterMode === "quick"
      ? formatAgendaTitle(selectedDate.date)
      : formatRangeTitle(activeRange.start, activeRange.end);

  const filteredLessons = lessons.filter((lesson) => {
    const lessonDate = getBrazilDateKey(new Date(lesson.startsAt));
    return lessonDate >= activeRange.start && lessonDate <= activeRange.end;
  });

  function selectQuickDay(dayKey: string) {
    setSelectedDay(dayKey);
    setSingleDate(dayKey);
    setRangeStart(dayKey);
    setRangeEnd(dayKey);
    setFilterMode("quick");
  }

  return (
    <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="mb-5">
        <p className="text-sm font-semibold text-teal-700">Agenda</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">
          {agendaTitle}
        </h1>
      </header>

      <div className="mb-5 grid grid-cols-4 gap-2">
        {days.map((day) => (
          <button
            key={day.key}
            className={[
              "min-h-14 rounded-lg text-sm font-bold active:scale-95",
              filterMode === "quick" && selectedDay === day.key
                ? "bg-teal-600 text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-200",
            ].join(" ")}
            type="button"
            onClick={() => selectQuickDay(day.key)}
          >
            <span className="block">{day.label}</span>
            <span className="mt-0.5 block text-xs opacity-80">
              {day.dateLabel}
            </span>
          </button>
        ))}
      </div>

      <section className="mb-5 rounded-lg border border-slate-200 bg-white p-3">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
            <CalendarRange size={18} className="text-teal-700" />
            Buscar na agenda
          </div>
          {filterMode !== "quick" ? (
            <button
              type="button"
              onClick={() => setFilterMode("quick")}
              className="grid h-10 w-10 place-items-center rounded-lg bg-slate-50 text-slate-500 ring-1 ring-slate-200 active:scale-95"
              aria-label="Limpar filtro de data"
            >
              <X size={18} />
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setFilterMode("single")}
            className={[
              "min-h-11 rounded-lg text-sm font-bold active:scale-95",
              filterMode === "single"
                ? "bg-slate-950 text-white"
                : "bg-slate-50 text-slate-700 ring-1 ring-slate-200",
            ].join(" ")}
          >
            Data
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("range")}
            className={[
              "min-h-11 rounded-lg text-sm font-bold active:scale-95",
              filterMode === "range"
                ? "bg-slate-950 text-white"
                : "bg-slate-50 text-slate-700 ring-1 ring-slate-200",
            ].join(" ")}
          >
            Intervalo
          </button>
        </div>

        {filterMode === "single" ? (
          <label className="mt-3 block">
            <span className="text-xs font-bold uppercase text-slate-500">
              Escolher data
            </span>
            <input
              type="date"
              value={singleDate}
              onChange={(event) => setSingleDate(event.target.value)}
              className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-base font-semibold text-slate-800 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
            />
          </label>
        ) : null}

        {filterMode === "range" ? (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-bold uppercase text-slate-500">
                Inicio
              </span>
              <input
                type="date"
                value={rangeStart}
                onChange={(event) => setRangeStart(event.target.value)}
                className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm font-semibold text-slate-800 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase text-slate-500">
                Fim
              </span>
              <input
                type="date"
                value={rangeEnd}
                onChange={(event) => setRangeEnd(event.target.value)}
                className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm font-semibold text-slate-800 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
              />
            </label>
          </div>
        ) : null}
      </section>

      <section className="space-y-3">
        {filteredLessons.length > 0 ? (
          filteredLessons.map((lesson) => (
            <LessonCard key={lesson.id} lesson={lesson} />
          ))
        ) : (
          <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm font-bold text-slate-500">
            Nenhuma aula cadastrada para este periodo.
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
