"use client";

import Link from "next/link";
import { ArrowLeft, CalendarPlus, ClipboardList, UserX } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { StudentProgress } from "@/components/students/StudentProgress";
import { supabase } from "@/lib/supabase/client";
import type {
  CustomLessonParameter,
  LessonRatingKey,
  Student,
  StudentLessonHistory,
  StudentOrigin,
} from "@/types/app";

type StudentRow = {
  id: string;
  nome: string;
  telefone: string | null;
  nivel: Student["level"] | null;
  tipo_vinculo: StudentOrigin | null;
  escola_id: string | null;
  objetivo_atual: string | null;
  ativo: boolean | null;
  created_at: string | null;
};

type HistoryRow = {
  id: string;
  aluno_id: string;
  agendamento_id: string | null;
  afinacao: number | null;
  ritmo: number | null;
  respiracao: number | null;
  postura: number | null;
  interpretacao: number | null;
  observacoes: string | null;
  audio_url: string | null;
  created_at: string;
  finished_at: string | null;
};

type VocaliseRow = {
  historico_aula_id: string;
  feito: boolean;
};

type ParameterRow = {
  historico_aula_id: string;
  id: string;
  nome: string;
  nota: number;
};

function mapStudent(row: StudentRow, schoolName?: string): Student {
  return {
    id: row.id,
    name: row.nome,
    phone: row.telefone ?? "",
    level: row.nivel ?? "iniciante",
    origin: row.tipo_vinculo ?? "particular",
    schoolId: row.escola_id ?? undefined,
    schoolName,
    nextGoal: row.objetivo_atual ?? "Perfil em construcao.",
    lastLesson: row.created_at ?? "",
    isActive: row.ativo ?? true,
  };
}

export function StudentProfileClient({ studentId }: { studentId: string }) {
  const router = useRouter();
  const [student, setStudent] = useState<Student | null>(null);
  const [history, setHistory] = useState<StudentLessonHistory[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [archiveStatus, setArchiveStatus] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadStudent() {
      if (!supabase) {
        setStatus("error");
        setErrorMessage("Supabase nao configurado.");
        return;
      }

      const { data: studentRow, error } = await supabase
        .from("alunos")
        .select(
          "id,nome,telefone,nivel,tipo_vinculo,escola_id,objetivo_atual,ativo,created_at",
        )
        .eq("id", studentId)
        .maybeSingle();

      if (!mounted) {
        return;
      }

      if (error || !studentRow) {
        setStatus("error");
        setErrorMessage(error?.message ?? "Aluno nao encontrado.");
        return;
      }

      let schoolName: string | undefined;
      if (studentRow.escola_id) {
        const { data: schoolRow } = await supabase
          .from("escolas")
          .select("nome")
          .eq("id", studentRow.escola_id)
          .maybeSingle();

        schoolName = schoolRow?.nome ?? undefined;
      }

      setStudent(mapStudent(studentRow as StudentRow, schoolName));
      const { history: realHistory, error: historyError } =
        await loadStudentHistory(studentId);

      if (historyError) {
        setStatus("error");
        setErrorMessage(historyError);
        return;
      }

      setHistory(realHistory);
      setStatus("ready");
    }

    loadStudent();

    return () => {
      mounted = false;
    };
  }, [studentId]);

  if (status === "loading") {
    return (
      <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm font-bold text-slate-500">
          Carregando aluno...
        </div>
      </main>
    );
  }

  if (status === "error" || !student) {
    return (
      <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
        <Link
          href="/alunos"
          className="mb-4 flex min-h-11 w-fit items-center gap-2 rounded-lg pr-3 text-sm font-bold text-slate-600 active:scale-95"
        >
          <ArrowLeft size={20} />
          Alunos
        </Link>
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-bold leading-6 text-rose-700">
          Erro ao carregar aluno: {errorMessage}
        </div>
      </main>
    );
  }

  async function deactivateStudent() {
    if (!supabase || !student) {
      return;
    }

    const confirmed = window.confirm(
      `Arquivar ${student.name}? Ele sairá da lista de alunos ativos, mas o histórico será mantido.`,
    );

    if (!confirmed) {
      return;
    }

    setArchiveStatus("Arquivando aluno...");
    const { error } = await supabase
      .from("alunos")
      .update({ ativo: false, updated_at: new Date().toISOString() })
      .eq("id", student.id);

    if (error) {
      setArchiveStatus(`Erro ao arquivar: ${error.message}`);
      return;
    }

    setArchiveStatus("Aluno arquivado.");
    window.setTimeout(() => {
      router.push("/alunos");
      router.refresh();
    }, 700);
  }

  return (
    <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="mb-5">
        <Link
          href="/alunos"
          className="mb-4 flex min-h-11 w-fit items-center gap-2 rounded-lg pr-3 text-sm font-bold text-slate-600 active:scale-95"
        >
          <ArrowLeft size={20} />
          Alunos
        </Link>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold capitalize text-teal-700">
              {student.level}
            </p>
            <h1 className="mt-1 text-3xl font-bold text-slate-950">
              {student.name}
            </h1>
            <p className="mt-1 text-sm text-slate-500">{student.phone}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link
              href="/agenda"
              className="grid h-12 w-12 place-items-center rounded-lg bg-teal-600 text-white active:scale-95"
              aria-label="Agendar aula"
            >
              <CalendarPlus size={22} />
            </Link>
            <button
              type="button"
              onClick={deactivateStudent}
              className="grid h-12 w-12 place-items-center rounded-lg border border-rose-200 bg-white text-rose-600 active:scale-95"
              aria-label="Arquivar aluno"
              title="Arquivar aluno"
            >
              <UserX size={21} />
            </button>
          </div>
        </div>
        {archiveStatus ? (
          <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm font-bold text-rose-700">
            {archiveStatus}
          </p>
        ) : null}
      </header>

      <Link
        href={`/alunos/perfil-tecnico?id=${student.id}`}
        className="mb-4 flex min-h-12 items-center justify-between rounded-lg border border-slate-200 bg-white px-4 text-sm font-bold text-slate-800 active:scale-[0.99]"
      >
        <span className="flex items-center gap-2">
          <ClipboardList size={20} className="text-teal-700" />
          Perfil tecnico inicial
        </span>
        <span className="text-teal-700">Abrir</span>
      </Link>

      <StudentProgress student={student} history={history} />

    </main>
  );
}

async function loadStudentHistory(studentId: string): Promise<{
  history: StudentLessonHistory[];
  error: string | null;
}> {
  if (!supabase) {
    return { history: [], error: "Supabase nao configurado." };
  }

  const { data: historyRows, error } = await supabase
    .from("historico_aulas")
    .select(
      "id,aluno_id,agendamento_id,afinacao,ritmo,respiracao,postura,interpretacao,observacoes,audio_url,created_at,finished_at",
    )
    .eq("aluno_id", studentId)
    .order("created_at", { ascending: false });

  if (error) {
    return { history: [], error: error.message };
  }

  const rows = (historyRows ?? []) as HistoryRow[];
  const historyIds = rows.map((row) => row.id);

  if (historyIds.length === 0) {
    return { history: [], error: null };
  }

  const [{ data: vocaliseRows }, { data: parameterRows }] = await Promise.all([
    supabase
      .from("vocalises_check")
      .select("historico_aula_id,feito")
      .in("historico_aula_id", historyIds),
    supabase
      .from("historico_aula_parametros")
      .select("id,historico_aula_id,nome,nota")
      .in("historico_aula_id", historyIds),
  ]);

  const vocalisesByHistory = new Map<
    string,
    { done: number; total: number }
  >();

  ((vocaliseRows ?? []) as VocaliseRow[]).forEach((row) => {
    const current = vocalisesByHistory.get(row.historico_aula_id) ?? {
      done: 0,
      total: 0,
    };

    vocalisesByHistory.set(row.historico_aula_id, {
      done: current.done + (row.feito ? 1 : 0),
      total: current.total + 1,
    });
  });

  const parametersByHistory = new Map<string, CustomLessonParameter[]>();

  ((parameterRows ?? []) as ParameterRow[]).forEach((row) => {
    const current = parametersByHistory.get(row.historico_aula_id) ?? [];
    parametersByHistory.set(row.historico_aula_id, [
      ...current,
      { id: row.id, label: row.nome, value: row.nota },
    ]);
  });

  return {
    error: null,
    history: rows.map((row) => {
      const vocalises = vocalisesByHistory.get(row.id) ?? { done: 0, total: 0 };
      const date = row.finished_at ?? row.created_at;

      return {
        id: row.id,
        studentId: row.aluno_id,
        date,
        focus: row.finished_at ? "Aula encerrada" : "Aula salva",
        ratings: {
          afinacao: row.afinacao ?? 0,
          ritmo: row.ritmo ?? 0,
          respiracao: row.respiracao ?? 0,
          postura: row.postura ?? 0,
          interpretacao: row.interpretacao ?? 0,
        } satisfies Record<LessonRatingKey, number>,
        customParameters: parametersByHistory.get(row.id) ?? [],
        vocalisesDone: vocalises.done,
        totalVocalises: vocalises.total,
        notes: row.observacoes ?? "Sem observacoes registradas.",
        audioUrl: row.audio_url ?? undefined,
      };
    }),
  };
}
