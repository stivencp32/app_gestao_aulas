"use client";

import Link from "next/link";
import { BookOpenCheck, CalendarCheck2, UserCheck, UsersRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase/client";

type StudentRow = {
  id: string;
  nome: string;
  ativo: boolean | null;
};

type LessonHistoryRow = {
  id: string;
  aluno_id: string;
  afinacao: number | null;
  ritmo: number | null;
  respiracao: number | null;
  postura: number | null;
  interpretacao: number | null;
};

type StudentMetric = {
  id: string;
  name: string;
  lessons: number;
  average: number;
};

export function ReportsClient() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [history, setHistory] = useState<LessonHistoryRow[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadReports() {
      if (!supabase) {
        setStatus("error");
        setErrorMessage("Supabase nao configurado.");
        return;
      }

      const [studentsResult, historyResult] = await Promise.all([
        supabase.from("alunos").select("id,nome,ativo").order("nome"),
        supabase
          .from("historico_aulas")
          .select("id,aluno_id,afinacao,ritmo,respiracao,postura,interpretacao"),
      ]);

      if (studentsResult.error || historyResult.error) {
        setStatus("error");
        setErrorMessage(
          studentsResult.error?.message ??
            historyResult.error?.message ??
            "Erro ao carregar relatorios.",
        );
        return;
      }

      setStudents((studentsResult.data ?? []) as StudentRow[]);
      setHistory((historyResult.data ?? []) as LessonHistoryRow[]);
      setStatus("ready");
    }

    loadReports();
  }, []);

  const metrics = useMemo(() => {
    const activeStudents = students.filter((student) => student.ativo !== false);
    const inactiveStudents = students.filter((student) => student.ativo === false);
    const byStudent = new Map<string, LessonHistoryRow[]>();

    history.forEach((lesson) => {
      byStudent.set(lesson.aluno_id, [
        ...(byStudent.get(lesson.aluno_id) ?? []),
        lesson,
      ]);
    });

    const studentMetrics: StudentMetric[] = activeStudents.map((student) => {
      const lessons = byStudent.get(student.id) ?? [];
      const values = lessons.flatMap((lesson) =>
        [
          lesson.afinacao,
          lesson.ritmo,
          lesson.respiracao,
          lesson.postura,
          lesson.interpretacao,
        ].filter((value): value is number => typeof value === "number"),
      );

      return {
        id: student.id,
        name: student.nome,
        lessons: lessons.length,
        average:
          values.length > 0
            ? Number(
                (values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(
                  1,
                ),
              )
            : 0,
      };
    });

    const activeWithLessons = studentMetrics.filter((student) => student.lessons > 0);
    const globalAverage =
      activeWithLessons.length > 0
        ? Number(
            (
              activeWithLessons.reduce((sum, student) => sum + student.average, 0) /
              activeWithLessons.length
            ).toFixed(1),
          )
        : 0;

    return {
      activeStudents,
      inactiveStudents,
      lessonsGiven: history.length,
      averageLessonsPerStudent:
        activeStudents.length > 0
          ? Number((history.length / activeStudents.length).toFixed(1))
          : 0,
      globalAverage,
      studentMetrics: studentMetrics.sort((a, b) => b.lessons - a.lessons),
    };
  }, [history, students]);

  return (
    <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="mb-5">
        <p className="text-sm font-semibold text-teal-700">Relatorios</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">Resumo</h1>
      </header>

      {status === "loading" ? (
        <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm font-bold text-slate-500">
          Carregando indicadores...
        </div>
      ) : null}

      {status === "error" ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">
          {errorMessage}
        </div>
      ) : null}

      {status === "ready" ? (
        <div className="space-y-4">
          <section className="grid grid-cols-2 gap-3">
            <MetricCard
              icon={<UsersRound size={22} />}
              label="Alunos ativos"
              value={metrics.activeStudents.length}
            />
            <MetricCard
              icon={<UserCheck size={22} />}
              label="Arquivados"
              value={metrics.inactiveStudents.length}
            />
            <MetricCard
              icon={<CalendarCheck2 size={22} />}
              label="Aulas dadas"
              value={metrics.lessonsGiven}
            />
            <MetricCard
              icon={<BookOpenCheck size={22} />}
              label="Media/aluno"
              value={metrics.averageLessonsPerStudent}
            />
          </section>

          <section className="rounded-lg bg-slate-950 p-4 text-white">
            <p className="text-sm text-teal-200">Media geral de evolucao</p>
            <p className="mt-2 text-4xl font-bold">{metrics.globalAverage}</p>
            <p className="mt-1 text-sm text-slate-300">
              Considera alunos ativos com historico registrado.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-base font-bold text-slate-950">
              Media por aluno
            </h2>
            <div className="space-y-3">
              {metrics.studentMetrics.map((student) => (
                <Link
                  key={student.id}
                  href={`/alunos/perfil?id=${student.id}`}
                  className="block rounded-lg border border-slate-200 bg-white p-4 active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-950">{student.name}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {student.lessons} aula{student.lessons === 1 ? "" : "s"}
                      </p>
                    </div>
                    <span className="rounded-md bg-teal-50 px-2 py-1 text-sm font-bold text-teal-700">
                      {student.average}/5
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </main>
  );
}

function MetricCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3 grid h-10 w-10 place-items-center rounded-lg bg-teal-50 text-teal-700">
        {icon}
      </div>
      <p className="text-3xl font-bold text-slate-950">{value}</p>
      <p className="mt-1 text-sm font-semibold text-slate-500">{label}</p>
    </div>
  );
}
