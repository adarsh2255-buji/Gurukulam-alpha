"use client";

import { useState } from "react";
import { formatDob } from "@/lib/utils/date";

export type AssignableStudent = {
  id: string;
  student_code: string;
  full_name: string;
  date_of_birth: string;
};

type StudentAssignmentPickerProps = {
  students: AssignableStudent[];
  title?: string;
  description?: string;
  emptyMessage?: string;
  selectAllLabel?: string;
};

export function StudentAssignmentPicker({
  students,
  title = "Assign Approved & Active Students",
  description = "Only approved and active students are listed. Pending and rejected registrations are excluded.",
  emptyMessage = "No approved and active students available to assign.",
  selectAllLabel = "Select All Approved Students",
}: StudentAssignmentPickerProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const selectedSet = new Set(selectedIds);
  const query = searchQuery.trim().toLowerCase();

  const filteredStudents = students.filter((student) => {
    if (!query) return true;
    return (
      student.student_code.toLowerCase().includes(query) ||
      student.full_name.toLowerCase().includes(query)
    );
  });

  function toggleStudent(studentId: string) {
    setSelectedIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  }

  function selectAllEligible() {
    setSelectedIds(students.map((s) => s.id));
  }

  function clearSelection() {
    setSelectedIds([]);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            {title}
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {description}
          </p>
        </div>

        <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
          Selected: {selectedIds.length} / {students.length}
        </span>
      </div>

      {/* Controlled hidden inputs so searched-out selections remain submitted */}
      {selectedIds.map((id) => (
        <input key={id} type="hidden" name="studentIds" value={id} />
      ))}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search name or reg no (e.g. GKM01)..."
          className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none sm:w-80 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={students.length === 0}
            onClick={selectAllEligible}
            className="min-h-[44px] flex-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 disabled:opacity-50 sm:flex-none dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300"
          >
            {selectAllLabel}
          </button>
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={clearSelection}
            className="min-h-[44px] rounded-xl border border-zinc-300 px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Clear
          </button>
        </div>
      </div>

      {students.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          {emptyMessage}
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 p-6 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          No approved students match &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="max-h-72 divide-y divide-zinc-100 overflow-y-auto rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
          {filteredStudents.map((student) => {
            const checked = selectedSet.has(student.id);
            return (
              <label
                key={student.id}
                className={`flex min-h-[52px] cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm transition-colors ${
                  checked
                    ? "bg-indigo-50/60 dark:bg-indigo-950/30"
                    : "hover:bg-zinc-50 dark:hover:bg-zinc-900"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleStudent(student.id)}
                    className="h-5 w-5 shrink-0 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <span className="shrink-0 font-mono text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                    {student.student_code}
                  </span>
                  <span className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                    {student.full_name}
                  </span>
                </div>
                <span className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
                  {formatDob(student.date_of_birth)}
                </span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
