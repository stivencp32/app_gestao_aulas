"use client";

import { useEffect, useMemo, useState } from "react";
import { Save, Send } from "lucide-react";
import { AudioRecorderButton } from "@/components/lesson/AudioRecorderButton";
import { CustomParameters } from "@/components/lesson/CustomParameters";
import { RatingSelector } from "@/components/lesson/RatingSelector";
import { VocaliseChecklist } from "@/components/lesson/VocaliseChecklist";
import { initialRatings, initialVocalises } from "@/lib/mock-data";
import { supabase } from "@/lib/supabase/client";
import type {
  CustomLessonParameter,
  LessonRating,
  ScheduleLesson,
  StudentOrigin,
} from "@/types/app";

export function LessonWorkspace({ lessonId }: { lessonId: string }) {
  const fallbackLesson = useMemo<ScheduleLesson>(
    () => ({
      id: lessonId,
      studentId: "",
      studentName: "Carregando aula",
      studentOrigin: "particular",
      startsAt: new Date().toISOString(),
      endsAt: new Date().toISOString(),
      room: "",
      status: "agendada",
      focus: "Buscando dados da aula.",
    }),
    [lessonId],
  );
  const [lesson, setLesson] = useState<ScheduleLesson>(fallbackLesson);
  const [realStudentId, setRealStudentId] = useState<string | null>(null);
  const [realAppointmentId, setRealAppointmentId] = useState<string | null>(
    null,
  );
  const [ratings, setRatings] = useState(initialRatings);
  const [customParameters, setCustomParameters] = useState<
    CustomLessonParameter[]
  >([]);
  const [vocalises, setVocalises] = useState(initialVocalises);
  const [notes, setNotes] = useState("");
  const [historyId, setHistoryId] = useState<string | null>(null);
  const [status, setStatus] = useState("Pronto para salvar");

  useEffect(() => {
    let mounted = true;

    async function loadRealAppointment() {
      if (!supabase) {
        setStatus("Supabase nao configurado");
        return;
      }

      const { data: appointment, error } = await supabase
        .from("agendamentos")
        .select("id,aluno_id,data_inicio,data_fim,local,status,observacoes")
        .eq("id", lessonId)
        .maybeSingle();

      if (!mounted) {
        return;
      }

      if (error || !appointment) {
        setStatus("Aula nao encontrada");
        return;
      }

      if (appointment.status === "concluida") {
        setStatus("Esta aula ja foi encerrada");
      }

      const { data: student } = await supabase
        .from("alunos")
        .select("id,nome,tipo_vinculo,escola_id")
        .eq("id", appointment.aluno_id)
        .maybeSingle();

      let schoolName: string | undefined;

      if (student?.escola_id) {
        const { data: school } = await supabase
          .from("escolas")
          .select("nome")
          .eq("id", student.escola_id)
          .maybeSingle();
        schoolName = school?.nome ?? undefined;
      }

      setRealStudentId(appointment.aluno_id);
      setRealAppointmentId(appointment.id);
      setLesson({
        id: appointment.id,
        studentId: appointment.aluno_id,
        studentName: student?.nome ?? "Aluno",
        studentOrigin:
          (student?.tipo_vinculo as StudentOrigin | null) ?? "particular",
        schoolName,
        startsAt: appointment.data_inicio,
        endsAt: appointment.data_fim,
        room: appointment.local ?? "A definir",
        status: appointment.status ?? "agendada",
        focus: appointment.observacoes ?? "Aula de canto.",
      });
      setStatus("Pronto para salvar");
      await loadRecurringCustomParameters(appointment.aluno_id);
    }

    loadRealAppointment();

    return () => {
      mounted = false;
    };
  }, [lessonId]);

  async function loadRecurringCustomParameters(studentId: string) {
    if (!supabase) {
      return;
    }

    const { data: histories } = await supabase
      .from("historico_aulas")
      .select("id")
      .eq("aluno_id", studentId);

    const historyIds = (histories ?? []).map((history) => history.id);

    if (historyIds.length === 0) {
      return;
    }

    const { data: parameters } = await supabase
      .from("historico_aula_parametros")
      .select("nome,nota,created_at")
      .in("historico_aula_id", historyIds)
      .order("created_at", { ascending: false });

    const recurring = new Map<string, CustomLessonParameter>();

    (parameters ?? []).forEach((parameter) => {
      const normalizedName = parameter.nome.trim().toLowerCase();

      if (!recurring.has(normalizedName)) {
        recurring.set(normalizedName, {
          id: normalizedName.replace(/\s+/g, "-"),
          label: parameter.nome,
          value: parameter.nota ?? 3,
        });
      }
    });

    setCustomParameters(Array.from(recurring.values()));
  }

  function updateRating(key: LessonRating["key"], value: number) {
    setRatings((current) =>
      current.map((item) => (item.key === key ? { ...item, value } : item)),
    );
    flashSaved();
  }

  function toggleVocalise(id: string) {
    setVocalises((current) =>
      current.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    );
    flashSaved();
  }

  function addVocalise(name: string) {
    const id = `${name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`;

    setVocalises((current) => [
      ...current,
      {
        id,
        name,
        done: true,
      },
    ]);
    flashSaved();
  }

  function addCustomParameter(label: string) {
    setCustomParameters((current) => [
      ...current,
      {
        id: `${label.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
        label,
        value: 3,
      },
    ]);
    flashSaved();
  }

  function updateCustomParameter(id: string, value: number) {
    setCustomParameters((current) =>
      current.map((item) => (item.id === id ? { ...item, value } : item)),
    );
    flashSaved();
  }

  function removeCustomParameter(id: string) {
    setCustomParameters((current) => current.filter((item) => item.id !== id));
    flashSaved();
  }

  function flashSaved() {
    setStatus("Alteracoes nao salvas");
  }

  async function saveLesson(finish = false) {
    if (!supabase) {
      setStatus("Supabase nao configurado");
      return;
    }

    if (lesson.status === "concluida") {
      setStatus("Aula encerrada nao pode ser alterada");
      return;
    }

    if (!realStudentId || !realAppointmentId) {
      setStatus("Aula nao carregada");
      return;
    }

    setStatus(finish ? "Finalizando aula..." : "Salvando aula...");

    const ratingValue = (key: LessonRating["key"]) =>
      ratings.find((rating) => rating.key === key)?.value ?? null;

    const payload = {
      aluno_id: realStudentId,
      agendamento_id: realAppointmentId,
      afinacao: ratingValue("afinacao"),
      ritmo: ratingValue("ritmo"),
      respiracao: ratingValue("respiracao"),
      postura: ratingValue("postura"),
      interpretacao: ratingValue("interpretacao"),
      observacoes: notes.trim() || null,
      finished_at: finish ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    };

    const historyResult = historyId
      ? await supabase
          .from("historico_aulas")
          .update(payload)
          .eq("id", historyId)
          .select("id")
          .single()
      : await supabase
          .from("historico_aulas")
          .insert(payload)
          .select("id")
          .single();

    if (historyResult.error || !historyResult.data) {
      setStatus(
        `Erro ao salvar aula: ${
          historyResult.error?.message ?? "sem retorno do Supabase"
        }`,
      );
      return;
    }

    const currentHistoryId = historyResult.data.id as string;
    setHistoryId(currentHistoryId);

    await supabase
      .from("vocalises_check")
      .delete()
      .eq("historico_aula_id", currentHistoryId);

    if (vocalises.length > 0) {
      const { error: vocaliseError } = await supabase
        .from("vocalises_check")
        .insert(
          vocalises.map((vocalise) => ({
            historico_aula_id: currentHistoryId,
            nome: vocalise.name,
            feito: vocalise.done,
          })),
        );

      if (vocaliseError) {
        setStatus(`Aula salva, erro nos vocalises: ${vocaliseError.message}`);
        return;
      }
    }

    await supabase
      .from("historico_aula_parametros")
      .delete()
      .eq("historico_aula_id", currentHistoryId);

    if (customParameters.length > 0) {
      const { error: parametersError } = await supabase
        .from("historico_aula_parametros")
        .insert(
          customParameters.map((parameter) => ({
            historico_aula_id: currentHistoryId,
            nome: parameter.label,
            nota: parameter.value,
          })),
        );

      if (parametersError) {
        setStatus(
          `Aula salva, erro nos parametros: ${parametersError.message}`,
        );
        return;
      }
    }

    if (finish) {
      await supabase
        .from("agendamentos")
        .update({ status: "concluida", updated_at: new Date().toISOString() })
        .eq("id", realAppointmentId);
      setLesson((current) => ({ ...current, status: "concluida" }));
    }

    setStatus(finish ? "Aula finalizada e salva" : "Aula salva no Supabase");
  }

  return (
    <main className="min-h-dvh pb-32">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur">
        <p className="text-sm font-medium text-teal-700">Em aula</p>
        <div className="mt-1 flex items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-950">
              {lesson.studentName}
            </h1>
            <p className="text-sm text-slate-500">{lesson.focus}</p>
          </div>
          <span className="rounded-md bg-teal-50 px-2 py-1 text-xs font-bold text-teal-700">
            {status}
          </span>
        </div>
      </header>

      <section className="space-y-4 px-4 py-4">
        {ratings.map((rating) => (
          <RatingSelector
            key={rating.key}
            label={rating.label}
            value={rating.value}
            onChange={(value) => updateRating(rating.key, value)}
          />
        ))}

        <CustomParameters
          parameters={customParameters}
          onAdd={addCustomParameter}
          onChange={updateCustomParameter}
          onRemove={removeCustomParameter}
        />

        <VocaliseChecklist
          items={vocalises}
          onToggle={toggleVocalise}
          onAdd={addVocalise}
        />

        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <label
            className="text-base font-semibold text-slate-950"
            htmlFor="lesson-notes"
          >
            Observacoes
          </label>
          <textarea
            id="lesson-notes"
            className="mt-3 min-h-32 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-4 text-base leading-6 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
            placeholder="Toque no microfone do teclado para ditar observacoes..."
            inputMode="text"
            value={notes}
            onChange={(event) => {
              setNotes(event.target.value);
              flashSaved();
            }}
          />
        </section>

        <AudioRecorderButton />
      </section>

      <footer className="fixed inset-x-0 bottom-[4.75rem] z-40 border-t border-slate-200 bg-white/95 p-3 backdrop-blur">
        <div className="mx-auto grid max-w-md grid-cols-[1fr_1.25fr] gap-3">
          <button
            type="button"
            onClick={() => saveLesson(false)}
            disabled={lesson.status === "concluida"}
            className="flex min-h-12 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-800 active:scale-95"
          >
            <Save size={18} />
            Salvar
          </button>
          <button
            type="button"
            onClick={() => saveLesson(true)}
            disabled={lesson.status === "concluida"}
            className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-teal-600 text-sm font-bold text-white active:scale-95"
          >
            <Send size={18} />
            Finalizar aula
          </button>
        </div>
      </footer>
    </main>
  );
}
