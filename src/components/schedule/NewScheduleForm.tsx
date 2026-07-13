"use client";

import { CheckCircle2, Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

type StudentOption = {
  id: string;
  nome: string;
};

export function NewScheduleForm() {
  const router = useRouter();
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [studentId, setStudentId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [place, setPlace] = useState("Online");
  const [status, setStatus] = useState("Preencha os dados do horario.");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );

  useEffect(() => {
    async function loadStudents() {
      if (!supabase) {
        setStatus("Supabase nao configurado.");
        setSaveState("error");
        return;
      }

      const { data, error } = await supabase
        .from("alunos")
        .select("id,nome")
        .eq("ativo", true)
        .order("nome", { ascending: true });

      if (error) {
        setStatus(`Erro ao carregar alunos: ${error.message}`);
        setSaveState("error");
        return;
      }

      setStudents((data as StudentOption[]) ?? []);
    }

    loadStudents();
  }, []);

  async function saveSchedule() {
    if (!supabase) {
      setStatus("Supabase nao configurado.");
      setSaveState("error");
      return;
    }

    if (!studentId || !date || !time) {
      setStatus("Escolha aluno, data e horario.");
      setSaveState("error");
      return;
    }

    setSaveState("saving");
    setStatus("Salvando horario...");

    const startsAt = new Date(`${date}T${time}:00-03:00`);
    const endsAt = new Date(startsAt.getTime() + 50 * 60 * 1000);

    const { error } = await supabase.from("agendamentos").insert({
      aluno_id: studentId,
      data_inicio: startsAt.toISOString(),
      data_fim: endsAt.toISOString(),
      local: place,
      status: "agendada",
    });

    if (error) {
      setSaveState("error");
      setStatus(`Erro ao salvar: ${error.message}`);
      return;
    }

    setSaveState("saved");
    setStatus("Horario salvo. Voltando para agenda...");
    window.setTimeout(() => {
      router.push("/agenda");
      router.refresh();
    }, 800);
  }

  return (
    <div className="space-y-4">
      <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <label className="block">
          <span className="text-sm font-semibold text-slate-600">Aluno</span>
          <select
            className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-base outline-none"
            value={studentId}
            onChange={(event) => setStudentId(event.target.value)}
          >
            <option value="">Selecione</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-600">Data</span>
          <input
            className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-base outline-none"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-600">Horario</span>
          <input
            className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-base outline-none"
            type="time"
            value={time}
            onChange={(event) => setTime(event.target.value)}
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-600">Local</span>
          <input
            className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-base outline-none"
            value={place}
            onChange={(event) => setPlace(event.target.value)}
          />
        </label>
      </section>

      <div
        className={[
          "rounded-lg border p-3 text-sm font-bold",
          saveState === "error"
            ? "border-rose-200 bg-rose-50 text-rose-700"
            : saveState === "saved"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-slate-200 bg-white text-slate-500",
        ].join(" ")}
      >
        {status}
      </div>

      <button
        type="button"
        onClick={saveSchedule}
        disabled={saveState === "saving"}
        className="flex min-h-14 w-full items-center justify-center gap-2 rounded-lg bg-teal-600 text-base font-bold text-white active:scale-[0.98] disabled:opacity-70"
      >
        {saveState === "saving" ? (
          <Loader2 className="animate-spin" size={20} />
        ) : saveState === "saved" ? (
          <CheckCircle2 size={20} />
        ) : (
          <Save size={20} />
        )}
        {saveState === "saved" ? "Salvo" : "Salvar horario"}
      </button>
    </div>
  );
}
