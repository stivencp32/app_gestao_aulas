import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StudentRegistrationForm } from "@/components/students/StudentRegistrationForm";

export default function NewStudentPage() {
  return (
    <main className="min-h-dvh px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="mb-5">
        <Link
          href="/alunos"
          className="mb-4 flex min-h-11 w-fit items-center gap-2 rounded-lg pr-3 text-sm font-bold text-slate-600 active:scale-95"
        >
          <ArrowLeft size={20} />
          Alunos
        </Link>
        <p className="text-sm font-semibold text-teal-700">Cadastro</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">Novo aluno</h1>
      </header>

      <StudentRegistrationForm />
    </main>
  );
}
