"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { StudentsList } from "@/components/students/StudentsList";
import { supabase } from "@/lib/supabase/client";
import type { Student, StudentOrigin } from "@/types/app";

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

type SchoolRow = {
  id: string;
  nome: string;
};

function mapStudent(row: StudentRow, schools: Map<string, string>): Student {
  return {
    id: row.id,
    name: row.nome,
    phone: row.telefone ?? "",
    level: row.nivel ?? "iniciante",
    origin: row.tipo_vinculo ?? "particular",
    schoolId: row.escola_id ?? undefined,
    schoolName: row.escola_id ? schools.get(row.escola_id) : undefined,
    nextGoal: row.objetivo_atual ?? "Perfil em construcao.",
    lastLesson: row.created_at ?? "",
    isActive: row.ativo ?? true,
  };
}

export function StudentsPageClient() {
  const [students, setStudents] = useState<Student[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadStudents() {
      if (!supabase) {
        setStatus("error");
        setErrorMessage("Supabase nao configurado no .env.local.");
        return;
      }

      const { data: studentRows, error: studentsError } = await supabase
        .from("alunos")
        .select(
          "id,nome,telefone,nivel,tipo_vinculo,escola_id,objetivo_atual,ativo,created_at",
        )
        .eq("ativo", true)
        .order("nome", { ascending: true });

      if (!mounted) {
        return;
      }

      if (studentsError || !studentRows) {
        setStatus("error");
        setErrorMessage(
          studentsError?.message ?? "Nao foi possivel carregar alunos.",
        );
        return;
      }

      const schoolIds = Array.from(
        new Set(
          studentRows
            .map((student) => student.escola_id)
            .filter((id): id is string => Boolean(id)),
        ),
      );
      const schools = new Map<string, string>();

      if (schoolIds.length > 0) {
        const { data: schoolRows, error: schoolsError } = await supabase
          .from("escolas")
          .select("id,nome")
          .in("id", schoolIds);

        if (!mounted) {
          return;
        }

        if (schoolsError) {
          setStatus("error");
          setErrorMessage(schoolsError.message);
          return;
        }

        (schoolRows as SchoolRow[] | null)?.forEach((school) => {
          schools.set(school.id, school.nome);
        });
      }

      setStudents(
        (studentRows as StudentRow[]).map((student) =>
          mapStudent(student, schools),
        ),
      );
      setStatus("ready");
    }

    loadStudents();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="mb-5">
        <p className="text-sm font-semibold text-teal-700">Cadastro</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">Alunos</h1>
      </header>

      {status === "loading" ? (
        <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm font-bold text-slate-500">
          Carregando alunos...
        </div>
      ) : null}

      {status === "error" ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-bold leading-6 text-rose-700">
          Erro ao carregar alunos: {errorMessage}
        </div>
      ) : null}

      {status === "ready" ? <StudentsList students={students} /> : null}

      <Link
        href="/alunos/novo"
        className="fixed bottom-24 right-[max(1rem,calc((100vw-28rem)/2+1rem))] grid h-14 w-14 place-items-center rounded-lg bg-teal-600 text-white shadow-lg shadow-teal-900/20 active:scale-95"
        aria-label="Adicionar aluno"
      >
        <Plus size={26} />
      </Link>
    </main>
  );
}
