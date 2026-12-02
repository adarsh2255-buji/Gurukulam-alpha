"use client";

import { useState, useTransition } from "react";
import { updateStudentApprovalAction } from "@/app/actions/admin";
import { formatDob } from "@/lib/utils/date";

export type AdminStudentRow = {
  id: string;
  student_code: string;
  full_name: string;
  date_of_birth: string;
  approval_status: string;
  approved_at: string | null;
  created_at: string;
};

type FilterTab = "all" | "pending" | "approved" | "rejected";

export function AdminStudentTable({
  students,
  initialFilter = "all",
}: {
  students: AdminStudentRow[];
  initialFilter?: FilterTab;
}) {
  const [filter, setFilter] = useState<FilterTab>(initialFilter);
  const [query, setQuery] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = students.filter((student) => {
    if (filter !== "all" && student.approval_status !== filter) {
      return false;
    }
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      student.student_code.toLowerCase().includes(q) ||
      student.full_name.toLowerCase().includes(q)
    );
  });

  function handleStatusChange(
    studentId: string,
    nextStatus: "approved" | "rejected" | "pending"
  ) {
    setErrorMsg(null);
    setPendingId(studentId);
    startTransition(async () => {
      try {
        await updateStudentApprovalAction(studentId, nextStatus);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to update status."
        );
      } finally {
        setPendingId(null);
      }
    });
  }

  const tabs: { key: FilterTab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "approved", label: "Approved" },
    { key: "rejected", label: "Rejected" },
  ];

  function getBadgeClass(status: string) {
    if (status === "approved") {
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300";
    }
    if (status === "rejected") {
      return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300";
    }
    return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-zinc-100 p-1 sm:flex sm:w-auto dark:bg-zinc-800">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`min-h-[44px] rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors sm:min-h-[38px] sm:px-3.5 ${
                filter === tab.key
                  ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-950 dark:text-zinc-50"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search GKM01 or student name..."
          className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none sm:w-64 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        />
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
        >
          {errorMsg}
        </div>
      ) : null}

      {/* Mobile-first compact cards (no horizontal scroll) */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            No students match the selected filter.
          </div>
        ) : (
          filtered.map((student) => {
            const rowBusy = isPending && pendingId === student.id;
            return (
              <div
                key={student.id}
                className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">
                      {student.student_code}
                    </span>
                    <p className="mt-0.5 truncate text-base font-semibold text-zinc-950 dark:text-zinc-50">
                      {student.full_name}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      DOB: {formatDob(student.date_of_birth)}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getBadgeClass(
                      student.approval_status
                    )}`}
                  >
                    {student.approval_status}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {student.approval_status !== "approved" ? (
                    <button
                      type="button"
                      disabled={rowBusy}
                      onClick={() => handleStatusChange(student.id, "approved")}
                      className="min-h-[44px] flex-1 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {rowBusy ? "Saving..." : "Approve"}
                    </button>
                  ) : null}

                  {student.approval_status !== "rejected" ? (
                    <button
                      type="button"
                      disabled={rowBusy}
                      onClick={() => handleStatusChange(student.id, "rejected")}
                      className="min-h-[44px] flex-1 rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/60"
                    >
                      Reject
                    </button>
                  ) : null}

                  {student.approval_status !== "pending" ? (
                    <button
                      type="button"
                      disabled={rowBusy}
                      onClick={() => handleStatusChange(student.id, "pending")}
                      className="min-h-[44px] flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      Reset
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Tablet/Desktop table */}
      <div className="hidden overflow-x-auto rounded-xl border border-zinc-200 bg-white md:block dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
              <th className="px-4 py-3">Reg. No</th>
              <th className="px-4 py-3">Student Name</th>
              <th className="px-4 py-3">Date of Birth</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400"
                >
                  No students match the selected filter.
                </td>
              </tr>
            ) : (
              filtered.map((student) => {
                const rowBusy = isPending && pendingId === student.id;
                return (
                  <tr
                    key={student.id}
                    className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40"
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-indigo-700 dark:text-indigo-300">
                      {student.student_code}
                    </td>
                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                      {student.full_name}
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {formatDob(student.date_of_birth)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getBadgeClass(
                          student.approval_status
                        )}`}
                      >
                        {student.approval_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {student.approval_status !== "approved" ? (
                          <button
                            type="button"
                            disabled={rowBusy}
                            onClick={() =>
                              handleStatusChange(student.id, "approved")
                            }
                            className="min-h-[38px] rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                          >
                            {rowBusy ? "Saving..." : "Approve"}
                          </button>
                        ) : null}

                        {student.approval_status !== "rejected" ? (
                          <button
                            type="button"
                            disabled={rowBusy}
                            onClick={() =>
                              handleStatusChange(student.id, "rejected")
                            }
                            className="min-h-[38px] rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/60"
                          >
                            Reject
                          </button>
                        ) : null}

                        {student.approval_status !== "pending" ? (
                          <button
                            type="button"
                            disabled={rowBusy}
                            onClick={() =>
                              handleStatusChange(student.id, "pending")
                            }
                            className="min-h-[38px] rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          >
                            Reset
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
