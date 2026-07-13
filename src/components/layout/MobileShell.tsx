import type { ReactNode } from "react";
import { BottomTabs } from "@/components/layout/BottomTabs";

export function MobileShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-stone-50 text-slate-950">
      <div className="mx-auto min-h-dvh w-full max-w-md bg-stone-50 shadow-sm shadow-slate-200">
        {children}
      </div>
      <BottomTabs />
    </div>
  );
}
