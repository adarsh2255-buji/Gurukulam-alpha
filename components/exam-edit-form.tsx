"use client";

import { useActionState } from "react";
import { updateExamAction, type ExamActionState } from "@/app/actions/exams";
import {
  ExamFormFields,
  type ExamFormInitialValues,
} from "@/components/exam-form-fields";

const initialState: ExamActionState = {};

export function ExamEditForm({
  examId,
  defaults,
}: {
  examId: string;
  defaults: ExamFormInitialValues;
}) {
  const boundAction = updateExamAction.bind(null, examId);
  const [state, formAction, isPending] = useActionState(
    boundAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-5">
      <ExamFormFields defaults={defaults} />

      {state.error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
        >
          {state.error}
        </div>
      ) : null}

      {state.success ? (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          {state.success}
        </div>
      ) : null}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="min-h-[48px] w-full rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isPending ? "Saving Changes..." : "Save Examination Details"}
        </button>
      </div>
    </form>
  );
}
