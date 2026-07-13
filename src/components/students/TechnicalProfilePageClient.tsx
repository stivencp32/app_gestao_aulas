"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { TechnicalProfileForm } from "@/components/students/TechnicalProfileForm";
import { supabase } from "@/lib/supabase/client";
import type {
  MainGoal,
  Student,
  StudentOrigin,
  StudentTechnicalProfile,
  TechnicalChallenge,
  VoiceType,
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

type TechnicalProfileRow = {
  aluno_id: string;
  genero: "feminino" | "masculino" | null;
  tipo_voz: VoiceType | null;
  nota_mais_grave_confortavel: string | null;
  nota_mais_aguda_confortavel: string | null;
  estilos_musicais: string[] | null;
  objetivo_principal: MainGoal | null;
  desafios_tecnicos: TechnicalChallenge[] | null;
  desafios_tecnicos_extras: string[] | null;
  tem_refluxo: boolean | null;
  tem_alergias: boolean | null;
  teve_patologia_vocal: boolean | null;
  saude_vocal_extras: string[] | null;
  historico_saude_vocal: string | null;
  created_at: string | null;
  updated_at: string | null;
};

function mapStudent(row: StudentRow): Student {
  return {
    id: row.id,
    name: row.nome,
    phone: row.telefone ?? "",
    level: row.nivel ?? "iniciante",
    origin: row.tipo_vinculo ?? "particular",
    schoolId: row.escola_id ?? undefined,
    nextGoal: row.objetivo_atual ?? "Perfil em construcao.",
    lastLesson: row.created_at ?? "",
    isActive: row.ativo ?? true,
  };
}

function mapProfile(row: TechnicalProfileRow): StudentTechnicalProfile {
  return {
    studentId: row.aluno_id,
    gender: row.genero ?? "",
    voiceType: row.tipo_voz ?? "",
    lowestComfortableNote: row.nota_mais_grave_confortavel ?? "",
    highestComfortableNote: row.nota_mais_aguda_confortavel ?? "",
    musicalStyles: row.estilos_musicais ?? [],
    mainGoal: row.objetivo_principal ?? "",
    technicalChallenges: row.desafios_tecnicos ?? [],
    customTechnicalChallenges: row.desafios_tecnicos_extras ?? [],
    vocalHealth: {
      reflux: row.tem_refluxo ?? false,
      allergies: row.tem_alergias ?? false,
      pathology: row.teve_patologia_vocal ?? false,
      extraItems: row.saude_vocal_extras ?? [],
      notes: row.historico_saude_vocal ?? "",
    },
    createdAt: row.created_at ?? "",
    updatedAt: row.updated_at ?? "",
  };
}

export function TechnicalProfilePageClient({ studentId }: { studentId: string }) {
  const [student, setStudent] = useState<Student | null>(null);
  const [profile, setProfile] = useState<StudentTechnicalProfile | undefined>();
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadData() {
      if (!supabase) {
        setStatus("error");
        setErrorMessage("Supabase nao configurado.");
        return;
      }

      const { data: studentRow, error: studentError } = await supabase
        .from("alunos")
        .select(
          "id,nome,telefone,nivel,tipo_vinculo,escola_id,objetivo_atual,ativo,created_at",
        )
        .eq("id", studentId)
        .maybeSingle();

      if (!mounted) {
        return;
      }

      if (studentError || !studentRow) {
        setStatus("error");
        setErrorMessage(studentError?.message ?? "Aluno nao encontrado.");
        return;
      }

      let { data: profileRow, error: profileError } = await supabase
        .from("perfil_tecnico")
        .select(
          "aluno_id,genero,tipo_voz,nota_mais_grave_confortavel,nota_mais_aguda_confortavel,estilos_musicais,objetivo_principal,desafios_tecnicos,desafios_tecnicos_extras,tem_refluxo,tem_alergias,teve_patologia_vocal,saude_vocal_extras,historico_saude_vocal,created_at,updated_at",
        )
        .eq("aluno_id", studentId)
        .maybeSingle();

      if (
        profileError &&
        (profileError.message.includes("genero") ||
          profileError.message.includes("desafios_tecnicos_extras") ||
          profileError.message.includes("saude_vocal_extras"))
      ) {
        const fallbackResult = await supabase
          .from("perfil_tecnico")
          .select(
            "aluno_id,tipo_voz,nota_mais_grave_confortavel,nota_mais_aguda_confortavel,estilos_musicais,objetivo_principal,desafios_tecnicos,tem_refluxo,tem_alergias,teve_patologia_vocal,historico_saude_vocal,created_at,updated_at",
          )
          .eq("aluno_id", studentId)
          .maybeSingle();

        profileRow = fallbackResult.data
          ? {
              ...fallbackResult.data,
              genero: null,
              desafios_tecnicos_extras: [],
              saude_vocal_extras: [],
            }
          : null;
        profileError = fallbackResult.error;
      }

      if (!mounted) {
        return;
      }

      if (profileError) {
        setStatus("error");
        setErrorMessage(profileError.message);
        return;
      }

      setStudent(mapStudent(studentRow as StudentRow));
      setProfile(
        profileRow ? mapProfile(profileRow as TechnicalProfileRow) : undefined,
      );
      setStatus("ready");
    }

    loadData();

    return () => {
      mounted = false;
    };
  }, [studentId]);

  if (status === "loading") {
    return (
      <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm font-bold text-slate-500">
          Carregando perfil tecnico...
        </div>
      </main>
    );
  }

  if (status === "error" || !student) {
    return (
      <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
        <Link
          href={`/alunos/perfil?id=${studentId}`}
          className="mb-4 flex min-h-11 w-fit items-center gap-2 rounded-lg pr-3 text-sm font-bold text-slate-600 active:scale-95"
        >
          <ArrowLeft size={20} />
          Perfil do aluno
        </Link>
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-bold leading-6 text-rose-700">
          Erro ao carregar perfil tecnico: {errorMessage}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="mb-5">
        <Link
          href={`/alunos/perfil?id=${student.id}`}
          className="mb-4 flex min-h-11 w-fit items-center gap-2 rounded-lg pr-3 text-sm font-bold text-slate-600 active:scale-95"
        >
          <ArrowLeft size={20} />
          Perfil do aluno
        </Link>
        <p className="text-sm font-semibold text-teal-700">Anamnese vocal</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">
          Perfil tecnico
        </h1>
      </header>

      <TechnicalProfileForm student={student} profile={profile} />
    </main>
  );
}
