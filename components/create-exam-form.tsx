"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createExamAction, type ExamActionState } from "@/app/actions/exams";
import { ExamFormFields } from "@/components/exam-form-fields";
import {
  StudentAssignmentPicker,
  type AssignableStudent,
} from "@/components/student-assignment-picker";

const initialState: ExamActionState = {};

export function CreateExamForm({
  students,
}: {
  students: AssignableStudent[];
}) {
  const [state, formAction, isPending] = useActionState(
    createExamAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-8">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
          Examination Details
        </h2>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Provide schedule, marks, syllabus chapter/topics, and instructions.
        </p>

        <div className="mt-5">
          <ExamFormFields />
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <StudentAssignmentPicker students={students} />
      </div>

      {state.error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
        >
          {state.error}
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href="/admin/exams"
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="min-h-[48px] rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending
            ? "Creating Exam & Participation Records..."
            : "Create Examination"}
        </button>
      </div>
    </form>
  );
}
