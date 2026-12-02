"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  markAllPresentAction,
  saveAttendanceAction,
  type AttendanceStatus,
} from "@/app/actions/attendance-marks";

export type AttendanceStudentItem = {
  participantId: string;
  studentId: string;
  studentCode: string;
  fullName: string;
  status: AttendanceStatus;
};

type FilterKey = "All" | "Not Marked" | "Present" | "Absent";

export function ExamAttendanceClient({
  examId,
  examStatus,
  initialItems,
}: {
  examId: string;
  examStatus: string;
  initialItems: AttendanceStudentItem[];
}) {
  const [items, setItems] = useState<AttendanceStudentItem[]>(initialItems);
  const [filter, setFilter] = useState<FilterKey>("All");
  const [search, setSearch] = useState("");
  const [dirty, setDirty] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const isCancelled = examStatus === "Cancelled";

  const presentCount = items.filter((i) => i.status === "Present").length;
  const absentCount = items.filter((i) => i.status === "Absent").length;
  const notMarkedCount = items.filter((i) => i.status === "Assigned").length;

  const q = search.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (filter === "Not Marked" && item.status !== "Assigned") return false;
    if (filter === "Present" && item.status !== "Present") return false;
    if (filter === "Absent" && item.status !== "Absent") return false;
    if (!q) return true;
    return (
      item.studentCode.toLowerCase().includes(q) ||
      item.fullName.toLowerCase().includes(q)
    );
  });

  function setStudentAttendance(
    participantId: string,
    target: "Present" | "Absent"
  ) {
    if (isCancelled) return;
    setFeedback(null);
    setDirty(true);
    setItems((prev) =>
      prev.map((item) => {
        if (item.participantId !== participantId) return item;
        // Tapping an already selected status toggles back to Not Marked
        const nextStatus: AttendanceStatus =
          item.status === target ? "Assigned" : target;
        return { ...item, status: nextStatus };
      })
    );
  }

  function handleMarkAllPresent() {
    if (isCancelled || items.length === 0) return;
    setFeedback(null);
    startTransition(async () => {
      const result = await markAllPresentAction(examId);
      if (result.error) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setItems((prev) => prev.map((item) => ({ ...item, status: "Present" })));
      setDirty(false);
      setFeedback({
        type: "success",
        text: result.message ?? "All students marked Present.",
      });
    });
  }

  function handleSaveAttendance() {
    if (isCancelled || items.length === 0) return;
    setFeedback(null);
    startTransition(async () => {
      const payload = items.map((item) => ({
        participantId: item.participantId,
        status: item.status,
      }));
      const result = await saveAttendanceAction(examId, payload);
      if (result.error) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setDirty(false);
      setFeedback({
        type: "success",
        text: result.message ?? "Attendance saved.",
      });
    });
  }

  const filterOptions: { key: FilterKey; label: string; count: number }[] = [
    { key: "All", label: "All", count: items.length },
    { key: "Not Marked", label: "Not Marked", count: notMarkedCount },
    { key: "Present", label: "Present", count: presentCount },
    { key: "Absent", label: "Absent", count: absentCount },
  ];

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      {/* Live status summary strip */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
            Present
          </p>
          <p className="mt-0.5 text-xl font-bold text-emerald-950 dark:text-emerald-100">
            {presentCount}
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
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3 text-center dark:border-amber-900/60 dark:bg-amber-950/30">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">
            Not Marked
          </p>
          <p className="mt-0.5 text-xl font-bold text-amber-950 dark:text-amber-100">
            {notMarkedCount}
          </p>
        </div>
      </div>

      {/* Prominent Mark All Present action + Marks Entry shortcut */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          disabled={isCancelled || isPending || items.length === 0}
          onClick={handleMarkAllPresent}
          className="min-h-[48px] w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {isPending ? "Updating..." : "Mark All Present"}
        </button>

        <Link
          href={`/admin/exams/${examId}/marks`}
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300"
        >
          Go to Marks Entry →
        </Link>
      </div>

      {isCancelled ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          This examination is Cancelled. Attendance is read-only.
        </div>
      ) : null}

      {/* Compact search + filter pills */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search student name or GKM01..."
          className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none sm:w-72 sm:text-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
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

      {/* Mobile-first compact student cards (2 cols on desktop, 1 col on mobile/tablet) */}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            No students assigned to this examination yet.
          </p>
          <Link
            href={`/admin/exams/${examId}`}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Assign Students →
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          No assigned students match your filter.
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((item) => {
            const isPresent = item.status === "Present";
            const isAbsent = item.status === "Absent";
            const statusLabel = isPresent
              ? "Present"
              : isAbsent
                ? "Absent"
                : "Not Marked";
            const statusClass = isPresent
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
              : isAbsent
                ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
                : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";

            return (
              <div
                key={item.participantId}
                className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">
                      {item.studentCode}
                    </span>
                    <p className="mt-0.5 truncate text-base font-semibold text-zinc-950 dark:text-zinc-50">
                      {item.fullName}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}
                  >
                    {statusLabel}
                  </span>
                </div>

                <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={isCancelled || isPending}
                    onClick={() =>
                      setStudentAttendance(item.participantId, "Present")
                    }
                    className={`min-h-[48px] rounded-xl border px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-50 ${
                      isPresent
                        ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                        : "border-zinc-300 bg-white text-zinc-700 hover:bg-emerald-50 hover:text-emerald-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                    }`}
                  >
                    Present
                  </button>
                  <button
                    type="button"
                    disabled={isCancelled || isPending}
                    onClick={() =>
                      setStudentAttendance(item.participantId, "Absent")
                    }
                    className={`min-h-[48px] rounded-xl border px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-50 ${
                      isAbsent
                        ? "border-red-600 bg-red-600 text-white shadow-sm"
                        : "border-zinc-300 bg-white text-zinc-700 hover:bg-red-50 hover:text-red-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                    }`}
                  >
                    Absent
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sticky thumb-friendly Save bar near the bottom of screen */}
      {items.length > 0 && !isCancelled ? (
        <div className="fixed inset-x-0 bottom-[56px] z-30 border-t border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur md:sticky md:bottom-4 md:rounded-2xl md:border md:shadow-lg dark:border-zinc-800 dark:bg-zinc-950/95">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <div className="text-xs text-zinc-600 dark:text-zinc-400">
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                {presentCount} Present · {absentCount} Absent
              </p>
              <p>{dirty ? "Unsaved changes" : "All changes saved"}</p>
            </div>

            <button
              type="button"
              disabled={isPending}
              onClick={handleSaveAttendance}
              className="min-h-[48px] rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-50"
            >
              {isPending ? "Saving..." : "Save Attendance"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
