"use client";

import { useActionState } from "react";
import {
  studentLoginAction,
  type StudentActionState,
} from "@/app/actions/student";

const initialState: StudentActionState = {};

export function StudentLoginForm({ defaultReg = "" }: { defaultReg?: string }) {
  const [state, formAction, isPending] = useActionState(
    studentLoginAction,
    initialState
  );

  const alertStyles =
    state.statusNotice === "pending"
      ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200"
      : "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300";

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label
          htmlFor="studentCode"
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Registration Number
        </label>
        <input
          id="studentCode"
          name="studentCode"
          type="text"
          required
          defaultValue={defaultReg}
          placeholder="e.g. GKM01"
          className="mt-1.5 min-h-[48px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 font-mono text-base uppercase text-zinc-900 placeholder:normal-case placeholder:text-zinc-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 sm:text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>

      <div>
        <label
          htmlFor="dateOfBirth"
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Date of Birth
        </label>
        <input
          id="dateOfBirth"
          name="dateOfBirth"
          type="date"
          required
          className="mt-1.5 min-h-[48px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-base text-zinc-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 sm:text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>

      {state.error ? (
        <div
          role="alert"
          className={`rounded-lg border px-3.5 py-2.5 text-sm ${alertStyles}`}
        >
          {state.error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="min-h-[48px] w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Checking Approval & Signing In..." : "Sign In"}
      </button>
    </form>
  );
}
