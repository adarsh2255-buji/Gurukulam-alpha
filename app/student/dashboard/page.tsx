import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PortalNav } from "@/components/portal-nav";
import { getAuthenticatedStudent } from "@/lib/auth/student-session";
import { formatDob } from "@/lib/utils/date";

async function StudentDashboardContent() {
  const student = await getAuthenticatedStudent();
  if (!student) {
    redirect("/student/login");
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-indigo-100 px-2.5 py-1 font-mono text-sm font-bold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
            {student.student_code}
          </span>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            Approved
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold text-zinc-950 dark:text-zinc-50">
          Welcome, {student.full_name}
        </h1>
        <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
          Date of Birth: {formatDob(student.date_of_birth)}
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
          Exam Marks
        </h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Your student account is approved and active. Published exam marks and
          report cards will appear here once exams and scores are recorded by
          your administrator.
        </p>
      </div>
    </div>
  );
}

export default function StudentDashboardPage() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <PortalNav mode="student" active="dashboard" />
      <main className="px-6 py-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-4xl rounded-2xl border border-zinc-200 bg-white p-8 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
              Loading student dashboard...
            </div>
          }
        >
          <StudentDashboardContent />
        </Suspense>
      </main>
    </div>
  );
}
