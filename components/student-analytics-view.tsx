import Link from "next/link";
import { AnalyticsCalculationNote } from "@/components/analytics-calculation-note";
import {
  AnalyticsTrendPanel,
  type TrendChartPoint,
} from "@/components/analytics-trend-panel";
import type { StudentAnalyticsSummary } from "@/lib/analytics/performance";
import { formatDob } from "@/lib/utils/date";

export function StudentAnalyticsView({
  analytics,
  subjectLinkPrefix,
  resultLinkPrefix,
}: {
  analytics: StudentAnalyticsSummary;
  subjectLinkPrefix?: string;
  resultLinkPrefix?: string;
}) {
  const trendChartPoints: TrendChartPoint[] = analytics.trendPoints.map(
    (p) => ({
      id: p.examId,
      title: p.title,
      subjectKey: p.subjectKey,
      subjectName: p.subjectName,
      examType: p.examType,
      examDate: p.examDate,
      percentage: p.percentage,
      detailText: `${p.marksObtained} / ${p.totalMarks} (${p.passed ? "Pass" : "Fail"})`,
    })
  );

  const recentTrendText =
    analytics.trendDirection === "improving"
      ? `Improving (+${analytics.trendDelta}% vs previous exam)`
      : analytics.trendDirection === "declining"
        ? `Declining (${analytics.trendDelta}% vs previous exam)`
        : analytics.trendDirection === "steady"
          ? `Steady (${analytics.trendDelta !== null && analytics.trendDelta >= 0 ? `+${analytics.trendDelta}` : analytics.trendDelta}%)`
          : "Need at least 2 attended published exams to compute a trend.";

  return (
    <div className="space-y-6">
      {/* 6 Core Performance Metrics */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-[#F2C6CB] bg-[#FDF2F3] p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A90011]">
            Overall Average
          </p>
          <p className="mt-1 text-2xl font-bold text-[#7A000C]">
            {analytics.overallAverage !== null
              ? `${analytics.overallAverage}%`
              : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Exams Attended
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-950">
            {analytics.totalAttendedExams}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Attendance %
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-950">
            {analytics.attendancePercentage !== null
              ? `${analytics.attendancePercentage}%`
              : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Highest Score
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {analytics.highestScoreExam
              ? `${analytics.highestScoreExam.percentage}%`
              : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-800">
            Passed
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-950">
            {analytics.passedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#F2C6CB] bg-[#FDF2F3] p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A90011]">
            Failed
          </p>
          <p className="mt-1 text-2xl font-bold text-[#7A000C]">
            {analytics.failedCount}
          </p>
        </div>
      </section>

      {/* Subject-Wise Performance */}
      <section className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
        <div>
          <h2 className="text-base font-semibold text-zinc-950">
            Subject-Wise Performance
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Individual subject averages from published, attended examinations.
          </p>
        </div>

        {analytics.subjects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center text-sm text-zinc-500">
            No published subject marks available yet.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {analytics.subjects.map((sub) => {
              const barColor = sub.needsImprovement
                ? "bg-[#A90011]"
                : "bg-emerald-600";

              const cardContent = (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4 transition-colors hover:border-[#F2C6CB]">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-zinc-950">
                        {sub.subjectName}
                      </h3>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {sub.examCount} exam{sub.examCount === 1 ? "" : "s"} ·{" "}
                        {sub.passCount} Pass · {sub.failCount} Fail
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {sub.needsImprovement ? (
                        <span className="rounded-full border border-[#F2C6CB] bg-[#FDF2F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#A90011]">
                          Needs Improvement
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                          On Track
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-zinc-600">Subject Average</span>
                      <span className="text-zinc-950">
                        {sub.averagePercentage}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-zinc-200">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{
                          width: `${Math.max(4, Math.min(100, sub.averagePercentage))}%`,
                        }}
                      />
                    </div>
                  </div>

                  {subjectLinkPrefix ? (
                    <p className="mt-2.5 text-xs font-semibold text-[#A90011]">
                      Open Subject Details →
                    </p>
                  ) : null}
                </div>
              );

              if (subjectLinkPrefix) {
                return (
                  <Link
                    key={sub.subjectKey}
                    href={`${subjectLinkPrefix}/${encodeURIComponent(sub.subjectKey)}`}
                    className="block"
                  >
                    {cardContent}
                  </Link>
                );
              }

              return <div key={sub.subjectKey}>{cardContent}</div>;
            })}
          </div>
        )}
      </section>

      {/* Performance Trend Chart with Filters */}
      <AnalyticsTrendPanel
        title="Performance Trend"
        subtitle="Chronological examination percentages (published, attended exams)."
        points={trendChartPoints}
        availableSubjects={analytics.availableSubjects}
        availableExamTypes={analytics.availableExamTypes}
      />

      {/* Examination Insights & Pass/Fail History */}
      <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-base font-semibold text-zinc-950">
          Examination Insights
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
              Highest-Scoring Exam
            </p>
            {analytics.highestScoreExam ? (
              <>
                <p className="mt-1 text-base font-bold text-emerald-950">
                  {analytics.highestScoreExam.title} (
                  {analytics.highestScoreExam.subjectName})
                </p>
                <p className="mt-0.5 text-xs text-emerald-800">
                  {analytics.highestScoreExam.marksObtained} /{" "}
                  {analytics.highestScoreExam.totalMarks} (
                  {analytics.highestScoreExam.percentage}%)
                </p>
              </>
            ) : (
              <p className="mt-1 text-sm text-emerald-800">No data yet</p>
            )}
          </div>

          <div className="rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#A90011]">
              Lowest-Scoring Exam
            </p>
            {analytics.lowestScoreExam ? (
              <>
                <p className="mt-1 text-base font-bold text-[#7A000C]">
                  {analytics.lowestScoreExam.title} (
                  {analytics.lowestScoreExam.subjectName})
                </p>
                <p className="mt-0.5 text-xs text-[#A90011]">
                  {analytics.lowestScoreExam.marksObtained} /{" "}
                  {analytics.lowestScoreExam.totalMarks} (
                  {analytics.lowestScoreExam.percentage}%)
                </p>
              </>
            ) : (
              <p className="mt-1 text-sm text-[#A90011]">No data yet</p>
            )}
          </div>

          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Overall Average
            </p>
            <p className="mt-1 text-lg font-bold text-zinc-950">
              {analytics.overallAverage !== null
                ? `${analytics.overallAverage}%`
                : "No published attended exams"}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Recent Performance Trend
            </p>
            <p className="mt-1 text-sm font-semibold text-zinc-900">
              {recentTrendText}
            </p>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <h3 className="text-sm font-semibold text-zinc-900">
            Pass / Fail History
          </h3>
          {analytics.passFailHistory.length === 0 ? (
            <p className="text-sm text-zinc-500">
              No published examination history yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {analytics.passFailHistory.map((item) => {
                const badgeClass =
                  item.outcome === "Pass"
                    ? "bg-emerald-600 text-white"
                    : item.outcome === "Fail"
                      ? "bg-[#A90011] text-white"
                      : "bg-zinc-200 text-zinc-700";

                const rowCard = (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 transition-colors hover:border-[#F2C6CB]">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-zinc-950">
                        {item.title} ·{" "}
                        <span className="text-[#A90011]">
                          {item.subjectName}
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {formatDob(item.examDate)} · {item.examType}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-bold text-zinc-900">
                        {item.outcome === "Absent"
                          ? "Absent"
                          : `${item.marksObtained ?? "-"} / ${item.totalMarks} (${item.percentage ?? "-"}%)`}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                      >
                        {item.outcome}
                      </span>
                    </div>
                  </div>
                );

                if (resultLinkPrefix) {
                  return (
                    <Link
                      key={item.examId}
                      href={`${resultLinkPrefix}/${item.examId}`}
                      className="block"
                    >
                      {rowCard}
                    </Link>
                  );
                }
                return <div key={item.examId}>{rowCard}</div>;
              })}
            </div>
          )}
        </div>
      </section>

      <AnalyticsCalculationNote scope="student" />
    </div>
  );
}
