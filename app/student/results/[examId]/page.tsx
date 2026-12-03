import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PortalNav } from "@/components/portal-nav";
import { getAuthenticatedStudent } from "@/lib/auth/student-session";
import { formatTimeDisplay } from "@/lib/exams/constants";
import {
  computeExamPercentage,
  fetchStudentPublishedResults,
} from "@/lib/student/portal";
import { formatDob } from "@/lib/utils/date";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatPublishedDate(iso: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

async function StudentResultDetailContent({
  params,
}: {
  params: Promise<{ examId: string }>;
}) {
  const student = await getAuthenticatedStudent();
  if (!student) {
    redirect("/student/login");
  }

  const { examId } = await params;
  if (!UUID_REGEX.test(examId)) {
    notFound();
  }

  const results = await fetchStudentPublishedResults(student, examId);
  if (results.length === 0) {
    // Either not assigned to this student or results are not published
    notFound();
  }

  const result = results[0];
  const isAbsent = result.participation_status === "Absent";
  const pct = isAbsent
    ? null
    : computeExamPercentage(result.marks_obtained, result.total_marks);

  const statusBannerClass = isAbsent
    ? "border-zinc-300 bg-zinc-100 text-zinc-800"
    : result.passed
      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
      : "border-[#F2C6CB] bg-[#FDF2F3] text-[#A90011]";

  const outcomeLabel = isAbsent
    ? "Absent"
    : result.passed
      ? "Passed"
      : "Failed";

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <div>
        <Link
          href="/student/results"
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#A90011] hover:text-[#8A000E]"
        >
          ← Back to My Results
        </Link>
      </div>

      {/* Exam & Outcome Summary */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A90011]">
              {result.subject}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950">
              {result.title}
            </h1>
            <p className="mt-1 text-xs text-zinc-500">
              {formatDob(result.exam_date)} at{" "}
              {formatTimeDisplay(result.start_time)} ·{" "}
              {result.duration_minutes} mins
            </p>
          </div>

          <span
            className={`rounded-full border px-3.5 py-1 text-xs font-bold ${statusBannerClass}`}
          >
            {outcomeLabel}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
              Obtained
            </p>
            <p className="mt-1 text-xl font-bold text-zinc-950">
              {isAbsent
                ? "Absent"
                : result.marks_obtained !== null
                  ? result.marks_obtained
                  : "-"}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
              Max Marks
            </p>
            <p className="mt-1 text-xl font-bold text-zinc-950">
              {result.total_marks}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
              Pass Marks
            </p>
            <p className="mt-1 text-xl font-bold text-zinc-950">
              {result.pass_marks}
            </p>
          </div>
          <div className="rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] p-3.5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A90011]">
              Percentage
            </p>
            <p className="mt-1 text-xl font-bold text-[#7A000C]">
              {pct !== null ? `${pct}%` : "—"}
            </p>
          </div>
        </div>
      </section>

      {/* Attendance & Syllabus Details */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-semibold text-zinc-950">
          Result Breakdown
        </h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-3">
            <dt className="text-zinc-500">Student</dt>
            <dd className="font-semibold text-zinc-950">
              {student.full_name} ({student.student_code})
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-3">
            <dt className="text-zinc-500">Attendance Status</dt>
            <dd className="font-semibold text-zinc-950">
              {result.participation_status}
            </dd>
          </div>
          {result.chapter ? (
            <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-3">
              <dt className="text-zinc-500">Chapter</dt>
              <dd className="text-right font-medium text-zinc-900">
                {result.chapter}
              </dd>
            </div>
          ) : null}
          {result.topics ? (
            <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-3">
              <dt className="text-zinc-500">Topics</dt>
              <dd className="text-right font-medium text-zinc-900">
                {result.topics}
              </dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-4">
            <dt className="text-zinc-500">Published On</dt>
            <dd className="text-right font-medium text-zinc-900">
              {formatPublishedDate(result.results_published_at)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Teacher Remarks */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-semibold text-zinc-950">
          Teacher Remarks
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
          {result.remarks && result.remarks.trim().length > 0
            ? result.remarks
            : "No remarks were added for this examination."}
        </p>
      </section>
    </div>
  );
}

export default function StudentResultDetailPage({
  params,
}: {
  params: Promise<{ examId: string }>;
}) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50">
      <PortalNav mode="student" active="results" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-3xl rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
              Loading result details...
            </div>
          }
        >
          <StudentResultDetailContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
