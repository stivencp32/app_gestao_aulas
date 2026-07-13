"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { StudentCard } from "@/components/students/StudentCard";
import type { Student } from "@/types/app";

export function StudentsList({ students }: { students: Student[] }) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredStudents = useMemo(() => {
    if (!normalizedQuery) {
      return students;
    }

    return students.filter((student) =>
      [
        student.name,
        student.phone,
        student.level,
        student.origin,
        student.schoolName ?? "",
        student.nextGoal,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [normalizedQuery, students]);

  return (
    <>
      <label className="mb-4 flex min-h-12 items-center gap-3 rounded-lg border border-slate-200 bg-white px-3">
        <Search size={20} className="text-slate-400" />
        <input
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-slate-400"
          placeholder="Buscar aluno"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="grid h-9 w-9 place-items-center rounded-md text-slate-500 active:scale-95"
            aria-label="Limpar busca"
          >
            <X size={20} />
          </button>
        ) : null}
      </label>

      <section className="space-y-3">
        {filteredStudents.map((student) => (
          <StudentCard key={student.id} student={student} />
        ))}
      </section>

      {filteredStudents.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-500">
          Nenhum aluno encontrado.
        </div>
      ) : null}
    </>
  );
}
