import { Suspense } from "react";
import { TechnicalProfilePageFromQuery } from "@/components/students/TechnicalProfilePageFromQuery";

export default function TechnicalProfilePage() {
  return (
    <Suspense>
      <TechnicalProfilePageFromQuery />
    </Suspense>
  );
}
