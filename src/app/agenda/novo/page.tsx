import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NewScheduleForm } from "@/components/schedule/NewScheduleForm";

export default function NewSchedulePage() {
  return (
    <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="mb-5">
        <Link
          href="/agenda"
          className="mb-4 flex min-h-11 w-fit items-center gap-2 rounded-lg pr-3 text-sm font-bold text-slate-600 active:scale-95"
        >
          <ArrowLeft size={20} />
          Agenda
        </Link>
        <p className="text-sm font-semibold text-teal-700">Agenda</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">
          Novo horario
        </h1>
      </header>

      <NewScheduleForm />
    </main>
  );
}
