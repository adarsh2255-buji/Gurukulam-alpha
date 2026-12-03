import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AnalyticsCalculationNote } from "@/components/analytics-calculation-note";
import {
  AnalyticsTrendPanel,
  type TrendChartPoint,
} from "@/components/analytics-trend-panel";
import { PortalNav } from "@/components/portal-nav";
import {
  computeStudentAnalytics,
  normalizeSubjectKey,
} from "@/lib/analytics/performance";
import { getAuthenticatedStudent } from "@/lib/auth/student-session";
import {
  fetchStudentAssignedExams,
  fetchStudentPublishedResults,
} from "@/lib/student/portal";
import { formatDob } from "@/lib/utils/date";

async function StudentSubjectDetailContent({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const student = await getAuthenticatedStudent();
  if (!student) {
    redirect("/student/login");
  }

  const { subject } = await params;
  const decodedKey = normalizeSubjectKey(decodeURIComponent(subject));

  const [assignedExams, publishedResults] = await Promise.all([
    fetchStudentAssignedExams(student),
    fetchStudentPublishedResults(student),
  ]);

  const analytics = computeStudentAnalytics(assignedExams, publishedResults);
  const subjectSummary = analytics.subjects.find(
    (s) => s.subjectKey === decodedKey
  );

  if (!subjectSummary) {
    notFound();
  }

  const trendPoints: TrendChartPoint[] = subjectSummary.exams.map((p) => ({
    id: p.examId,
    title: p.title,
    subjectKey: p.subjectKey,
    subjectName: p.subjectName,
    examType: p.examType,
    examDate: p.examDate,
    percentage: p.percentage,
    detailText: `${p.marksObtained} / ${p.totalMarks} (${p.passed ? "Pass" : "Fail"})`,
  }));

  const subjectExamTypes = Array.from(
    new Set(subjectSummary.exams.map((e) => e.examType))
  );

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5">
      <div>
        <Link
          href="/student/performance"
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#A90011] hover:text-[#8A000E]"
        >
          ← Back to My Performance
        </Link>
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A90011]">
              Subject Performance
            </p>
            <h1 className="mt-1 text-2xl font-bold text-zinc-950">
              {subjectSummary.subjectName}
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500">
              {subjectSummary.examCount} attended published exam
              {subjectSummary.examCount === 1 ? "" : "s"}
            </p>
          </div>

          {subjectSummary.needsImprovement ? (
            <span className="rounded-full border border-[#F2C6CB] bg-[#FDF2F3] px-3 py-1 text-xs font-semibold text-[#A90011]">
              Needs Improvement
            </span>
          ) : (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              On Track
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] p-3.5 text-center">
            <p className="text-[11px] font-semibold uppercase text-[#A90011]">
              Subject Average
            </p>
            <p className="mt-1 text-xl font-bold text-[#7A000C]">
              {subjectSummary.averagePercentage}%
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-center">
            <p className="text-[11px] font-semibold uppercase text-zinc-500">
              Highest
            </p>
            <p className="mt-1 text-xl font-bold text-emerald-700">
              {subjectSummary.highestPercentage}%
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-center">
            <p className="text-[11px] font-semibold uppercase text-zinc-500">
              Lowest
            </p>
            <p className="mt-1 text-xl font-bold text-[#A90011]">
              {subjectSummary.lowestPercentage}%
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-center">
            <p className="text-[11px] font-semibold uppercase text-zinc-500">
              Pass / Fail
            </p>
            <p className="mt-1 text-xl font-bold text-zinc-950">
              {subjectSummary.passCount} / {subjectSummary.failCount}
            </p>
          </div>
        </div>
      </section>

      <AnalyticsTrendPanel
        title={`${subjectSummary.subjectName} Trend`}
        subtitle="Chronological performance in this subject."
        points={trendPoints}
        availableSubjects={[
          {
            key: subjectSummary.subjectKey,
            name: subjectSummary.subjectName,
          },
        ]}
        availableExamTypes={subjectExamTypes}
        hideSubjectFilter
      />

      <section className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-base font-semibold text-zinc-950">
          Examinations in {subjectSummary.subjectName}
        </h2>
        <div className="space-y-2.5">
          {[...subjectSummary.exams].reverse().map((exam) => (
            <Link
              key={exam.examId}
              href={`/student/results/${exam.examId}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 transition-colors hover:border-[#F2C6CB]"
            >
              <div>
                <p className="text-sm font-semibold text-zinc-950">
                  {exam.title}
                </p>
                <p className="text-xs text-zinc-500">
                  {formatDob(exam.examDate)} · {exam.examType}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold text-zinc-900">
                  {exam.marksObtained} / {exam.totalMarks} ({exam.percentage}%)
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    exam.passed
                      ? "bg-emerald-600 text-white"
                      : "bg-[#A90011] text-white"
                  }`}
                >
                  {exam.passed ? "Pass" : "Fail"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <AnalyticsCalculationNote scope="student" />
    </div>
  );
}

export default function StudentSubjectDetailPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50">
      <PortalNav mode="student" active="home" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-4xl rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
              Loading subject analytics...
            </div>
          }
        >
          <StudentSubjectDetailContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
