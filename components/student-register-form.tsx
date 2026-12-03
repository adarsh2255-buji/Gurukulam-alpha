"use client";

import { useActionState } from "react";
import {
  registerStudentAction,
  type StudentActionState,
} from "@/app/actions/student";

const initialState: StudentActionState = {};

export function StudentRegisterForm() {
  const [state, formAction, isPending] = useActionState(
    registerStudentAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label
          htmlFor="fullName"
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Student Full Name
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          required
          autoComplete="name"
          placeholder="e.g. ADARSH"
          className="mt-1.5 min-h-[48px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#A90011] focus:outline-none focus:ring-2 focus:ring-[#A90011]/20 sm:text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="dateOfBirth"
          className="block text-sm font-medium text-zinc-800"
        >
          Date of Birth
        </label>
        <input
          id="dateOfBirth"
          name="dateOfBirth"
          type="date"
          required
          className="mt-1.5 min-h-[48px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-base text-zinc-900 focus:border-[#A90011] focus:outline-none focus:ring-2 focus:ring-[#A90011]/20 sm:text-sm"
        />
        <p className="mt-1 text-xs text-zinc-500">
          Example: 05/06/2010 (used later to log in after admin approval).
        </p>
      </div>

      {state.error ? (
        <div
          role="alert"
          className="rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] px-3.5 py-2.5 text-sm text-[#A90011]"
        >
          {state.error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="min-h-[48px] w-full rounded-xl bg-[#A90011] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8A000E] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Generating Registration Number..." : "Enter & Register"}
      </button>
    </form>
  );
}
