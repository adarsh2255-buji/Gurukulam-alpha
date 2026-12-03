"use client";

import Link from "next/link";

export default function StudentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-md rounded-2xl border border-[#F2C6CB] bg-white p-6 text-center shadow-sm">
        <h2 className="text-lg font-bold text-[#A90011]">
          Unable to load student portal
        </h2>
        <p className="mt-2 text-sm text-zinc-600">
          {error.message || "An unexpected error occurred."}
        </p>
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="min-h-[44px] rounded-xl bg-[#A90011] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8A000E]"
          >
            Try Again
          </button>
          <Link
            href="/student/dashboard"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
