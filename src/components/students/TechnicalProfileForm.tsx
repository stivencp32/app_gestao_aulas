"use client";

import { CheckCircle2, Loader2, Plus, Save, ShieldCheck, X } from "lucide-react";
import { useMemo, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import type {
  MainGoal,
  Student,
  StudentGender,
  StudentTechnicalProfile,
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
  { value: "percepcao_ritmica", label: "Percepcao ritmica" },
  { value: "apoio_respiracao", label: "Apoio/respiracao" },
  { value: "tensao_corporal", label: "Tensao corporal" },
  { value: "transicao_registro", label: "Transicao de registro" },
];

const emptyProfile: StudentTechnicalProfile = {
  studentId: "",
  gender: "",
  voiceType: "",
  lowestComfortableNote: "",
  highestComfortableNote: "",
  musicalStyles: [],
  mainGoal: "",
  technicalChallenges: [],
  customTechnicalChallenges: [],
  vocalHealth: {
    reflux: false,
    allergies: false,
    pathology: false,
    extraItems: [],
    notes: "",
  },
  createdAt: "",
  updatedAt: "",
};

export function TechnicalProfileForm({
  student,
  profile,
}: {
  student: Student;
  profile?: StudentTechnicalProfile;
}) {
  const [form, setForm] = useState<StudentTechnicalProfile>({
    ...emptyProfile,
    ...profile,
    studentId: student.id,
  });
  const [status, setStatus] = useState("Pronto para salvar");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );
  const [newChallenge, setNewChallenge] = useState("");
  const [newHealthItem, setNewHealthItem] = useState("");

  const selectedRange = useMemo(() => {
    if (!form.lowestComfortableNote && !form.highestComfortableNote) {
      return "Ainda nao definida";
    }

    return `${form.lowestComfortableNote || "?"} a ${
      form.highestComfortableNote || "?"
    }`;
  }, [form.highestComfortableNote, form.lowestComfortableNote]);

  function flashSaved() {
    setSaveState("idle");
    setStatus("Alteracoes nao salvas");
  }

  async function saveTechnicalProfile() {
    if (!supabase) {
      setSaveState("error");
      setStatus("Supabase nao configurado.");
      return;
    }

    setSaveState("saving");
    setStatus("Salvando perfil...");

    const basePayload = {
      aluno_id: student.id,
      tipo_voz: form.voiceType || null,
      nota_mais_grave_confortavel: form.lowestComfortableNote.trim() || null,
      nota_mais_aguda_confortavel: form.highestComfortableNote.trim() || null,
      estilos_musicais: form.musicalStyles,
      objetivo_principal: form.mainGoal || null,
      desafios_tecnicos: form.technicalChallenges,
      tem_refluxo: form.vocalHealth.reflux,
      tem_alergias: form.vocalHealth.allergies,
      teve_patologia_vocal: form.vocalHealth.pathology,
      historico_saude_vocal: form.vocalHealth.notes.trim() || null,
      updated_at: new Date().toISOString(),
    };

    const fullPayload = {
      ...basePayload,
      genero: form.gender || null,
      desafios_tecnicos_extras: form.customTechnicalChallenges,
      saude_vocal_extras: form.vocalHealth.extraItems,
    };

    let { error } = await supabase
      .from("perfil_tecnico")
      .upsert(fullPayload, { onConflict: "aluno_id" });

    if (
      error &&
      (error.message.includes("genero") ||
        error.message.includes("desafios_tecnicos_extras") ||
        error.message.includes("saude_vocal_extras"))
    ) {
      const fallbackResult = await supabase
        .from("perfil_tecnico")
        .upsert(basePayload, { onConflict: "aluno_id" });
      error = fallbackResult.error;

      if (!error) {
        setSaveState("saved");
        setStatus("Perfil salvo. Rode a migracao para salvar sexo e extras.");
        return;
      }
    }

    if (error) {
      setSaveState("error");
      setStatus(`Erro ao salvar: ${error.message}`);
      return;
    }

    setSaveState("saved");
    setStatus("Perfil tecnico salvo.");
  }

  function toggleArrayValue<T extends string>(
    key: "musicalStyles" | "technicalChallenges",
    value: T,
  ) {
    setForm((current) => {
      const currentValues = current[key] as T[];
      const nextValues = currentValues.includes(value)
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value];

      return { ...current, [key]: nextValues };
    });
    flashSaved();
  }

  function updateHealth(key: "reflux" | "allergies" | "pathology") {
    setForm((current) => ({
      ...current,
      vocalHealth: {
        ...current.vocalHealth,
        [key]: !current.vocalHealth[key],
      },
    }));
    flashSaved();
  }

  function addCustomTechnicalChallenge() {
    const value = newChallenge.trim();
    if (!value) {
      return;
    }

    setForm((current) => ({
      ...current,
      customTechnicalChallenges: [
        ...current.customTechnicalChallenges,
        value,
      ],
    }));
    setNewChallenge("");
    flashSaved();
  }

  function removeCustomTechnicalChallenge(value: string) {
    setForm((current) => ({
      ...current,
      customTechnicalChallenges: current.customTechnicalChallenges.filter(
        (item) => item !== value,
      ),
    }));
    flashSaved();
  }

  function addHealthItem() {
    const value = newHealthItem.trim();
    if (!value) {
      return;
    }

    setForm((current) => ({
      ...current,
      vocalHealth: {
        ...current.vocalHealth,
        extraItems: [...current.vocalHealth.extraItems, value],
      },
    }));
    setNewHealthItem("");
    flashSaved();
  }

  function removeHealthItem(value: string) {
    setForm((current) => ({
      ...current,
      vocalHealth: {
        ...current.vocalHealth,
        extraItems: current.vocalHealth.extraItems.filter(
          (item) => item !== value,
        ),
      },
    }));
    flashSaved();
  }

  return (
    <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
      <section className="rounded-lg bg-slate-950 p-4 text-white">
        <p className="text-sm text-teal-200">Perfil tecnico inicial</p>
        <h2 className="mt-1 text-2xl font-bold">{student.name}</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-xs text-slate-300">Extensao confortavel</p>
            <p className="mt-1 text-lg font-bold">{selectedRange}</p>
          </div>
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-xs text-slate-300">Status</p>
            <p className="mt-1 text-lg font-bold">{status}</p>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="text-base font-bold text-slate-950">Sexo</h3>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {[
            { value: "feminino", label: "Feminino" },
            { value: "masculino", label: "Masculino" },
          ].map((option) => (
            <TagButton
              key={option.value}
              selected={form.gender === option.value}
              onClick={() => {
                setForm((current) => ({
                  ...current,
                  gender: option.value as StudentGender,
                }));
                flashSaved();
              }}
            >
              {option.label}
            </TagButton>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="text-base font-bold text-slate-950">
          Classificacao vocal
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {voiceTypes.map((option) => (
            <TagButton
              key={option.value}
              selected={form.voiceType === option.value}
              onClick={() => {
                setForm((current) => ({
                  ...current,
                  voiceType: option.value,
                }));
                flashSaved();
              }}
            >
              {option.label}
            </TagButton>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="text-base font-bold text-slate-950">Extensao vocal</h3>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label>
            <span className="text-sm font-semibold text-slate-600">
              Mais grave
            </span>
            <input
              className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-base font-semibold uppercase outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
              placeholder="C3"
              value={form.lowestComfortableNote}
              onChange={(event) => {
                setForm((current) => ({
                  ...current,
                  lowestComfortableNote: event.target.value.toUpperCase(),
                }));
                flashSaved();
              }}
            />
          </label>
          <label>
            <span className="text-sm font-semibold text-slate-600">
              Mais aguda
            </span>
            <input
              className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-base font-semibold uppercase outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
              placeholder="A5"
              value={form.highestComfortableNote}
              onChange={(event) => {
                setForm((current) => ({
                  ...current,
                  highestComfortableNote: event.target.value.toUpperCase(),
                }));
                flashSaved();
              }}
            />
          </label>
        </div>
      </section>

      <TagSection title="Estilo musical preferido">
        {styleOptions.map((style) => (
          <TagButton
            key={style}
            selected={form.musicalStyles.includes(style)}
            onClick={() => toggleArrayValue("musicalStyles", style)}
          >
            {style}
          </TagButton>
        ))}
      </TagSection>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="text-base font-bold text-slate-950">
          Objetivo principal
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {mainGoals.map((option) => (
            <TagButton
              key={option.value}
              selected={form.mainGoal === option.value}
              onClick={() => {
                setForm((current) => ({
                  ...current,
                  mainGoal: option.value,
                }));
                flashSaved();
              }}
            >
              {option.label}
            </TagButton>
          ))}
        </div>
      </section>

      <TagSection title="Desafios tecnicos identificados">
        {challengeOptions.map((challenge) => (
          <TagButton
            key={challenge.value}
            selected={form.technicalChallenges.includes(challenge.value)}
            onClick={() =>
              toggleArrayValue("technicalChallenges", challenge.value)
            }
          >
            {challenge.label}
          </TagButton>
        ))}
        {form.customTechnicalChallenges.map((challenge) => (
          <RemovableTag
            key={challenge}
            label={challenge}
            onRemove={() => removeCustomTechnicalChallenge(challenge)}
          />
        ))}
        <AddTagControl
          value={newChallenge}
          placeholder="Adicionar outro desafio"
          onChange={setNewChallenge}
          onAdd={addCustomTechnicalChallenge}
        />
      </TagSection>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="text-base font-bold text-slate-950">
          Historico de saude vocal
        </h3>
        <div className="mt-3 grid gap-2">
          <HealthToggle
            label="Refluxo"
            selected={form.vocalHealth.reflux}
            onClick={() => updateHealth("reflux")}
          />
          <HealthToggle
            label="Alergias constantes"
            selected={form.vocalHealth.allergies}
            onClick={() => updateHealth("allergies")}
          />
          <HealthToggle
            label="Patologia vocal anterior"
            selected={form.vocalHealth.pathology}
            onClick={() => updateHealth("pathology")}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {form.vocalHealth.extraItems.map((item) => (
            <RemovableTag
              key={item}
              label={item}
              onRemove={() => removeHealthItem(item)}
            />
          ))}
        </div>
        <AddTagControl
          value={newHealthItem}
          placeholder="Adicionar observacao de saude"
          onChange={setNewHealthItem}
          onAdd={addHealthItem}
        />
        <textarea
          className="mt-3 min-h-28 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-4 text-base leading-6 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
          placeholder="Ex: nodulos, fendas, rouquidao frequente, cuidados medicos..."
          value={form.vocalHealth.notes}
          onChange={(event) => {
            setForm((current) => ({
              ...current,
              vocalHealth: {
                ...current.vocalHealth,
                notes: event.target.value,
              },
            }));
            flashSaved();
          }}
        />
      </section>

      <button
        type="button"
        onClick={saveTechnicalProfile}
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
        {saveState === "saved" ? "Perfil salvo" : "Salvar perfil tecnico"}
      </button>
    </form>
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

function HealthToggle({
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
      <ShieldCheck className="sr-only" size={16} />
    </button>
  );
}
