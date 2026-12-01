import { Suspense } from "react";
import { checkSupabaseConnection } from "@/lib/supabase/health";

async function SupabaseStatusCard() {
  const status = await checkSupabaseConnection();

  const badgeClass = status.schemaReady
    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
    : status.connected
      ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
      : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";

  const badgeLabel = status.schemaReady
    ? "Connected & Ready"
    : status.connected
      ? "Connected (Schema Pending)"
      : status.configured
        ? "Connection Error"
        : "Credentials Needed";

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Supabase Database Status
        </h2>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${badgeClass}`}
        >
          {badgeLabel}
        </span>
      </div>
      <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
        {status.message}
      </p>
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-zinc-500 dark:text-zinc-400">
        <span>
          Health endpoint:{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-900">
            /api/health/supabase
          </code>
        </span>
        <span>
          SQL schema:{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-900">
            supabase/schema.sql
          </code>
        </span>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center gap-8 px-6 py-16">
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Gurukulam — Exam Mark Tracking System
        </h1>
        <p className="text-base text-zinc-600 dark:text-zinc-400">
          Next.js is configured with Supabase SSR helpers, Next.js 16 session
          proxy, and an initial Postgres schema for students, subjects, exams,
          and marks.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
            Checking Supabase connection...
          </div>
        }
      >
        <SupabaseStatusCard />
      </Suspense>
    </main>
  );
}
