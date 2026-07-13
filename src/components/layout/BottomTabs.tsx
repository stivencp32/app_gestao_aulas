"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, CalendarDays, Home, UserRoundSearch } from "lucide-react";

const tabs = [
  { href: "/", label: "Hoje", icon: Home },
  { href: "/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/relatorios", label: "Resumo", icon: BarChart3 },
  { href: "/alunos", label: "Alunos", icon: UserRoundSearch },
];

export function BottomTabs() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur">
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={[
                "flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-xs font-medium transition active:scale-95",
                active ? "bg-teal-50 text-teal-700" : "text-slate-500",
              ].join(" ")}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={22} strokeWidth={2.2} />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
