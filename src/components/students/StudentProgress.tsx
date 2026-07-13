import { ArrowDown, ArrowRight, ArrowUp, Mic2 } from "lucide-react";
import {
  averageRating,
  formatDate,
  getCustomParameterAverages,
  overallAverage,
  ratingLabels,
} from "@/lib/mock-data";
import type {
  LessonRatingKey,
  Student,
  StudentLessonHistory,
} from "@/types/app";

const ratingKeys = Object.keys(ratingLabels) as LessonRatingKey[];

function getTrendColor(current: number, previous?: number) {
  if (!previous || current === previous) {
    return "bg-teal-600";
  }

  return current > previous ? "bg-sky-500" : "bg-rose-500";
}

function getTrendIcon(current: number, previous?: number) {
  if (!previous || current === previous) {
    return <ArrowRight size={14} />;
  }

  return current > previous ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
}

function getPreviousValue(
  history: StudentLessonHistory[],
  key: LessonRatingKey,
) {
  return history[1]?.ratings[key];
}

function getPreviousCustomValue(
  history: StudentLessonHistory[],
  parameterLabel: string,
) {
  const normalizedLabel = parameterLabel.trim().toLowerCase();

  return history
    .slice(1)
    .flatMap((lesson) => lesson.customParameters)
    .find(
      (parameter) => parameter.label.trim().toLowerCase() === normalizedLabel,
    )?.value;
}

function SkillBar({
  value,
  previousValue,
  color,
}: {
  value: number;
  previousValue?: number;
  color: string;
}) {
  const width = `${(value / 5) * 100}%`;
  const previousLeft =
    previousValue && previousValue > 0
      ? `calc(${(previousValue / 5) * 100}% - 0.375rem)`
      : undefined;

  return (
    <div className="relative h-4">
      <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${color}`} style={{ width }} />
      </div>
      {previousLeft ? (
        <span
          className="absolute top-1/2 h-5 w-3 -translate-y-1/2 rounded-full border-2 border-white bg-slate-500 shadow-sm"
          style={{ left: previousLeft }}
          title={`Valor anterior: ${previousValue}/5`}
        />
      ) : null}
    </div>
  );
}

export function StudentProgress({
  student,
  history,
}: {
  student: Student;
  history: StudentLessonHistory[];
}) {
  const average = overallAverage(history);
  const latest = history[0];
  const customAverages = getCustomParameterAverages(history);

  return (
    <div className="space-y-4">
      <section className="rounded-lg bg-slate-950 p-4 text-white">
        <p className="text-sm text-teal-200">Evolucao geral</p>
        <div className="mt-2 flex items-end justify-between gap-4">
          <div>
            <p className="text-4xl font-bold">{average}</p>
            <p className="text-sm text-slate-300">media das ultimas aulas</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-300">Ultima aula</p>
            <p className="text-lg font-semibold">
              {latest ? formatDate(latest.date) : "Sem aulas"}
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-300">
          {student.nextGoal}
        </p>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-base font-bold text-slate-950">Habilidades</h2>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-md bg-teal-50 px-2 py-1 text-teal-700">
            Atual
          </span>
          <span className="rounded-md bg-sky-50 px-2 py-1 text-sky-700">
            Melhorou
          </span>
          <span className="rounded-md bg-rose-50 px-2 py-1 text-rose-700">
            Piorou
          </span>
        </div>
        <div className="mt-4 space-y-4">
          {ratingKeys.map((key) => {
            const value = averageRating(history, key);
            const latestValue = history[0]?.ratings[key] ?? 0;
            const previousValue = getPreviousValue(history, key);
            const trendColor = getTrendColor(latestValue, previousValue);

            return (
              <div key={key}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    {ratingLabels[key]}
                    <span className="text-slate-400">
                      {getTrendIcon(latestValue, previousValue)}
                    </span>
                  </span>
                  <span className="text-sm font-bold text-slate-950">
                    {value}/5
                  </span>
                </div>
                <SkillBar
                  value={value}
                  previousValue={previousValue}
                  color={trendColor}
                />
                {previousValue ? (
                  <p className="mt-1 text-xs font-medium text-slate-400">
                    Antes: {previousValue}/5
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      {customAverages.length > 0 ? (
        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-base font-bold text-slate-950">
            Parametros personalizados
          </h2>
          <div className="mt-4 space-y-4">
            {customAverages.map((parameter) => (
              <div key={parameter.id}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700">
                    {parameter.label}
                  </span>
                  <span className="text-sm font-bold text-slate-950">
                    {parameter.value}/5
                  </span>
                </div>
                <SkillBar
                  value={parameter.value}
                  previousValue={getPreviousCustomValue(history, parameter.label)}
                  color={getTrendColor(
                    parameter.value,
                    getPreviousCustomValue(history, parameter.label),
                  )}
                />
                {getPreviousCustomValue(history, parameter.label) ? (
                  <p className="mt-1 text-xs font-medium text-slate-400">
                    Antes: {getPreviousCustomValue(history, parameter.label)}/5
                  </p>
                ) : null}
                <p className="mt-1 text-xs font-medium text-slate-400">
                  {parameter.count} aula{parameter.count > 1 ? "s" : ""}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <h2 className="mb-3 text-base font-bold text-slate-950">
          Linha do tempo
        </h2>
        <div className="relative space-y-3 before:absolute before:bottom-3 before:left-[0.95rem] before:top-3 before:w-px before:bg-slate-200">
          {history.map((item, index) => (
            <article
              key={item.id}
              className="relative ml-8 rounded-lg border border-slate-200 bg-white p-4"
            >
              <span
                className={[
                  "absolute -left-[2.2rem] top-5 grid h-5 w-5 place-items-center rounded-full border-2 bg-white",
                  index === 0 ? "border-teal-600" : "border-slate-300",
                ].join(" ")}
              />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-base font-bold text-slate-950">
                    {formatDate(item.date)}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">{item.focus}</p>
                </div>
                {item.audioUrl ? (
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-teal-50 text-teal-700">
                    <Mic2 size={19} />
                  </span>
                ) : null}
              </div>
              <div className="mt-3 grid grid-cols-5 gap-1">
                {ratingKeys.map((key) => (
                  <div
                    key={key}
                    className="rounded-md bg-slate-50 px-1 py-2 text-center"
                  >
                    <p className="text-xs font-semibold text-slate-500">
                      {ratingLabels[key].slice(0, 3)}
                    </p>
                    <p className="text-sm font-bold text-slate-950">
                      {item.ratings[key]}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {item.notes}
              </p>
              {item.customParameters.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {item.customParameters.map((parameter) => (
                    <span
                      key={parameter.id}
                      className="rounded-md bg-rose-50 px-2 py-1 text-xs font-bold text-rose-700"
                    >
                      {parameter.label}: {parameter.value}/5
                    </span>
                  ))}
                </div>
              ) : null}
              <p className="mt-3 text-xs font-semibold text-slate-500">
                Vocalises: {item.vocalisesDone}/{item.totalVocalises}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
