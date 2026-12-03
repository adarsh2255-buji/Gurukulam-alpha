"use client";

import Link from "next/link";
import { useState } from "react";
import {
  EXAM_STATUSES,
  formatTimeDisplay,
  getExamStatusBadgeClass,
} from "@/lib/exams/constants";
import { formatDob } from "@/lib/utils/date";

export type AdminExamListItem = {
  id: string;
  title: string;
  subject: string;
  exam_date: string;
  start_time: string;
  duration_minutes: number;
  total_marks: number;
  pass_marks: number;
  chapter: string | null;
  status: string;
  assigned_count: number;
};

export function AdminExamList({ exams }: { exams: AdminExamListItem[] }) {
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [search, setSearch] = useState("");

  const q = search.trim().toLowerCase();
  const filtered = exams.filter((exam) => {
    if (statusFilter !== "All" && exam.status !== statusFilter) {
      return false;
    }
    if (!q) return true;
    return (
      exam.title.toLowerCase().includes(q) ||
      exam.subject.toLowerCase().includes(q) ||
      (exam.chapter ?? "").toLowerCase().includes(q)
    );
  });

  const filters = ["All", ...EXAM_STATUSES];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5 overflow-x-auto rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setStatusFilter(item)}
              className={`min-h-[40px] shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === item
                  ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-950 dark:text-zinc-50"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search exam, subject, chapter..."
          className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#A90011] focus:outline-none sm:w-72 sm:text-sm"
        />
      </div>

      {exams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            No examinations created yet
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Create your first examination and assign approved students.
          </p>
          <Link
            href="/admin/exams/new"
            className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[#A90011] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8A000E]"
          >
            + Create Examination
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          No examinations match your filter.
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((exam) => (
            <div
              key={exam.id}
              className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition-colors hover:border-[#F2C6CB] sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-zinc-950 sm:text-lg dark:text-zinc-50">
                      {exam.title}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${getExamStatusBadgeClass(
                        exam.status
                      )}`}
                    >
                      {exam.status}
                    </span>
                  </div>

                  <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    {exam.subject}
                    {exam.chapter ? ` · ${exam.chapter}` : ""}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>
                      {formatDob(exam.exam_date)} ·{" "}
                      {formatTimeDisplay(exam.start_time)}
                    </span>
                    <span>{exam.duration_minutes} mins</span>
                    <span>
                      Pass {exam.pass_marks} / Max {exam.total_marks}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 rounded-xl bg-zinc-100 px-3 py-2 text-center dark:bg-zinc-800">
                  <p className="text-base font-bold text-zinc-950 dark:text-zinc-50">
                    {exam.assigned_count}
                  </p>
                  <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    Students
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end">
                <Link
                  href={`/admin/exams/${exam.id}/attendance`}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 sm:px-4"
                >
                  Attendance
                </Link>
                <Link
                  href={`/admin/exams/${exam.id}/marks`}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] px-3 py-2 text-xs font-semibold text-[#A90011] transition-colors hover:bg-[#F9DDE0] sm:px-4"
                >
                  Marks Entry
                </Link>
                <Link
                  href={`/admin/exams/${exam.id}/results`}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#A90011] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8A000E] sm:px-4"
                >
                  Review Results
                </Link>
                <Link
                  href={`/admin/exams/${exam.id}`}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-zinc-300 px-3 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 sm:px-4"
                >
                  Open / Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
