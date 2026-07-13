import { Suspense } from "react";
import { StudentProfilePageFromQuery } from "@/components/students/StudentProfilePageFromQuery";

export default function StudentProfilePage() {
  return (
    <Suspense>
      <StudentProfilePageFromQuery />
    </Suspense>
  );
}
