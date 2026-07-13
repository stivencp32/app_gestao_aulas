"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { TechnicalProfilePageClient } from "@/components/students/TechnicalProfilePageClient";

export function TechnicalProfilePageFromQuery() {
  const searchParams = useSearchParams();
  const studentId = searchParams.get("id");

  if (!studentId) {
    return (
      <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-bold leading-6 text-rose-700">
          Aluno nao informado.
        </div>
        <Link
          href="/alunos"
          className="mt-4 flex min-h-12 items-center justify-center rounded-lg bg-teal-600 text-sm font-bold text-white"
        >
          Voltar para alunos
        </Link>
      </main>
    );
  }

  return <TechnicalProfilePageClient studentId={studentId} />;
}
