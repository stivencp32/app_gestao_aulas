"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import type { ScheduleLesson, StudentOrigin } from "@/types/app";

export function useScheduleLessons() {
  const [lessons, setLessons] = useState<ScheduleLesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadSchedule() {
      if (!supabase) {
        setLessons([]);
        setLoading(false);
        return;
      }

      const { data: appointments, error } = await supabase
        .from("agendamentos")
        .select("id,aluno_id,data_inicio,data_fim,local,status,observacoes")
        .order("data_inicio", { ascending: true });

      if (!mounted) {
        return;
      }

      const appointmentRows = error || !appointments ? [] : appointments;

      const studentIds = Array.from(
        new Set(appointmentRows.map((appointment) => appointment.aluno_id)),
      );

      const { data: finishedHistory, error: historyError } = await supabase
        .from("historico_aulas")
        .select("id,aluno_id,agendamento_id,observacoes,created_at,finished_at")
        .order("created_at", { ascending: false });

      if (historyError) {
        console.error("Erro ao carregar historico_aulas", historyError.message);
      }

      const historyRows = historyError ? [] : finishedHistory ?? [];

      for (const history of historyRows) {
        if (!studentIds.includes(history.aluno_id)) {
          studentIds.push(history.aluno_id);
        }
      }

      if (studentIds.length === 0) {
        setLessons([]);
        setLoading(false);
        return;
      }

      const { data: students } = await supabase
        .from("alunos")
        .select("id,nome,tipo_vinculo,escola_id")
        .in("id", studentIds);

      const schoolIds = Array.from(
        new Set(
          (students ?? [])
            .map((student) => student.escola_id)
            .filter((id): id is string => Boolean(id)),
        ),
      );
      const { data: schools } =
        schoolIds.length > 0
          ? await supabase.from("escolas").select("id,nome").in("id", schoolIds)
          : { data: [] };

      const schoolNames = new Map(
        (schools ?? []).map((school) => [school.id, school.nome]),
      );
      const studentMap = new Map(
        (students ?? []).map((student) => [student.id, student]),
      );

      if (!mounted) {
        return;
      }

      const appointmentLessons = appointmentRows.map((appointment) => {
          const student = studentMap.get(appointment.aluno_id);
          return {
            id: appointment.id,
            studentId: appointment.aluno_id,
            studentName: student?.nome ?? "Aluno",
            studentOrigin:
              (student?.tipo_vinculo as StudentOrigin | null) ?? "particular",
            schoolName: student?.escola_id
              ? schoolNames.get(student.escola_id)
              : undefined,
            startsAt: appointment.data_inicio,
            endsAt: appointment.data_fim,
            room: appointment.local ?? "A definir",
            status: appointment.status ?? "agendada",
            focus: appointment.observacoes ?? "Aula de canto.",
          };
        });

      const appointmentIds = new Set(
        appointmentRows.map((appointment) => appointment.id),
      );
      const finishedLessons = historyRows
        .filter(
          (history) =>
            !history.agendamento_id || !appointmentIds.has(history.agendamento_id),
        )
        .map((history) => {
          const student = studentMap.get(history.aluno_id);
          return {
            id: `historico-${history.id}`,
            studentId: history.aluno_id,
            studentName: student?.nome ?? "Aluno",
            studentOrigin:
              (student?.tipo_vinculo as StudentOrigin | null) ?? "particular",
            schoolName: student?.escola_id
              ? schoolNames.get(student.escola_id)
              : undefined,
            startsAt: history.finished_at ?? history.created_at,
            endsAt: history.finished_at ?? history.created_at,
            room: "Encerrada",
            status: "concluida" as const,
            focus: history.observacoes ?? "Aula encerrada.",
          };
        });

      setLessons([...appointmentLessons, ...finishedLessons]);
      setLoading(false);
    }

    loadSchedule();

    return () => {
      mounted = false;
    };
  }, []);

  return { lessons, loading };
}
