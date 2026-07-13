import { supabase } from "@/lib/supabase/client";
import { students as mockStudents } from "@/lib/mock-data";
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
  escolas: { nome: string | null } | { nome: string | null }[] | null;
};

export function mapStudentRow(row: StudentRow): Student {
  const school = Array.isArray(row.escolas) ? row.escolas[0] : row.escolas;

  return {
    id: row.id,
    name: row.nome,
    phone: row.telefone ?? "",
    level: row.nivel ?? "iniciante",
    origin: row.tipo_vinculo ?? "particular",
    schoolId: row.escola_id ?? undefined,
    schoolName: school?.nome ?? undefined,
    nextGoal: row.objetivo_atual ?? "Perfil em construcao.",
    lastLesson: row.created_at ?? "",
    isActive: row.ativo ?? true,
  };
}

export async function getStudents() {
  if (!supabase) {
    return mockStudents;
  }

  const { data, error } = await supabase
    .from("alunos")
    .select(
      "id,nome,telefone,nivel,tipo_vinculo,escola_id,objetivo_atual,ativo,created_at,escolas(nome)",
    )
    .order("nome", { ascending: true });

  if (error || !data) {
    return mockStudents;
  }

  return (data as unknown as StudentRow[]).map(mapStudentRow);
}

export async function getStudentById(id: string) {
  const mockStudent = mockStudents.find((student) => student.id === id);

  if (!supabase) {
    return mockStudent;
  }

  const { data, error } = await supabase
    .from("alunos")
    .select(
      "id,nome,telefone,nivel,tipo_vinculo,escola_id,objetivo_atual,ativo,created_at,escolas(nome)",
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return mockStudent;
  }

  return mapStudentRow(data as unknown as StudentRow);
}
