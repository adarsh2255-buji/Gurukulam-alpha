import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin-header";
import { PortalNav } from "@/components/portal-nav";
import { getCurrentAdmin } from "@/lib/auth/admin";
import {
  formatTimeDisplay,
  getExamStatusBadgeClass,
} from "@/lib/exams/constants";
import { createClient } from "@/lib/supabase/server";
import { formatDob } from "@/lib/utils/date";

async function AdminHomeContent() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const supabase = await createClient();
  const [{ data: students, error: sErr }, { data: exams, error: eErr }] =
    await Promise.all([
      supabase
        .from("students")
        .select("id, approval_status")
        .order("created_at", { ascending: false }),
      supabase
        .from("exams")
        .select(
          "id, title, subject, exam_date, start_time, total_marks, status, exam_participants(count)"
        )
        .order("exam_date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  if (sErr) {
    throw new Error(`Failed to load students: ${sErr.message}`);
  }
  if (eErr) {
    throw new Error(`Failed to load examinations: ${eErr.message}`);
  }

  const allStudents = students ?? [];
  const pendingCount = allStudents.filter(
    (s) => s.approval_status === "pending"
  ).length;
  const approvedCount = allStudents.filter(
    (s) => s.approval_status === "approved"
  ).length;
  const recentExams = exams ?? [];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <AdminHeader adminEmail={admin.email} title="Admin Home" />

      {/* Mobile-first 2x2 summary cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link
          href="/admin/students?filter=pending"
          className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 transition-colors hover:border-amber-300 dark:border-amber-900/60 dark:bg-amber-950/30"
        >
          <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
            Pending Approval
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-950 dark:text-amber-100">
            {pendingCount}
          </p>
        </Link>

        <Link
          href="/admin/students?filter=approved"
          className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 transition-colors hover:border-emerald-300 dark:border-emerald-900/60 dark:bg-emerald-950/30"
        >
          <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
            Approved Students
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-950 dark:text-emerald-100">
            {approvedCount}
          </p>
        </Link>

        <Link
          href="/admin/exams"
          className="rounded-2xl border border-zinc-200 bg-white p-4 transition-colors hover:border-[#F2C6CB]"
        >
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Recent Exams
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            {recentExams.length}
          </p>
        </Link>

        <Link
          href="/admin/exams/new"
          className="flex flex-col justify-between rounded-2xl bg-[#A90011] p-4 text-white transition-colors hover:bg-[#8A000E]"
        >
          <span className="text-xs font-medium text-white/80">
            Quick Action
          </span>
          <span className="mt-1 text-base font-bold">+ Create Exam</span>
        </Link>
      </div>

      {pendingCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/60 dark:bg-amber-950/40">
          <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
            {pendingCount} student{pendingCount === 1 ? "" : "s"} waiting for
            registration approval.
          </p>
          <Link
            href="/admin/students?filter=pending"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
          >
            Review Pending →
          </Link>
        </div>
      ) : null}

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F2C6CB] bg-white p-5 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-zinc-950">
            Class & Student Analytics
          </h2>
          <p className="text-xs text-zinc-600">
            Review class averages, subject performance, trends, and students
            needing attention.
          </p>
        </div>
        <Link
          href="/admin/analytics"
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#A90011] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#8A000E] sm:w-auto"
        >
          Open Analytics →
        </Link>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Examinations — Quick Attendance & Marks
          </h2>
          <Link
            href="/admin/exams"
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#A90011] hover:text-[#8A000E]"
          >
            View All →
          </Link>
        </div>

        {recentExams.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              No examinations yet.
            </p>
            <Link
              href="/admin/exams/new"
              className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[#A90011] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8A000E]"
            >
              + Create First Exam
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentExams.map((exam) => {
              const countEntry = Array.isArray(exam.exam_participants)
                ? exam.exam_participants[0]
                : undefined;
              const assignedCount =
                typeof countEntry?.count === "number" ? countEntry.count : 0;

              return (
                <div
                  key={exam.id}
                  className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-zinc-950 dark:text-zinc-50">
                        {exam.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {exam.subject} · {formatDob(exam.exam_date)} at{" "}
                        {formatTimeDisplay(exam.start_time)} · {assignedCount}{" "}
                        assigned
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${getExamStatusBadgeClass(
                        exam.status
                      )}`}
                    >
                      {exam.status}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <Link
                      href={`/admin/exams/${exam.id}/attendance`}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                    >
                      Attendance
                    </Link>
                    <Link
                      href={`/admin/exams/${exam.id}/marks`}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] px-3 py-2 text-xs font-semibold text-[#A90011] transition-colors hover:bg-[#F9DDE0]"
                    >
                      Enter Marks
                    </Link>
                    <Link
                      href={`/admin/exams/${exam.id}/results`}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#A90011] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8A000E]"
                    >
                      Review Results
                    </Link>
                    <Link
                      href={`/admin/exams/${exam.id}`}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-zinc-300 px-3 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50 dark:bg-zinc-950">
      <PortalNav mode="admin" active="home" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
              Loading admin home...
            </div>
          }
        >
          <AdminHomeContent />
        </Suspense>
      </main>
    </div>
  );
}
