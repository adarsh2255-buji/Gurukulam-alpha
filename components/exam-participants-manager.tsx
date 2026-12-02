"use client";

import { useActionState, useState, useTransition } from "react";
import {
  addExamParticipantsAction,
  removeExamParticipantAction,
  type ExamActionState,
} from "@/app/actions/exams";
import {
  StudentAssignmentPicker,
  type AssignableStudent,
} from "@/components/student-assignment-picker";
import { formatDob } from "@/lib/utils/date";

export type ExamParticipantRow = {
  id: string;
  student_id: string;
  participation_status: string;
  assigned_at: string;
  student_code: string;
  full_name: string;
  date_of_birth: string;
};

const initialState: ExamActionState = {};

export function ExamParticipantsManager({
  examId,
  examStatus,
  participants,
  unassignedStudents,
}: {
  examId: string;
  examStatus: string;
  participants: ExamParticipantRow[];
  unassignedStudents: AssignableStudent[];
}) {
  const canModifyParticipants = examStatus === "Scheduled";
  const [search, setSearch] = useState("");
  const [removeError, setRemoveError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [isRemoving, startRemoveTransition] = useTransition();

  const boundAddAction = addExamParticipantsAction.bind(null, examId);
  const [addState, addFormAction, isAdding] = useActionState(
    boundAddAction,
    initialState
  );

  const q = search.trim().toLowerCase();
  const filteredParticipants = participants.filter((p) => {
    if (!q) return true;
    return (
      p.student_code.toLowerCase().includes(q) ||
      p.full_name.toLowerCase().includes(q)
    );
  });

  function handleRemove(participantId: string) {
    setRemoveError(null);
    setRemovingId(participantId);
    startRemoveTransition(async () => {
      const result = await removeExamParticipantAction(examId, participantId);
      if (result.error) {
        setRemoveError(result.error);
      }
      setRemovingId(null);
    });
  }

  function getStatusLabel(status: string) {
    if (status === "Assigned") return "Not Marked";
    return status;
  }

  function getStatusClass(status: string) {
    if (status === "Present") {
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300";
    }
    if (status === "Absent") {
      return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300";
    }
    return "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
              Assigned Students ({participants.length})
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Participation records generated for this examination.
            </p>
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter assigned students..."
            className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none sm:w-64 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        {!canModifyParticipants ? (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            Adding or removing assigned students is locked because this
            examination is in <strong>{examStatus}</strong> status (only
            allowed while <strong>Scheduled</strong>).
          </div>
        ) : null}

        {removeError ? (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
          >
            {removeError}
          </div>
        ) : null}

        {/* Mobile-first compact cards */}
        <div className="mt-4 space-y-3 md:hidden">
          {filteredParticipants.length === 0 ? (
            <div className="rounded-xl border border-zinc-200 p-6 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              {participants.length === 0
                ? "No students assigned to this examination yet."
                : "No assigned students match your search."}
            </div>
          ) : (
            filteredParticipants.map((p) => {
              const busy = isRemoving && removingId === p.id;
              return (
                <div
                  key={p.id}
                  className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">
                        {p.student_code}
                      </span>
                      <p className="mt-0.5 truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                        {p.full_name}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        DOB: {formatDob(p.date_of_birth)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClass(
                        p.participation_status
                      )}`}
                    >
                      {getStatusLabel(p.participation_status)}
                    </span>
                  </div>

                  {canModifyParticipants ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRemove(p.id)}
                      className="mt-3 min-h-[44px] w-full rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/60"
                    >
                      {busy ? "Removing..." : "Remove Student"}
                    </button>
                  ) : null}
                </div>
              );
            })
          )}
        </div>

        {/* Tablet/Desktop table */}
        <div className="mt-5 hidden overflow-x-auto rounded-xl border border-zinc-200 md:block dark:border-zinc-800">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                <th className="px-4 py-3">Reg. No</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Date of Birth</th>
                <th className="px-4 py-3">Attendance</th>
                {canModifyParticipants ? (
                  <th className="px-4 py-3 text-right">Action</th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {filteredParticipants.length === 0 ? (
                <tr>
                  <td
                    colSpan={canModifyParticipants ? 5 : 4}
                    className="px-4 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400"
                  >
                    {participants.length === 0
                      ? "No students assigned to this examination yet."
                      : "No assigned students match your search."}
                  </td>
                </tr>
              ) : (
                filteredParticipants.map((p) => {
                  const busy = isRemoving && removingId === p.id;
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40"
                    >
                      <td className="px-4 py-3 font-mono font-semibold text-indigo-700 dark:text-indigo-300">
                        {p.student_code}
                      </td>
                      <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                        {p.full_name}
                      </td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                        {formatDob(p.date_of_birth)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusClass(
                            p.participation_status
                          )}`}
                        >
                          {getStatusLabel(p.participation_status)}
                        </span>
                      </td>
                      {canModifyParticipants ? (
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleRemove(p.id)}
                            className="min-h-[38px] rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/60"
                          >
                            {busy ? "Removing..." : "Remove"}
                          </button>
                        </td>
                      ) : null}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {canModifyParticipants ? (
        <form
          action={addFormAction}
          className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <StudentAssignmentPicker
            students={unassignedStudents}
            title="Add More Approved Students"
            description="Only approved and active students not yet assigned to this examination are shown."
            emptyMessage="All approved and active students are already assigned to this examination."
            selectAllLabel="Select All Available"
          />

          {addState.error ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            >
              {addState.error}
            </div>
          ) : null}

          {addState.success ? (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
              {addState.success}
            </div>
          ) : null}

          {unassignedStudents.length > 0 ? (
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isAdding}
                className="min-h-[48px] w-full rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isAdding ? "Assigning Students..." : "Assign Selected Students"}
              </button>
            </div>
          ) : null}
        </form>
      ) : null}
    </div>
  );
}
