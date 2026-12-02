import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  AdminExamList,
  type AdminExamListItem,
} from "@/components/admin-exam-list";
import { AdminHeader } from "@/components/admin-header";
import { PortalNav } from "@/components/portal-nav";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

async function AdminExamsContent() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const supabase = await createClient();
  const { data: exams, error } = await supabase
    .from("exams")
    .select(
      "id, title, subject, exam_date, start_time, duration_minutes, total_marks, pass_marks, chapter, status, exam_participants(count)"
    )
    .order("exam_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load examinations: ${error.message}`);
  }

  const items: AdminExamListItem[] = (exams ?? []).map((row) => {
    const countEntry = Array.isArray(row.exam_participants)
      ? row.exam_participants[0]
      : undefined;
    return {
      id: row.id,
      title: row.title,
      subject: row.subject,
      exam_date: row.exam_date,
      start_time: row.start_time,
      duration_minutes: row.duration_minutes,
      total_marks: row.total_marks,
      pass_marks: row.pass_marks,
      chapter: row.chapter,
      status: row.status,
      assigned_count:
        typeof countEntry?.count === "number" ? countEntry.count : 0,
    };
  });

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div className="space-y-6">
        <AdminHeader
          adminEmail={admin.email}
          title="Examinations"
          subtitle="Create examinations, inspect assigned student counts, and manage details."
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Total examinations: <strong>{items.length}</strong>
          </p>
          <Link
            href="/admin/exams/new"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            + Create Exam
          </Link>
        </div>
      </div>

      <AdminExamList exams={items} />
    </div>
  );
}

export default function AdminExamsPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50 dark:bg-zinc-950">
      <PortalNav mode="admin" active="exams" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-white p-8 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
              Loading examinations...
            </div>
          }
        >
          <AdminExamsContent />
        </Suspense>
      </main>
    </div>
  );
}
