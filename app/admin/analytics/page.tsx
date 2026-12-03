import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminAnalyticsClient } from "@/components/admin-analytics-client";
import { AdminHeader } from "@/components/admin-header";
import { PortalNav } from "@/components/portal-nav";
import { computeAdminClassAnalytics } from "@/lib/analytics/performance";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

async function AdminAnalyticsContent() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const supabase = await createClient();
  const [
    { data: students, error: sErr },
    { data: exams, error: eErr },
    { data: participants, error: pErr },
    { data: marks, error: mErr },
  ] = await Promise.all([
    supabase
      .from("students")
      .select("id, student_code, full_name, date_of_birth, approval_status, is_active"),
    supabase
      .from("exams")
      .select("id, title, subject, term, exam_date, total_marks, pass_marks, status"),
    supabase
      .from("exam_participants")
      .select("exam_id, student_id, participation_status"),
    supabase
      .from("exam_marks")
      .select("exam_id, student_id, marks_obtained"),
  ]);

  if (sErr) throw new Error(`Failed to load students: ${sErr.message}`);
  if (eErr) throw new Error(`Failed to load exams: ${eErr.message}`);
  if (pErr) throw new Error(`Failed to load participants: ${pErr.message}`);
  if (mErr) throw new Error(`Failed to load marks: ${mErr.message}`);

  const summary = computeAdminClassAnalytics(
    students ?? [],
    exams ?? [],
    participants ?? [],
    marks ?? []
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <AdminHeader
        adminEmail={admin.email}
        title="Performance Analytics"
        subtitle="Class averages, trends, and students needing attention based on published results."
      />

      <AdminAnalyticsClient summary={summary} />
    </div>
  );
}

export default function AdminAnalyticsPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50">
      <PortalNav mode="admin" active="more" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
              Loading class analytics...
            </div>
          }
        >
          <AdminAnalyticsContent />
        </Suspense>
      </main>
    </div>
  );
}
