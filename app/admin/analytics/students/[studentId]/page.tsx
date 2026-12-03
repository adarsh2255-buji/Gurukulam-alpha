import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin-header";
import { PortalNav } from "@/components/portal-nav";
import { StudentAnalyticsView } from "@/components/student-analytics-view";
import { computeAdminClassAnalytics } from "@/lib/analytics/performance";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { formatDob } from "@/lib/utils/date";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function AdminStudentAnalyticsContent({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const { studentId } = await params;
  if (!UUID_REGEX.test(studentId)) {
    notFound();
  }

  const supabase = await createClient();
  const [
    { data: student, error: sErr },
    { data: exams, error: eErr },
    { data: participants, error: pErr },
    { data: marks, error: mErr },
  ] = await Promise.all([
    supabase
      .from("students")
      .select("id, student_code, full_name, date_of_birth, approval_status, is_active")
      .eq("id", studentId)
      .maybeSingle(),
    supabase
      .from("exams")
      .select("id, title, subject, term, exam_date, total_marks, pass_marks, status"),
    supabase
      .from("exam_participants")
      .select("exam_id, student_id, participation_status")
      .eq("student_id", studentId),
    supabase
      .from("exam_marks")
      .select("exam_id, student_id, marks_obtained")
      .eq("student_id", studentId),
  ]);

  if (sErr) throw new Error(`Failed to load student: ${sErr.message}`);
  if (!student) notFound();
  if (eErr) throw new Error(`Failed to load exams: ${eErr.message}`);
  if (pErr) throw new Error(`Failed to load participation: ${pErr.message}`);
  if (mErr) throw new Error(`Failed to load marks: ${mErr.message}`);

  const classSummary = computeAdminClassAnalytics(
    [student],
    exams ?? [],
    participants ?? [],
    marks ?? []
  );

  const studentItem = classSummary.studentAnalyticsList[0];
  if (!studentItem) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <Link
          href="/admin/analytics"
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#A90011] hover:text-[#8A000E]"
        >
          ← Back to Class Analytics
        </Link>
      </div>

      <AdminHeader
        adminEmail={admin.email}
        title={`${student.full_name} (${student.student_code})`}
        subtitle={`DOB: ${formatDob(student.date_of_birth)} · Individual Performance History`}
      />

      {studentItem.attentionReasons.length > 0 ? (
        <section className="rounded-2xl border border-[#F2C6CB] bg-[#FDF2F3] p-4 sm:p-5">
          <h2 className="text-sm font-bold text-[#A90011]">
            Attention Flags
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#7A000C]">
            {studentItem.attentionReasons.map((reason, idx) => (
              <li key={idx}>{reason}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <StudentAnalyticsView analytics={studentItem.analytics} />
    </div>
  );
}

export default function AdminStudentAnalyticsPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50">
      <PortalNav mode="admin" active="more" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
              Loading student analytics...
            </div>
          }
        >
          <AdminStudentAnalyticsContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
