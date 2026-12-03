"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  correctPublishedMarkAction,
  publishExamResultsAction,
  reopenExamResultsAction,
} from "@/app/actions/results";
import type { ExamReviewEvaluation, StudentResultRow } from "@/lib/exams/results";
import { formatTimeDisplay, getExamStatusBadgeClass } from "@/lib/exams/constants";
import { formatDob } from "@/lib/utils/date";

export type MarkHistoryItem = {
  id: string;
  studentCode: string;
  studentName: string;
  previousMarks: number | null;
  newMarks: number | null;
  reason: string;
  modifiedByEmail: string | null;
  modifiedAt: string;
};

type ExamMeta = {
  id: string;
  title: string;
  subject: string;
  examDate: string;
  startTime: string;
  durationMinutes: number;
  totalMarks: number;
  passMarks: number;
  status: string;
  hasPublishedBefore: boolean;
  resultsPublishedAt: string | null;
  resultsReopenedAt: string | null;
  reopenReason: string | null;
};

type FilterKey = "All" | "Pass" | "Fail" | "Absent" | "Incomplete";

function formatTimestamp(iso: string | null): string {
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

export function ReviewResultsClient({
  exam,
  evaluation,
  history,
}: {
  exam: ExamMeta;
  evaluation: ExamReviewEvaluation;
  history: MarkHistoryItem[];
}) {
  const [filter, setFilter] = useState<FilterKey>("All");
  const [search, setSearch] = useState("");
  const [showPublishConfirm, setShowPublishConfirm] = useState(false);
  const [showReopenConfirm, setShowReopenConfirm] = useState(false);
  const [reopenNote, setReopenNote] = useState("");
  const [editingRow, setEditingRow] = useState<StudentResultRow | null>(null);
  const [editMarkValue, setEditMarkValue] = useState("");
  const [editReason, setEditReason] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const isPublished = exam.status === "Results Published";
  const isReopened = !isPublished && exam.hasPublishedBefore;

  const reviewBadgeClass =
    evaluation.reviewStatus === "Published"
      ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
      : evaluation.reviewStatus === "Ready for Review"
        ? "border border-[#F2C6CB] bg-[#FDF2F3] text-[#A90011]"
        : "bg-amber-100 text-amber-800 border border-amber-200";

  const q = search.trim().toLowerCase();
  const filteredRows = evaluation.rows.filter((row) => {
    if (filter !== "All" && row.outcome !== filter) return false;
    if (!q) return true;
    return (
      row.studentCode.toLowerCase().includes(q) ||
      row.fullName.toLowerCase().includes(q)
    );
  });

  function openEditCorrection(row: StudentResultRow) {
    setFeedback(null);
    setEditingRow(row);
    setEditMarkValue(
      row.marksObtained !== null ? String(row.marksObtained) : ""
    );
    setEditReason("");
  }

  function handleConfirmPublish() {
    setFeedback(null);
    startTransition(async () => {
      const res = await publishExamResultsAction(exam.id);
      setShowPublishConfirm(false);
      if (res.error) {
        setFeedback({ type: "error", text: res.error });
        return;
      }
      setFeedback({
        type: "success",
        text: res.message ?? "Results published.",
      });
    });
  }

  function handleConfirmReopen() {
    setFeedback(null);
    startTransition(async () => {
      const res = await reopenExamResultsAction(exam.id, reopenNote);
      setShowReopenConfirm(false);
      setReopenNote("");
      if (res.error) {
        setFeedback({ type: "error", text: res.error });
        return;
      }
      setFeedback({
        type: "success",
        text: res.message ?? "Results reopened.",
      });
    });
  }

  function handleSaveCorrection() {
    if (!editingRow) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await correctPublishedMarkAction(
        exam.id,
        editingRow.participantId,
        editingRow.studentId,
        editMarkValue,
        editReason
      );
      if (res.error) {
        setFeedback({ type: "error", text: res.error });
        return;
      }
      setEditingRow(null);
      setEditMarkValue("");
      setEditReason("");
      setFeedback({
        type: "success",
        text: res.message ?? "Mark updated.",
      });
    });
  }

  const filterTabs: { key: FilterKey; label: string; count: number }[] = [
    { key: "All", label: "All", count: evaluation.rows.length },
    { key: "Pass", label: "Pass", count: evaluation.summary.passCount },
    { key: "Fail", label: "Fail", count: evaluation.summary.failCount },
    { key: "Absent", label: "Absent", count: evaluation.summary.absentCount },
    {
      key: "Incomplete",
      label: "Incomplete",
      count: evaluation.rows.filter((r) => r.outcome === "Incomplete").length,
    },
  ];

  return (
    <div className="space-y-5 pb-28 md:pb-10">
      {/* Examination Summary Card */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Examination Summary
            </p>
            <h2 className="mt-1 text-lg font-bold text-zinc-950">
              {exam.title} — {exam.subject}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              {formatDob(exam.examDate)} at {formatTimeDisplay(exam.startTime)}{" "}
              · {exam.durationMinutes} mins · Max {exam.totalMarks} · Pass{" "}
              {exam.passMarks}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${reviewBadgeClass}`}
            >
              {evaluation.reviewStatus}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${getExamStatusBadgeClass(
                exam.status
              )}`}
            >
              {exam.status}
            </span>
          </div>
        </div>

        {exam.resultsPublishedAt ? (
          <p className="mt-3 text-xs text-zinc-600">
            {isPublished ? "Published on " : "Last published on "}
            <strong>{formatTimestamp(exam.resultsPublishedAt)}</strong>
          </p>
        ) : null}

        {isReopened ? (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            <p className="font-semibold">
              Reopened for correction on{" "}
              {formatTimestamp(exam.resultsReopenedAt)}.
            </p>
            <p className="mt-0.5">
              Results are currently hidden from students. Edit any student mark
              below (reason required), then click <strong>Republish Results</strong>.
            </p>
            {exam.reopenReason ? (
              <p className="mt-1 text-amber-800">
                Reopen note: {exam.reopenReason}
              </p>
            ) : null}
          </div>
        ) : null}
      </section>

      {/* Class Summary Metrics */}
      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 text-center shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Class Average
          </p>
          <p className="mt-1 text-xl font-bold text-zinc-950">
            {evaluation.summary.classAverage !== null
              ? evaluation.summary.classAverage
              : "-"}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 text-center shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Highest Mark
          </p>
          <p className="mt-1 text-xl font-bold text-emerald-700">
            {evaluation.summary.highestMark !== null
              ? evaluation.summary.highestMark
              : "-"}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 text-center shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Lowest Mark
          </p>
          <p className="mt-1 text-xl font-bold text-[#A90011]">
            {evaluation.summary.lowestMark !== null
              ? evaluation.summary.lowestMark
              : "-"}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-800">
            Pass Count
          </p>
          <p className="mt-1 text-xl font-bold text-emerald-950">
            {evaluation.summary.passCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#F2C6CB] bg-[#FDF2F3] p-3.5 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A90011]">
            Fail Count
          </p>
          <p className="mt-1 text-xl font-bold text-[#7A000C]">
            {evaluation.summary.failCount}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 text-center shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Present / Absent
          </p>
          <p className="mt-1 text-lg font-bold text-zinc-950">
            {evaluation.summary.presentCount} / {evaluation.summary.absentCount}
          </p>
        </div>
      </section>

      {/* Validation Checklist */}
      {evaluation.issues.length > 0 ? (
        <section className="space-y-3 rounded-2xl border border-[#F2C6CB] bg-[#FDF2F3] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#A90011]">
              Publishing Blocked — Required Corrections
            </h3>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#A90011]">
              {evaluation.issues.length} issue
              {evaluation.issues.length === 1 ? "" : "s"}
            </span>
          </div>

          <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#7A000C]">
            {evaluation.issues.map((issue, idx) => (
              <li key={idx}>{issue.message}</li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href={`/admin/exams/${exam.id}/attendance`}
              className="inline-flex min-h-[44px] items-center rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#A90011] shadow-sm ring-1 ring-[#F2C6CB] hover:bg-zinc-50"
            >
              Update Attendance →
            </Link>
            {!exam.hasPublishedBefore ? (
              <Link
                href={`/admin/exams/${exam.id}/marks`}
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#A90011] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#8A000E]"
              >
                Enter Marks →
              </Link>
            ) : null}
          </div>
        </section>
      ) : !isPublished ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          All validation checks passed. This examination is{" "}
          <strong>Ready for Review</strong> and can be published.
        </div>
      ) : null}

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "error"
              ? "border-[#F2C6CB] bg-[#FDF2F3] text-[#A90011]"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* Individual Student Results (Mobile-first Cards) */}
      <section className="space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-base font-semibold text-zinc-950">
            Student Results ({evaluation.rows.length})
          </h3>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search GKM01 or student name..."
            className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#A90011] focus:outline-none sm:w-72 sm:text-sm"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto rounded-xl bg-zinc-100 p-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`min-h-[40px] shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === tab.key
                  ? "bg-white text-zinc-950 shadow-sm"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {filteredRows.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
            No students match the selected filter.
          </div>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {filteredRows.map((row) => {
              const attendanceBadge =
                row.attendanceStatus === "Present"
                  ? "bg-emerald-100 text-emerald-800"
                  : row.attendanceStatus === "Absent"
                    ? "bg-red-100 text-[#A90011]"
                    : "bg-amber-100 text-amber-800";
              const attendanceText =
                row.attendanceStatus === "Assigned"
                  ? "Not Marked"
                  : row.attendanceStatus;

              const outcomeBadge =
                row.outcome === "Pass"
                  ? "bg-emerald-600 text-white"
                  : row.outcome === "Fail"
                    ? "bg-[#A90011] text-white"
                    : row.outcome === "Absent"
                      ? "bg-zinc-200 text-zinc-700"
                      : "bg-amber-100 text-amber-800";

              const isEditingThis = editingRow?.participantId === row.participantId;

              return (
                <div
                  key={row.participantId}
                  className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-bold text-[#A90011]">
                        {row.studentCode}
                      </span>
                      <p className="mt-0.5 truncate text-base font-semibold text-zinc-950">
                        {row.fullName}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${attendanceBadge}`}
                      >
                        {attendanceText}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${outcomeBadge}`}
                      >
                        {row.outcome}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-zinc-50 px-3.5 py-2.5">
                    <span className="text-xs font-medium text-zinc-500">
                      Marks Obtained
                    </span>
                    <span className="text-base font-bold text-zinc-950">
                      {row.attendanceStatus === "Absent"
                        ? "—"
                        : row.marksObtained !== null
                          ? `${row.marksObtained} / ${exam.totalMarks}`
                          : "Pending"}
                    </span>
                  </div>

                  {/* Correction action when reopened after publication */}
                  {isReopened && row.attendanceStatus !== "Absent" ? (
                    isEditingThis ? (
                      <div className="mt-3 space-y-2.5 rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] p-3">
                        <p className="text-xs font-semibold text-[#A90011]">
                          Correct Published Mark
                        </p>
                        <input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          max={exam.totalMarks}
                          step="0.5"
                          value={editMarkValue}
                          onChange={(e) => setEditMarkValue(e.target.value)}
                          placeholder={`0 – ${exam.totalMarks}`}
                          className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-base font-semibold text-zinc-950 focus:border-[#A90011] focus:outline-none sm:text-sm"
                        />
                        <input
                          type="text"
                          value={editReason}
                          onChange={(e) => setEditReason(e.target.value)}
                          placeholder="Reason for correction (required)..."
                          className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#A90011] focus:outline-none sm:text-sm"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => setEditingRow(null)}
                            className="min-h-[44px] rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-700"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={handleSaveCorrection}
                            className="min-h-[44px] rounded-xl bg-[#A90011] px-3 py-2 text-xs font-semibold text-white hover:bg-[#8A000E] disabled:opacity-50"
                          >
                            {isPending ? "Saving..." : "Save Correction"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openEditCorrection(row)}
                        className="mt-3 min-h-[44px] w-full rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] px-3 py-2 text-xs font-semibold text-[#A90011] transition-colors hover:bg-[#F9DDE0]"
                      >
                        Edit Mark (Correction)
                      </button>
                    )
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Audit History of Published Mark Corrections */}
      {history.length > 0 ? (
        <section className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
          <h3 className="text-base font-semibold text-zinc-950">
            Mark Modification History ({history.length})
          </h3>
          <div className="space-y-2.5">
            {history.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-zinc-950">
                    <span className="font-mono text-[#A90011]">
                      {item.studentCode}
                    </span>{" "}
                    · {item.studentName}
                  </span>
                  <span className="font-mono font-bold text-zinc-900">
                    {item.previousMarks !== null ? item.previousMarks : "None"}{" "}
                    → {item.newMarks !== null ? item.newMarks : "Cleared"}
                  </span>
                </div>
                <p className="mt-1 text-zinc-700">
                  <strong>Reason:</strong> {item.reason}
                </p>
                <p className="mt-1 text-[11px] text-zinc-500">
                  Modified by {item.modifiedByEmail ?? "Admin"} on{" "}
                  {formatTimestamp(item.modifiedAt)}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Sticky Bottom Action Bar */}
      <div className="fixed inset-x-0 bottom-[56px] z-30 border-t border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur md:sticky md:bottom-4 md:rounded-2xl md:border md:shadow-lg">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="min-w-0 text-xs text-zinc-600">
            <p className="truncate font-semibold text-zinc-950">
              Status: {evaluation.reviewStatus}
            </p>
            <p className="truncate">
              {isPublished
                ? "Visible to assigned students"
                : evaluation.canPublish
                  ? "All checks passed"
                  : `${evaluation.issues.length} issue(s) to resolve`}
            </p>
          </div>

          {isPublished ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() => setShowReopenConfirm(true)}
              className="min-h-[48px] shrink-0 rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] px-5 py-2.5 text-sm font-semibold text-[#A90011] transition-colors hover:bg-[#F9DDE0] disabled:opacity-50"
            >
              Reopen Results
            </button>
          ) : (
            <button
              type="button"
              disabled={!evaluation.canPublish || isPending}
              onClick={() => setShowPublishConfirm(true)}
              className="min-h-[48px] shrink-0 rounded-xl bg-[#A90011] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#8A000E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {exam.hasPublishedBefore ? "Republish Results" : "Publish Results"}
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Screen: Publish Results */}
      {showPublishConfirm ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-publish-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
        >
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <h3
              id="confirm-publish-title"
              className="text-lg font-bold text-zinc-950"
            >
              {exam.hasPublishedBefore
                ? "Confirm Republish Results"
                : "Confirm Publish Results"}
            </h3>
            <p className="mt-1 text-sm text-zinc-600">
              {exam.title} ({exam.subject})
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs">
              <div>
                <dt className="text-zinc-500">Assigned</dt>
                <dd className="font-bold text-zinc-950">
                  {evaluation.summary.totalAssigned}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Class Average</dt>
                <dd className="font-bold text-zinc-950">
                  {evaluation.summary.classAverage ?? "-"} / {exam.totalMarks}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Pass / Fail</dt>
                <dd className="font-bold text-zinc-950">
                  {evaluation.summary.passCount} Pass ·{" "}
                  {evaluation.summary.failCount} Fail
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Absent</dt>
                <dd className="font-bold text-zinc-950">
                  {evaluation.summary.absentCount}
                </dd>
              </div>
            </dl>

            <p className="mt-4 rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] px-3.5 py-2.5 text-xs text-[#7A000C]">
              Publishing will set the exam status to{" "}
              <strong>Results Published</strong> and make results visible only
              to assigned students.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setShowPublishConfirm(false)}
                className="min-h-[48px] rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmPublish}
                className="min-h-[48px] rounded-xl bg-[#A90011] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8A000E] disabled:opacity-50"
              >
                {isPending ? "Publishing..." : "Confirm & Publish"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Confirmation Screen: Reopen Results */}
      {showReopenConfirm ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-reopen-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
        >
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <h3
              id="confirm-reopen-title"
              className="text-lg font-bold text-zinc-950"
            >
              Reopen Published Results
            </h3>
            <p className="mt-1.5 text-sm text-zinc-600">
              Reopening hides results from students until you complete
              corrections and republish.
            </p>

            <div className="mt-4">
              <label
                htmlFor="reopenNote"
                className="block text-xs font-semibold text-zinc-700"
              >
                Reopen Note (Optional)
              </label>
              <input
                id="reopenNote"
                type="text"
                value={reopenNote}
                onChange={(e) => setReopenNote(e.target.value)}
                placeholder="e.g. Rechecking Question 4 marks"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#A90011] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setShowReopenConfirm(false)}
                className="min-h-[48px] rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmReopen}
                className="min-h-[48px] rounded-xl bg-[#A90011] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8A000E] disabled:opacity-50"
              >
                {isPending ? "Reopening..." : "Confirm Reopen"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
