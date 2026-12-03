import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PortalNav } from "@/components/portal-nav";
import { StudentAnalyticsView } from "@/components/student-analytics-view";
import { computeStudentAnalytics } from "@/lib/analytics/performance";
import { getAuthenticatedStudent } from "@/lib/auth/student-session";
import {
  fetchStudentAssignedExams,
  fetchStudentPublishedResults,
} from "@/lib/student/portal";

async function StudentPerformanceContent() {
  const student = await getAuthenticatedStudent();
  if (!student) {
    redirect("/student/login");
  }

  const [assignedExams, publishedResults] = await Promise.all([
    fetchStudentAssignedExams(student),
    fetchStudentPublishedResults(student),
  ]);

  const analytics = computeStudentAnalytics(assignedExams, publishedResults);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/student/dashboard"
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#A90011] hover:text-[#8A000E]"
        >
          ← Back to Home
        </Link>
      </div>

      <div className="border-b border-zinc-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-950">
          My Performance
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Analytics for {student.full_name} ({student.student_code}) from
          published examination results.
        </p>
      </div>

      <StudentAnalyticsView
        analytics={analytics}
        subjectLinkPrefix="/student/performance/subjects"
        resultLinkPrefix="/student/results"
      />
    </div>
  );
}

export default function StudentPerformancePage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50">
      <PortalNav mode="student" active="home" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
              Loading performance analytics...
            </div>
          }
        >
          <StudentPerformanceContent />
        </Suspense>
      </main>
    </div>
  );
}
