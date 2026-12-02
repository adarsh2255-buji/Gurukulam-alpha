import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PortalNav } from "@/components/portal-nav";
import { StudentLoginForm } from "@/components/student-login-form";
import { getAuthenticatedStudent } from "@/lib/auth/student-session";
import { normalizeRegCode } from "@/lib/utils/date";

async function StudentLoginCard({
  searchParams,
}: {
  searchParams: Promise<{ reg?: string }>;
}) {
  const existing = await getAuthenticatedStudent();
  if (existing) {
    redirect("/student/dashboard");
  }

  const params = await searchParams;
  const defaultReg = params.reg ? normalizeRegCode(params.reg) : "";

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
        Student Login
      </h1>
      <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
        Enter your approved Gurukulam registration number and date of birth.
      </p>

      <div className="mt-6">
        <StudentLoginForm defaultReg={defaultReg} />
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-5 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        <span>Not registered yet?</span>
        <Link
          href="/"
          className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
        >
          Register here →
        </Link>
      </div>
    </div>
  );
}

export default function StudentLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reg?: string }>;
}) {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <PortalNav active="student-login" />
      <main className="px-6 py-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
              Loading login form...
            </div>
          }
        >
          <StudentLoginCard searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
