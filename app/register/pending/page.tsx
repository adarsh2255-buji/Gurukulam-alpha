import Link from "next/link";
import { Suspense } from "react";
import { CopyRegButton } from "@/components/copy-reg-button";
import { PortalNav } from "@/components/portal-nav";
import { getPendingRegistrationStudent } from "@/lib/auth/student-session";
import { formatDob, normalizeRegCode } from "@/lib/utils/date";

type PendingPageProps = {
  searchParams: Promise<{ reg?: string }>;
};

async function PendingApprovalCard({
  searchParams,
}: {
  searchParams: Promise<{ reg?: string }>;
}) {
  const params = await searchParams;
  const regParam = params.reg ? normalizeRegCode(params.reg) : "";
  const student = await getPendingRegistrationStudent(regParam || undefined);
  const displayCode = student?.student_code ?? (regParam || "GKM--");

  const status = student?.approval_status ?? "pending";
  const statusBadge =
    status === "approved"
      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
      : status === "rejected"
        ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
        : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";

  const statusLabel =
    status === "approved"
      ? "Approved — Ready to Log In"
      : status === "rejected"
        ? "Rejected"
        : "Waiting for Admin Approval";

  return (
    <div className="mx-auto w-full max-w-xl rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Registration Submitted
        </span>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusBadge}`}
        >
          {statusLabel}
        </span>
      </div>

      <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50/70 p-6 text-center dark:border-indigo-900 dark:bg-indigo-950/40">
        <p className="text-xs font-medium uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
          Your Registration Number
        </p>
        <p className="mt-2 font-mono text-4xl font-bold tracking-widest text-indigo-950 dark:text-indigo-100">
          {displayCode}
        </p>
        <div className="mt-4 flex justify-center">
          <CopyRegButton regCode={displayCode} />
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
        <p className="font-semibold">
          Save this registration number or take a screenshot for future use.
        </p>
        <p className="mt-1 text-xs leading-relaxed text-amber-800 dark:text-amber-300">
          You will need this registration number and your date of birth to sign
          in once an administrator approves your registration.
        </p>
      </div>

      {student ? (
        <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-zinc-100 bg-zinc-50 p-4 text-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div>
            <dt className="text-xs text-zinc-500 dark:text-zinc-400">
              Student Name
            </dt>
            <dd className="mt-0.5 font-semibold text-zinc-900 dark:text-zinc-100">
              {student.full_name}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-zinc-500 dark:text-zinc-400">
              Date of Birth
            </dt>
            <dd className="mt-0.5 font-semibold text-zinc-900 dark:text-zinc-100">
              {formatDob(student.date_of_birth)}
            </dd>
          </div>
        </dl>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 border-t border-zinc-100 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <Link
          href={`/register/pending?reg=${encodeURIComponent(displayCode)}`}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          Refresh Status
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            New Registration
          </Link>
          <Link
            href={`/student/login?reg=${encodeURIComponent(displayCode)}`}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            Student Login →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PendingApprovalPage({ searchParams }: PendingPageProps) {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <PortalNav active="register" />
      <main className="px-6 py-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-xl rounded-2xl border border-zinc-200 bg-white p-8 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
              Loading registration details...
            </div>
          }
        >
          <PendingApprovalCard searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
