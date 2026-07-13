"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Plus,
  Save,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { schools } from "@/lib/mock-data";
import { supabase } from "@/lib/supabase/client";
import type {
  MainGoal,
  StudentOrigin,
  TechnicalChallenge,
  VoiceType,
} from "@/types/app";

const voiceTypes: { value: VoiceType; label: string }[] = [
  { value: "soprano", label: "Soprano" },
  { value: "mezzo_soprano", label: "Mezzo" },
  { value: "contralto", label: "Contralto" },
  { value: "tenor", label: "Tenor" },
  { value: "baritono", label: "Baritono" },
  { value: "baixo", label: "Baixo" },
];

const styleOptions = ["Pop", "Gospel", "MPB", "Rock", "Lirico", "Jazz"];

const mainGoals: { value: MainGoal; label: string }[] = [
  { value: "hobby", label: "Hobby" },
  { value: "igreja", label: "Igreja" },
  { value: "performance_profissional", label: "Profissional" },
  { value: "gravacao", label: "Gravacao" },
  { value: "tecnica_vocal", label: "Tecnica vocal" },
  { value: "outro", label: "Outro" },
];

const challengeOptions: { value: TechnicalChallenge; label: string }[] = [
  { value: "afinacao", label: "Afinacao" },
  { value: "percepcao_ritmica", label: "Ritmo" },
  { value: "apoio_respiracao", label: "Apoio/respiracao" },
  { value: "tensao_corporal", label: "Tensao mandibula/laringe" },
  { value: "transicao_registro", label: "Transicao de registro" },
];

type RegistrationForm = {
  name: string;
  phone: string;
  email: string;
  origin: StudentOrigin | "";
  schoolId: string;
  newSchoolName: string;
  voiceType: VoiceType | "";
  lowestNote: string;
  highestNote: string;
  styles: string[];
  mainGoal: MainGoal | "";
  challenges: TechnicalChallenge[];
  customChallenges: string[];
  reflux: boolean;
  hoarseness: boolean;
  vocalCallus: boolean;
  vocalHealthExtras: string[];
  healthNotes: string;
};

const initialForm: RegistrationForm = {
  name: "",
  phone: "",
  email: "",
  origin: "",
  schoolId: "",
  newSchoolName: "",
  voiceType: "",
  lowestNote: "",
  highestNote: "",
  styles: [],
  mainGoal: "",
  challenges: [],
  customChallenges: [],
  reflux: false,
  hoarseness: false,
  vocalCallus: false,
  vocalHealthExtras: [],
  healthNotes: "",
};

export function StudentRegistrationForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initialForm);
  const [newChallenge, setNewChallenge] = useState("");
  const [newHealthItem, setNewHealthItem] = useState("");
  const [status, setStatus] = useState("Nao salvo");
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");

  function saveLocalDraft() {
    window.localStorage.setItem(
      "luciana-aulas:new-student-draft",
      JSON.stringify({
        ...form,
        savedAt: new Date().toISOString(),
      }),
    );
  }

  function saveDraft() {
    setSaveState("saving");
    setStatus("Salvando...");
    saveLocalDraft();

    window.setTimeout(() => {
      setSaveState("saved");
      setStatus("Rascunho salvo neste dispositivo");
    }, 500);
  }

  async function saveToSupabase() {
    if (!form.name.trim()) {
      setSaveState("error");
      setStatus("Informe o nome do aluno antes de salvar.");
      return;
    }

    if (!form.origin) {
      setSaveState("error");
      setStatus("Escolha se o aluno e Particular ou Escola.");
      return;
    }

    if (!supabase) {
      saveLocalDraft();
      setSaveState("error");
      setStatus("Supabase nao configurado. Rascunho salvo no aparelho.");
      return;
    }

    setSaveState("saving");
    setStatus("Salvando no Supabase...");

    try {
      let schoolId: string | null = null;

      if (form.origin === "escola") {
        const selectedSchoolName =
          form.newSchoolName.trim() ||
          schools.find((school) => school.id === form.schoolId)?.name ||
          "";

        if (!selectedSchoolName) {
          setSaveState("error");
          setStatus("Informe a escola do aluno.");
          return;
        }

        const { data: existingSchool, error: schoolSelectError } = await supabase
          .from("escolas")
          .select("id")
          .eq("nome", selectedSchoolName)
          .maybeSingle();

        if (schoolSelectError) {
          throw schoolSelectError;
        }

        if (existingSchool) {
          schoolId = existingSchool.id;
        } else {
          const { data: createdSchool, error: schoolInsertError } =
            await supabase
              .from("escolas")
              .insert({ nome: selectedSchoolName })
              .select("id")
              .single();

          if (schoolInsertError) {
            throw schoolInsertError;
          }

          schoolId = createdSchool.id;
        }
      }

      const { data: createdStudent, error: studentError } = await supabase
        .from("alunos")
        .insert({
          nome: form.name.trim(),
          telefone: form.phone.trim() || null,
          email: form.email.trim() || null,
          nivel: "iniciante",
          tipo_vinculo: form.origin,
          escola_id: schoolId,
          objetivo_atual: null,
          observacoes: null,
        })
        .select("id")
        .single();

      if (studentError) {
        throw studentError;
      }

      const { error: profileError } = await supabase
        .from("perfil_tecnico")
        .insert({
          aluno_id: createdStudent.id,
          tipo_voz: form.voiceType || null,
          nota_mais_grave_confortavel: form.lowestNote.trim() || null,
          nota_mais_aguda_confortavel: form.highestNote.trim() || null,
          estilos_musicais: form.styles,
          objetivo_principal: form.mainGoal || null,
          desafios_tecnicos: form.challenges,
          desafios_tecnicos_extras: form.customChallenges,
          tem_refluxo: form.reflux,
          tem_alergias: false,
          tem_rouquidao_frequente: form.hoarseness,
          teve_calos_vocais: form.vocalCallus,
          teve_patologia_vocal: form.vocalCallus,
          saude_vocal_extras: form.vocalHealthExtras,
          historico_saude_vocal: form.healthNotes.trim() || null,
        });

      if (profileError) {
        throw profileError;
      }

      window.localStorage.removeItem("luciana-aulas:new-student-draft");
      setSaveState("saved");
      setStatus("Aluno salvo. Voltando para alunos...");
      window.setTimeout(() => {
        router.push("/alunos");
        router.refresh();
      }, 800);
    } catch (error) {
      saveLocalDraft();
      setSaveState("error");
      setStatus(
        error instanceof Error
          ? `Erro ao salvar: ${error.message}`
          : "Erro ao salvar. Rascunho salvo no aparelho.",
      );
    }
  }

  function toggleArrayValue<T extends string>(
    key: "styles" | "challenges",
    value: T,
  ) {
    setForm((current) => {
      const values = current[key] as T[];
      return {
        ...current,
        [key]: values.includes(value)
          ? values.filter((item) => item !== value)
          : [...values, value],
      };
    });
    saveDraft();
  }

  function addCustomChallenge() {
    const value = newChallenge.trim();
    if (!value || form.customChallenges.includes(value)) {
      return;
    }

    setForm((current) => ({
      ...current,
      customChallenges: [...current.customChallenges, value],
    }));
    setNewChallenge("");
    saveDraft();
  }

  function removeCustomChallenge(value: string) {
    setForm((current) => ({
      ...current,
      customChallenges: current.customChallenges.filter(
        (item) => item !== value,
      ),
    }));
    saveDraft();
  }

  function addVocalHealthExtra() {
    const value = newHealthItem.trim();
    if (!value || form.vocalHealthExtras.includes(value)) {
      return;
    }

    setForm((current) => ({
      ...current,
      vocalHealthExtras: [...current.vocalHealthExtras, value],
    }));
    setNewHealthItem("");
    saveDraft();
  }

  function removeVocalHealthExtra(value: string) {
    setForm((current) => ({
      ...current,
      vocalHealthExtras: current.vocalHealthExtras.filter(
        (item) => item !== value,
      ),
    }));
    saveDraft();
  }

  return (
    <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
      <section className="rounded-lg bg-slate-950 p-4 text-white">
        <p className="text-sm text-teal-200">Novo aluno</p>
        <h2 className="mt-1 text-2xl font-bold">Ficha de cadastro</h2>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {["Dados", "Vinculo", "Tecnico"].map((label, index) => (
            <div
              key={label}
              className={[
                "rounded-lg px-2 py-3 text-center text-xs font-bold",
                step === index + 1 ? "bg-teal-400 text-slate-950" : "bg-white/10",
              ].join(" ")}
            >
              {label}
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm font-semibold text-slate-300">{status}</p>
      </section>

      {step === 1 ? (
        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h3 className="text-base font-bold text-slate-950">Dados pessoais</h3>
          <div className="mt-3 space-y-3">
            <TextInput
              label="Nome"
              value={form.name}
              placeholder="Nome completo"
              onChange={(value) => setForm((current) => ({ ...current, name: value }))}
            />
            <TextInput
              label="Telefone"
              value={form.phone}
              placeholder="(11) 99999-9999"
              inputMode="tel"
              onChange={(value) => setForm((current) => ({ ...current, phone: value }))}
            />
            <TextInput
              label="E-mail"
              value={form.email}
              placeholder="aluno@email.com"
              inputMode="email"
              onChange={(value) => setForm((current) => ({ ...current, email: value }))}
            />
          </div>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h3 className="text-base font-bold text-slate-950">
            Origem do aluno
          </h3>
          <div className="mt-3 grid gap-2">
            <ChoiceCard
              selected={form.origin === "particular"}
              title="Particular"
              description="Aluno atendido diretamente pela professora."
              onClick={() =>
                setForm((current) => ({
                  ...current,
                  origin: "particular",
                  schoolId: "",
                  newSchoolName: "",
                }))
              }
            />
            <ChoiceCard
              selected={form.origin === "escola"}
              title="Escola de Musica"
              description="Aluno vinculado a uma escola parceira."
              onClick={() =>
                setForm((current) => ({ ...current, origin: "escola" }))
              }
            />
          </div>

          {form.origin === "escola" ? (
            <div className="mt-4 space-y-3">
              <p className="text-sm font-bold text-slate-700">Qual escola?</p>
              <div className="grid gap-2">
                {schools.map((school) => (
                  <TagButton
                    key={school.id}
                    selected={form.schoolId === school.id}
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        schoolId: school.id,
                        newSchoolName: "",
                      }))
                    }
                  >
                    {school.name}
                  </TagButton>
                ))}
              </div>
              <TextInput
                label="Outra escola"
                value={form.newSchoolName}
                placeholder="Nome da escola"
                onChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    newSchoolName: value,
                    schoolId: "",
                  }))
                }
              />
            </div>
          ) : null}
        </section>
      ) : null}

      {step === 3 ? (
        <div className="space-y-4">
          <TagSection title="Classificacao vocal">
            {voiceTypes.map((voice) => (
              <TagButton
                key={voice.value}
                selected={form.voiceType === voice.value}
                onClick={() =>
                  setForm((current) => ({ ...current, voiceType: voice.value }))
                }
              >
                {voice.label}
              </TagButton>
            ))}
          </TagSection>

          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="text-base font-bold text-slate-950">Extensao vocal</h3>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <TextInput
                label="Mais grave"
                value={form.lowestNote}
                placeholder="C3"
                onChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    lowestNote: value.toUpperCase(),
                  }))
                }
              />
              <TextInput
                label="Mais aguda"
                value={form.highestNote}
                placeholder="A5"
                onChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    highestNote: value.toUpperCase(),
                  }))
                }
              />
            </div>
          </section>

          <TagSection title="Estilo musical preferido">
            {styleOptions.map((style) => (
              <TagButton
                key={style}
                selected={form.styles.includes(style)}
                onClick={() => toggleArrayValue("styles", style)}
              >
                {style}
              </TagButton>
            ))}
          </TagSection>

          <TagSection title="Objetivo principal">
            {mainGoals.map((goal) => (
              <TagButton
                key={goal.value}
                selected={form.mainGoal === goal.value}
                onClick={() =>
                  setForm((current) => ({ ...current, mainGoal: goal.value }))
                }
              >
                {goal.label}
              </TagButton>
            ))}
          </TagSection>

          <TagSection title="Desafios tecnicos">
            {challengeOptions.map((challenge) => (
              <TagButton
                key={challenge.value}
                selected={form.challenges.includes(challenge.value)}
                onClick={() => toggleArrayValue("challenges", challenge.value)}
              >
                {challenge.label}
              </TagButton>
            ))}
            {form.customChallenges.map((challenge) => (
              <RemovableTag
                key={challenge}
                label={challenge}
                onRemove={() => removeCustomChallenge(challenge)}
              />
            ))}
            <AddTagControl
              value={newChallenge}
              placeholder="Adicionar outro desafio"
              onChange={setNewChallenge}
              onAdd={addCustomChallenge}
            />
          </TagSection>

          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="text-base font-bold text-slate-950">Saude vocal</h3>
            <div className="mt-3 grid gap-2">
              <ToggleRow
                label="Refluxo"
                selected={form.reflux}
                onClick={() =>
                  setForm((current) => ({ ...current, reflux: !current.reflux }))
                }
              />
              <ToggleRow
                label="Rouquidao frequente"
                selected={form.hoarseness}
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    hoarseness: !current.hoarseness,
                  }))
                }
              />
              <ToggleRow
                label="Calos vocais / nodulos"
                selected={form.vocalCallus}
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    vocalCallus: !current.vocalCallus,
                  }))
                }
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {form.vocalHealthExtras.map((item) => (
                <RemovableTag
                  key={item}
                  label={item}
                  onRemove={() => removeVocalHealthExtra(item)}
                />
              ))}
            </div>
            <AddTagControl
              value={newHealthItem}
              placeholder="Adicionar observacao de saude"
              onChange={setNewHealthItem}
              onAdd={addVocalHealthExtra}
            />
            <textarea
              className="mt-3 min-h-28 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-4 text-base leading-6 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
              placeholder="Observacoes de saude vocal..."
              value={form.healthNotes}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  healthNotes: event.target.value,
                }))
              }
            />
          </section>
        </div>
      ) : null}

      <div
        aria-live="polite"
        className={[
          "rounded-lg border p-3 text-sm font-bold transition",
          saveState === "saved"
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : saveState === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
            : saveState === "saving"
              ? "border-teal-200 bg-teal-50 text-teal-700"
              : "border-slate-200 bg-white text-slate-500",
        ].join(" ")}
      >
        {saveState === "saving" ? (
          <span className="flex items-center gap-2">
            <Loader2 className="animate-spin" size={18} />
            Salvando ficha...
          </span>
        ) : saveState === "saved" ? (
          <span className="flex items-center gap-2">
            <CheckCircle2 size={18} />
            {status}
          </span>
        ) : saveState === "error" ? (
          <span className="flex items-center gap-2">
            <CheckCircle2 size={18} />
            {status}
          </span>
        ) : (
          "Toque em salvar para guardar a ficha."
        )}
      </div>

      <footer className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => setStep((current) => Math.max(1, current - 1))}
          className="flex min-h-12 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-700 disabled:opacity-40"
        >
          <ArrowLeft size={18} />
          Voltar
        </button>
        {step < 3 ? (
          <button
            type="button"
            onClick={() => setStep((current) => Math.min(3, current + 1))}
            className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-teal-600 text-sm font-bold text-white"
          >
            Avancar
            <ArrowRight size={18} />
          </button>
        ) : (
          <button
            type="button"
            onClick={saveToSupabase}
            disabled={saveState === "saving"}
            className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-teal-600 text-sm font-bold text-white disabled:opacity-70"
          >
            {saveState === "saving" ? (
              <Loader2 className="animate-spin" size={18} />
            ) : saveState === "saved" ? (
              <CheckCircle2 size={18} />
            ) : (
              <Save size={18} />
            )}
            {saveState === "saved" ? "Salvo" : "Salvar"}
          </button>
        )}
      </footer>
    </form>
  );
}

function TextInput({
  label,
  value,
  placeholder,
  inputMode = "text",
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  inputMode?: "text" | "tel" | "email";
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-600">{label}</span>
      <input
        className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-base outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
        placeholder={placeholder}
        value={value}
        inputMode={inputMode}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function ChoiceCard({
  selected,
  title,
  description,
  onClick,
}: {
  selected: boolean;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "flex min-h-20 items-center gap-3 rounded-lg border p-3 text-left active:scale-[0.99]",
        selected
          ? "border-teal-600 bg-teal-50"
          : "border-slate-200 bg-slate-50",
      ].join(" ")}
    >
      <span
        className={[
          "grid h-8 w-8 shrink-0 place-items-center rounded-md border",
          selected
            ? "border-teal-600 bg-teal-600 text-white"
            : "border-slate-300 bg-white text-transparent",
        ].join(" ")}
      >
        <Check size={18} strokeWidth={3} />
      </span>
      <span>
        <span className="block font-bold text-slate-950">{title}</span>
        <span className="mt-1 block text-sm leading-5 text-slate-500">
          {description}
        </span>
      </span>
    </button>
  );
}

function TagSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h3 className="text-base font-bold text-slate-950">{title}</h3>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </section>
  );
}

function TagButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "min-h-12 rounded-lg px-4 text-sm font-bold transition active:scale-95",
        selected
          ? "bg-teal-600 text-white"
          : "bg-slate-50 text-slate-700 ring-1 ring-slate-200",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function RemovableTag({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-rose-50 px-3 text-sm font-bold text-rose-700">
      {label}
      <button
        type="button"
        onClick={onRemove}
        className="grid h-7 w-7 place-items-center rounded-md bg-white/80 active:scale-95"
        aria-label={`Remover ${label}`}
      >
        <X size={15} />
      </button>
    </span>
  );
}

function AddTagControl({
  value,
  placeholder,
  onChange,
  onAdd,
}: {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onAdd: () => void;
}) {
  return (
    <div className="mt-1 flex min-w-full gap-2">
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            onAdd();
          }
        }}
        className="min-h-12 min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-base outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
        placeholder={placeholder}
      />
      <button
        type="button"
        onClick={onAdd}
        className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-teal-600 text-white active:scale-95"
        aria-label={placeholder}
      >
        <Plus size={22} />
      </button>
    </div>
  );
}

function ToggleRow({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 items-center justify-between rounded-lg bg-slate-50 px-3 text-left active:scale-[0.99]"
    >
      <span className="font-semibold text-slate-800">{label}</span>
      <span
        className={[
          "flex h-8 w-14 items-center rounded-full p-1 transition",
          selected ? "bg-teal-600" : "bg-slate-300",
        ].join(" ")}
      >
        <span
          className={[
            "h-6 w-6 rounded-full bg-white transition",
            selected ? "translate-x-6" : "translate-x-0",
          ].join(" ")}
        />
      </span>
    </button>
  );
}
