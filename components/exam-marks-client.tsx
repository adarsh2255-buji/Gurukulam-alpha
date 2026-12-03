"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  saveMarksDraftAction,
  type AttendanceStatus,
} from "@/app/actions/attendance-marks";

export type MarksStudentItem = {
  participantId: string;
  studentId: string;
  studentCode: string;
  fullName: string;
  attendanceStatus: AttendanceStatus;
  initialMarks: number | null;
};

type FilterKey = "All" | "Pending" | "Entered" | "Present" | "Absent";

export function ExamMarksClient({
  examId,
  examStatus,
  hasPublishedBefore,
  totalMarks,
  passMarks,
  initialItems,
}: {
  examId: string;
  examStatus: string;
  hasPublishedBefore: boolean;
  totalMarks: number;
  passMarks: number;
  initialItems: MarksStudentItem[];
}) {
  const [marksMap, setMarksMap] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const item of initialItems) {
      initial[item.participantId] =
        item.initialMarks !== null ? String(item.initialMarks) : "";
    }
    return initial;
  });

  const [filter, setFilter] = useState<FilterKey>("All");
  const [search, setSearch] = useState("");
  const [dirty, setDirty] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const isCancelled = examStatus === "Cancelled";
  const isPublishedLocked =
    examStatus === "Results Published" || hasPublishedBefore;

  const enteredCount = initialItems.filter((item) => {
    if (item.attendanceStatus === "Absent") return false;
    return (marksMap[item.participantId] ?? "").trim() !== "";
  }).length;

  const absentCount = initialItems.filter(
    (item) => item.attendanceStatus === "Absent"
  ).length;

  const eligibleCount = initialItems.length - absentCount;
  const pendingCount = Math.max(0, eligibleCount - enteredCount);
  const notMarkedAttendanceCount = initialItems.filter(
    (item) => item.attendanceStatus === "Assigned"
  ).length;

  const q = search.trim().toLowerCase();
  const filtered = initialItems.filter((item) => {
    const val = (marksMap[item.participantId] ?? "").trim();
    const isEntered = item.attendanceStatus !== "Absent" && val !== "";

    if (filter === "Entered" && !isEntered) return false;
    if (
      filter === "Pending" &&
      (isEntered || item.attendanceStatus === "Absent")
    ) {
      return false;
    }
    if (filter === "Present" && item.attendanceStatus !== "Present") {
      return false;
    }
    if (filter === "Absent" && item.attendanceStatus !== "Absent") return false;

    if (!q) return true;
    return (
      item.studentCode.toLowerCase().includes(q) ||
      item.fullName.toLowerCase().includes(q)
    );
  });

  function handleMarkChange(participantId: string, value: string) {
    setFeedback(null);
    setDirty(true);
    setMarksMap((prev) => ({ ...prev, [participantId]: value }));
  }

  function hasValidationError(): string | null {
    for (const item of initialItems) {
      if (item.attendanceStatus === "Absent") continue;
      const raw = (marksMap[item.participantId] ?? "").trim();
      if (raw === "") continue;
      const num = Number(raw);
      if (!Number.isFinite(num) || num < 0 || num > totalMarks) {
        return `Invalid mark for ${item.studentCode} (${item.fullName}): enter 0 to ${totalMarks}.`;
      }
    }
    return null;
  }

  function handleSaveDraft() {
    if (isCancelled || initialItems.length === 0) return;

    const validationError = hasValidationError();
    if (validationError) {
      setFeedback({ type: "error", text: validationError });
      return;
    }

    setFeedback(null);
    startTransition(async () => {
      const payload = initialItems.map((item) => ({
        participantId: item.participantId,
        studentId: item.studentId,
        marksInput:
          item.attendanceStatus === "Absent"
            ? ""
            : (marksMap[item.participantId] ?? ""),
      }));

      const result = await saveMarksDraftAction(examId, payload);
      if (result.error) {
        setFeedback({ type: "error", text: result.error });
        return;
      }

      setDirty(false);
      setFeedback({
        type: "success",
        text: result.message ?? "Draft saved.",
      });
    });
  }

  const filterOptions: { key: FilterKey; label: string; count: number }[] = [
    { key: "All", label: "All", count: initialItems.length },
    { key: "Pending", label: "Pending", count: pendingCount },
    { key: "Entered", label: "Entered", count: enteredCount },
    {
      key: "Present",
      label: "Present",
      count: initialItems.filter((i) => i.attendanceStatus === "Present").length,
    },
    { key: "Absent", label: "Absent", count: absentCount },
  ];

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      {/* Compact stats */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-[#F2C6CB] bg-[#FDF2F3] p-3 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A90011]">
            Entered
          </p>
          <p className="mt-0.5 text-xl font-bold text-[#7A000C]">
            {enteredCount}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3 text-center dark:border-amber-900/60 dark:bg-amber-950/30">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">
            Pending
          </p>
          <p className="mt-0.5 text-xl font-bold text-amber-950 dark:text-amber-100">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-red-200 bg-red-50/70 p-3 text-center dark:border-red-900/60 dark:bg-red-950/30">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-red-800 dark:text-red-300">
            Absent
          </p>
          <p className="mt-0.5 text-xl font-bold text-red-950 dark:text-red-100">
            {absentCount}
          </p>
        </div>
      </div>

      {notMarkedAttendanceCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <span>
            {notMarkedAttendanceCount} student
            {notMarkedAttendanceCount === 1 ? " has" : "s have"} attendance{" "}
            <strong>Not Marked</strong> yet.
          </span>
          <Link
            href={`/admin/exams/${examId}/attendance`}
            className="inline-flex min-h-[36px] items-center rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
          >
            Mark Attendance →
          </Link>
        </div>
      ) : null}

      {isCancelled ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          This examination is Cancelled. Marks entry is disabled.
        </div>
      ) : null}

      {isPublishedLocked ? (
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] px-4 py-3 text-xs text-[#7A000C]">
          <span>
            {examStatus === "Results Published"
              ? "Results are published. Reopen results in Review Results before making corrections."
              : "Results were reopened after publishing. Edit marks with a required reason in Review Results."}
          </span>
          <Link
            href={`/admin/exams/${examId}/results`}
            className="inline-flex min-h-[36px] items-center rounded-lg bg-[#A90011] px-3 py-1.5 font-semibold text-white hover:bg-[#8A000E]"
          >
            Go to Review Results →
          </Link>
        </div>
      ) : null}

      {/* Compact search + filter chips */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search student name or GKM01..."
          className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#A90011] focus:outline-none sm:w-72 sm:text-sm"
        />

        <div className="flex gap-1.5 overflow-x-auto rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
          {filterOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setFilter(opt.key)}
              className={`min-h-[40px] shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === opt.key
                  ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-950 dark:text-zinc-50"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {opt.label} ({opt.count})
            </button>
          ))}
        </div>
      </div>

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "error"
              ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
              : "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* Mobile-first compact student marks cards (no desktop table!) */}
      {initialItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            No students assigned to this examination yet.
          </p>
          <Link
            href={`/admin/exams/${examId}`}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[#A90011] px-4 py-2 text-sm font-semibold text-white"
          >
            Assign Students →
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          No students match your filter.
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((item) => {
            const isAbsent = item.attendanceStatus === "Absent";
            const isPresent = item.attendanceStatus === "Present";
            const rawVal = marksMap[item.participantId] ?? "";
            const trimmedVal = rawVal.trim();
            const isEntered = !isAbsent && trimmedVal !== "";
            const parsedNum = Number(trimmedVal);
            const isInvalid =
              isEntered &&
              (!Number.isFinite(parsedNum) ||
                parsedNum < 0 ||
                parsedNum > totalMarks);

            const attendanceLabel = isPresent
              ? "Present"
              : isAbsent
                ? "Absent"
                : "Not Marked";
            const attendanceClass = isPresent
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
              : isAbsent
                ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
                : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";

            const markBadgeLabel = isAbsent
              ? "Absent"
              : isEntered
                ? "Entered"
                : "Pending";
            const markBadgeClass = isAbsent
              ? "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
              : isEntered
                ? "border border-[#F2C6CB] bg-[#FDF2F3] text-[#A90011]"
                : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";

            return (
              <div
                key={item.participantId}
                className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-bold text-[#A90011]">
                      {item.studentCode}
                    </span>
                    <p className="mt-0.5 truncate text-base font-semibold text-zinc-950 dark:text-zinc-50">
                      {item.fullName}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${attendanceClass}`}
                    >
                      {attendanceLabel}
                    </span>
                    {!isAbsent ? (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${markBadgeClass}`}
                      >
                        {markBadgeLabel}
                      </span>
                    ) : null}
                  </div>
                </div>

                {isAbsent ? (
                  <p className="mt-3 rounded-xl bg-zinc-100 px-3.5 py-2.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    Student marked Absent — marks entry disabled.
                  </p>
                ) : (
                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <label
                        htmlFor={`mark-${item.participantId}`}
                        className="sr-only"
                      >
                        Marks for {item.fullName}
                      </label>
                      <input
                        id={`mark-${item.participantId}`}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        max={totalMarks}
                        step="0.5"
                        disabled={isCancelled || isPublishedLocked || isPending}
                        value={rawVal}
                        onChange={(e) =>
                          handleMarkChange(item.participantId, e.target.value)
                        }
                        placeholder={`0 – ${totalMarks}`}
                        className={`min-h-[48px] w-full rounded-xl border bg-white px-4 py-2 text-base font-semibold text-zinc-950 placeholder:font-normal placeholder:text-zinc-400 focus:outline-none focus:ring-2 dark:bg-zinc-950 dark:text-zinc-50 ${
                          isInvalid
                            ? "border-red-500 focus:border-red-600 focus:ring-red-500/20"
                            : "border-zinc-300 focus:border-[#A90011] focus:ring-[#A90011]/20"
                        }`}
                      />
                      <span className="shrink-0 text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                        / {totalMarks}
                      </span>
                    </div>

                    {isInvalid ? (
                      <p className="text-xs font-medium text-red-600 dark:text-red-400">
                        Enter a mark between 0 and {totalMarks}.
                      </p>
                    ) : isEntered ? (
                      <p
                        className={`text-xs font-medium ${
                          parsedNum >= passMarks
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-amber-700 dark:text-amber-400"
                        }`}
                      >
                        {parsedNum >= passMarks
                          ? `Pass (≥ ${passMarks})`
                          : `Below pass mark (${passMarks})`}
                      </p>
                    ) : null}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Sticky Save Draft bar near the bottom of the screen */}
      {initialItems.length > 0 && !isCancelled && !isPublishedLocked ? (
        <div className="fixed inset-x-0 bottom-[56px] z-30 border-t border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur md:sticky md:bottom-4 md:rounded-2xl md:border md:shadow-lg dark:border-zinc-800 dark:bg-zinc-950/95">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <div className="text-xs text-zinc-600 dark:text-zinc-400">
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                {enteredCount} Entered · {pendingCount} Pending
              </p>
              <p>{dirty ? "Unsaved draft changes" : "Draft up to date"}</p>
            </div>

            <button
              type="button"
              disabled={isPending}
              onClick={handleSaveDraft}
              className="min-h-[48px] rounded-xl bg-[#A90011] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#8A000E] disabled:opacity-50"
            >
              {isPending ? "Saving Draft..." : "Save Draft"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
