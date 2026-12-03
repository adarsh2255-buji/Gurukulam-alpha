"use client";

import Link from "next/link";
import { useState } from "react";
import { AnalyticsCalculationNote } from "@/components/analytics-calculation-note";
import {
  AnalyticsTrendPanel,
  type TrendChartPoint,
} from "@/components/analytics-trend-panel";
import type { AdminClassAnalyticsSummary } from "@/lib/analytics/performance";
import { formatDob } from "@/lib/utils/date";

export function AdminAnalyticsClient({
  summary,
}: {
  summary: AdminClassAnalyticsSummary;
}) {
  const [studentQuery, setStudentQuery] = useState("");
  const [showAttentionOnly, setShowAttentionOnly] = useState(false);

  const trendPoints: TrendChartPoint[] = summary.classTrend.map((pt) => ({
    id: pt.examId,
    title: pt.title,
    subjectKey: pt.subjectKey,
    subjectName: pt.subjectName,
    examType: pt.examType,
    examDate: pt.examDate,
    percentage: pt.averagePercentage,
    detailText: `Pass Rate: ${pt.passPercentage}% (${pt.attendedCount} attended, ${pt.absentCount} absent)`,
  }));

  const q = studentQuery.trim().toLowerCase();
  const filteredStudents = summary.studentAnalyticsList.filter((item) => {
    if (showAttentionOnly && item.attentionReasons.length === 0) {
      return false;
    }
    if (!q) return true;
    return (
      item.student.student_code.toLowerCase().includes(q) ||
      item.student.full_name.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Class Performance Summary */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Active Students
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-950">
            {summary.totalActiveStudents}
          </p>
        </div>

        <div className="rounded-2xl border border-[#F2C6CB] bg-[#FDF2F3] p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A90011]">
            Overall Class Average
          </p>
          <p className="mt-1 text-2xl font-bold text-[#7A000C]">
            {summary.overallClassAverage !== null
              ? `${summary.overallClassAverage}%`
              : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-800">
            Latest Exam Pass %
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-950">
            {summary.latestExam ? `${summary.latestExam.passPercentage}%` : "—"}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-emerald-700">
            {summary.latestExam
              ? `${summary.latestExam.title} (${formatDob(summary.latestExam.examDate)})`
              : "No published exams"}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-800">
            Needing Attention
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-950">
            {summary.studentsNeedingAttention.length}
          </p>
          <p className="mt-0.5 text-[11px] text-amber-800">
            Flagged by academic / attendance rules
          </p>
        </div>
      </section>

      {/* Overall Class Performance Trend */}
      <AnalyticsTrendPanel
        title="Overall Class Performance Trend"
        subtitle="Chronological class average percentage across published examinations."
        points={trendPoints}
        availableSubjects={summary.availableSubjects}
        availableExamTypes={summary.availableExamTypes}
      />

      {/* Subject-Wise Class Averages */}
      <section className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
        <div>
          <h2 className="text-base font-semibold text-zinc-950">
            Subject-Wise Class Averages
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Calculated from published, attended examinations in each subject.
          </p>
        </div>

        {summary.subjectAverages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center text-sm text-zinc-500">
            No published subject results available yet.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {summary.subjectAverages.map((sub) => (
              <div
                key={sub.subjectKey}
                className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-zinc-950">
                      {sub.subjectName}
                    </h3>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {sub.examCount} exam{sub.examCount === 1 ? "" : "s"} ·{" "}
                      {sub.entryCount} graded entries · Pass Rate:{" "}
                      {sub.passPercentage}%
                    </p>
                  </div>
                  <span className="rounded-lg bg-white px-2.5 py-1 text-sm font-bold text-[#A90011] shadow-sm">
                    {sub.averagePercentage}%
                  </span>
                </div>

                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-zinc-200">
                  <div
                    className={`h-full rounded-full ${
                      sub.averagePercentage < 50
                        ? "bg-[#A90011]"
                        : "bg-emerald-600"
                    }`}
                    style={{
                      width: `${Math.max(4, Math.min(100, sub.averagePercentage))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Students Needing Attention */}
      <section className="space-y-3 rounded-2xl border border-[#F2C6CB] bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#A90011]">
              Students Needing Attention ({summary.studentsNeedingAttention.length})
            </h2>
            <p className="mt-0.5 text-xs text-zinc-600">
              Flagged for repeated failures, declining recent scores, low
              attendance (&lt;75%), repeated absences, or low subject averages
              (&lt;45%).
            </p>
          </div>
        </div>

        {summary.studentsNeedingAttention.length === 0 ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            No students currently trigger academic or attendance attention flags.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {summary.studentsNeedingAttention.map((item) => (
              <div
                key={item.studentId}
                className="flex flex-col justify-between rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-bold text-[#A90011]">
                        {item.studentCode}
                      </span>
                      <h3 className="truncate text-base font-bold text-zinc-950">
                        {item.fullName}
                      </h3>
                    </div>

                    <div className="text-right text-xs">
                      <p className="font-bold text-zinc-950">
                        Avg:{" "}
                        {item.overallAverage !== null
                          ? `${item.overallAverage}%`
                          : "—"}
                      </p>
                      <p className="text-zinc-600">
                        Att:{" "}
                        {item.attendancePercentage !== null
                          ? `${item.attendancePercentage}%`
                          : "—"}
                      </p>
                    </div>
                  </div>

                  <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-[#7A000C]">
                    {item.reasons.map((reason, idx) => (
                      <li key={idx}>{reason}</li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/admin/analytics/students/${item.studentId}`}
                  className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#A90011] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8A000E]"
                >
                  Open Student Analytics →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Individual Student Analytics Directory */}
      <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-zinc-950">
              All Active Students ({summary.studentAnalyticsList.length})
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Select any student to view their complete performance history.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => setShowAttentionOnly((v) => !v)}
              className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                showAttentionOnly
                  ? "border-[#A90011] bg-[#A90011] text-white"
                  : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
              }`}
            >
              {showAttentionOnly ? "Showing Flagged Only" : "Filter Flagged Only"}
            </button>

            <input
              type="search"
              value={studentQuery}
              onChange={(e) => setStudentQuery(e.target.value)}
              placeholder="Search GKM01 or name..."
              className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#A90011] focus:outline-none sm:w-64 sm:text-sm"
            />
          </div>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-6 text-center text-sm text-zinc-500">
            No active students match your filter.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {filteredStudents.map(({ student, analytics, attentionReasons }) => (
              <Link
                key={student.id}
                href={`/admin/analytics/students/${student.id}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 transition-colors hover:border-[#F2C6CB]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#A90011]">
                      {student.student_code}
                    </span>
                    {attentionReasons.length > 0 ? (
                      <span className="rounded-full bg-[#FDF2F3] px-2 py-0.5 text-[10px] font-semibold text-[#A90011] ring-1 ring-[#F2C6CB]">
                        Attention
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 truncate text-sm font-bold text-zinc-950">
                    {student.full_name}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Attended: {analytics.totalAttendedExams} · Pass:{" "}
                    {analytics.passedCount} · Fail: {analytics.failedCount}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold text-zinc-950">
                    {analytics.overallAverage !== null
                      ? `${analytics.overallAverage}%`
                      : "—"}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    Att:{" "}
                    {analytics.attendancePercentage !== null
                      ? `${analytics.attendancePercentage}%`
                      : "—"}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#A90011]">
                    View →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <AnalyticsCalculationNote scope="admin" />
    </div>
  );
}
