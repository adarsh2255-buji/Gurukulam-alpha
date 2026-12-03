import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PortalNav } from "@/components/portal-nav";
import { getAuthenticatedStudent } from "@/lib/auth/student-session";
import {
  formatTimeDisplay,
  getExamStatusBadgeClass,
} from "@/lib/exams/constants";
import { computeStudentAnalytics } from "@/lib/analytics/performance";
import {
  computeExamPercentage,
  fetchStudentAssignedExams,
  fetchStudentPublishedResults,
  splitAssignedExams,
} from "@/lib/student/portal";
import { formatDob } from "@/lib/utils/date";

async function StudentHomeContent() {
  const student = await getAuthenticatedStudent();
  if (!student) {
    redirect("/student/login");
  }

  const [assignedExams, publishedResults] = await Promise.all([
    fetchStudentAssignedExams(student),
    fetchStudentPublishedResults(student),
  ]);

  const analytics = computeStudentAnalytics(assignedExams, publishedResults);
  const { upcomingExams } = splitAssignedExams(assignedExams);
  const recentUpcoming = upcomingExams.slice(0, 3);
  const recentResults = publishedResults.slice(0, 3);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      {/* Student Identity Banner */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-lg border border-[#F2C6CB] bg-[#FDF2F3] px-3 py-1 font-mono text-sm font-bold text-[#A90011]">
            {student.student_code}
          </span>
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
            Approved Student
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-zinc-950">
          {student.full_name}
        </h1>
        <p className="mt-0.5 text-xs text-zinc-500">
          Date of Birth: {formatDob(student.date_of_birth)}
        </p>
      </section>

      {/* 4 Core Summary Metrics (2x2 mobile -> 4 cols desktop) */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link
          href="/student/exams"
          className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition-colors hover:border-[#F2C6CB]"
        >
          <p className="text-xs font-medium text-zinc-500">Assigned Exams</p>
          <p className="mt-1 text-2xl font-bold text-zinc-950">
            {assignedExams.length}
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">Tap to view schedule</p>
        </Link>

        <Link
          href="/student/performance"
          className="rounded-2xl border border-[#F2C6CB] bg-[#FDF2F3] p-4 shadow-sm transition-colors hover:border-[#A90011]"
        >
          <p className="text-xs font-medium text-[#A90011]">Average %</p>
          <p className="mt-1 text-2xl font-bold text-[#7A000C]">
            {analytics.overallAverage !== null
              ? `${analytics.overallAverage}%`
              : "—"}
          </p>
          <p className="mt-1 text-[11px] text-[#A90011]/80">
            Published & attended
          </p>
        </Link>

        <Link
          href="/student/performance"
          className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm transition-colors hover:border-emerald-300"
        >
          <p className="text-xs font-medium text-emerald-800">Passed Exams</p>
          <p className="mt-1 text-2xl font-bold text-emerald-950">
            {analytics.passedCount}
          </p>
          <p className="mt-1 text-[11px] text-emerald-700">
            From published results
          </p>
        </Link>

        <Link
          href="/student/performance"
          className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition-colors hover:border-[#F2C6CB]"
        >
          <p className="text-xs font-medium text-zinc-500">Attendance %</p>
          <p className="mt-1 text-2xl font-bold text-zinc-950">
            {analytics.attendancePercentage !== null
              ? `${analytics.attendancePercentage}%`
              : "—"}
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">
            {analytics.recordedAttendanceCount > 0
              ? `${analytics.presentCount}/${analytics.recordedAttendanceCount} attended`
              : "Not recorded yet"}
          </p>
        </Link>
      </section>

      {/* My Performance Shortcut Section */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F2C6CB] bg-white p-5 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-zinc-950">
            My Performance Analytics
          </h2>
          <p className="text-xs text-zinc-600">
            View subject-wise averages, progress trends, highest/lowest
            scores, and pass/fail insights.
          </p>
        </div>
        <Link
          href="/student/performance"
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#A90011] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#8A000E] sm:w-auto"
        >
          Open My Performance →
        </Link>
      </section>

      {/* Upcoming Examinations */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-950">
            Upcoming Examinations
          </h2>
          <Link
            href="/student/exams"
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#A90011] hover:text-[#8A000E]"
          >
            All Exams →
          </Link>
        </div>

        {recentUpcoming.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-500 shadow-sm">
            No upcoming examinations scheduled for you right now.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {recentUpcoming.map((exam) => (
              <div
                key={exam.exam_id}
                className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-zinc-950">
                      {exam.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-zinc-600">
                      {exam.subject}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getExamStatusBadgeClass(
                      exam.status
                    )}`}
                  >
                    {exam.status}
                  </span>
                </div>

                <div className="mt-3 space-y-1 text-xs text-zinc-500">
                  <p>
                    {formatDob(exam.exam_date)} at{" "}
                    {formatTimeDisplay(exam.start_time)}
                  </p>
                  <p>
                    {exam.duration_minutes} mins · Max {exam.total_marks} marks
                  </p>
                  {exam.chapter ? (
                    <p className="truncate">Chapter: {exam.chapter}</p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recently Published Results */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-950">
            Recently Published Results
          </h2>
          <Link
            href="/student/results"
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#A90011] hover:text-[#8A000E]"
          >
            All Results →
          </Link>
        </div>

        {recentResults.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-500 shadow-sm">
            No published results available yet.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {recentResults.map((result) => {
              const isAbsent = result.participation_status === "Absent";
              const pct = isAbsent
                ? null
                : computeExamPercentage(result.marks_obtained, result.total_marks);
              const badgeClass = isAbsent
                ? "bg-zinc-200 text-zinc-700"
                : result.passed
                  ? "bg-emerald-600 text-white"
                  : "bg-[#A90011] text-white";
              const badgeText = isAbsent
                ? "Absent"
                : result.passed
                  ? "Pass"
                  : "Fail";

              return (
                <Link
                  key={result.exam_id}
                  href={`/student/results/${result.exam_id}`}
                  className="block rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition-colors hover:border-[#F2C6CB]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-zinc-950">
                        {result.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {result.subject} · {formatDob(result.exam_date)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
                    >
                      {badgeText}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between rounded-xl bg-zinc-50 px-3 py-2.5 text-sm">
                    <span className="font-bold text-zinc-950">
                      {isAbsent
                        ? "Absent"
                        : `${result.marks_obtained ?? "-"} / ${result.total_marks}`}
                    </span>
                    <span className="font-semibold text-[#A90011]">
                      {pct !== null ? `${pct}%` : "—"}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function StudentDashboardPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50">
      <PortalNav mode="student" active="home" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
              Loading student dashboard...
            </div>
          }
        >
          <StudentHomeContent />
        </Suspense>
      </main>
    </div>
  );
}
