import { Suspense } from "react";
import { LessonPageClient } from "@/components/lesson/LessonPageClient";

export default function LessonPage() {
  return (
    <Suspense>
      <LessonPageClient />
    </Suspense>
  );
}
