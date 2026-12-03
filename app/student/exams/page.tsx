import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PortalNav } from "@/components/portal-nav";
import { StudentExamsClient } from "@/components/student-exams-view";
import { getAuthenticatedStudent } from "@/lib/auth/student-session";
import {
  fetchStudentAssignedExams,
  splitAssignedExams,
} from "@/lib/student/portal";

async function StudentExamsContent() {
  const student = await getAuthenticatedStudent();
  if (!student) {
    redirect("/student/login");
  }

  const assignedExams = await fetchStudentAssignedExams(student);
  const { upcomingExams, completedExams } = splitAssignedExams(assignedExams);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <div className="border-b border-zinc-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-950">
          My Examinations
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Assigned upcoming and completed examinations for {student.full_name} (
          {student.student_code}).
        </p>
      </div>

      <StudentExamsClient
        upcomingExams={upcomingExams}
        completedExams={completedExams}
      />
    </div>
  );
}

export default function StudentExamsPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50">
      <PortalNav mode="student" active="exams" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
              Loading your examinations...
            </div>
          }
        >
          <StudentExamsContent />
        </Suspense>
      </main>
    </div>
  );
}
