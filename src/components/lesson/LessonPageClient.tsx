"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LessonWorkspace } from "@/components/lesson/LessonWorkspace";

export function LessonPageClient() {
  const searchParams = useSearchParams();
  const lessonId = searchParams.get("id");

  if (!lessonId) {
    return (
      <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-bold leading-6 text-rose-700">
          Aula nao informada.
        </div>
        <Link
          href="/agenda"
          className="mt-4 flex min-h-12 items-center justify-center rounded-lg bg-teal-600 text-sm font-bold text-white"
        >
          Voltar para agenda
        </Link>
      </main>
    );
  }

  return <LessonWorkspace lessonId={lessonId} />;
}
