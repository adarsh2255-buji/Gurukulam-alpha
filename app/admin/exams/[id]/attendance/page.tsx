import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin-header";
import {
  ExamAttendanceClient,
  type AttendanceStudentItem,
} from "@/components/exam-attendance-client";
import { PortalNav } from "@/components/portal-nav";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { formatTimeDisplay } from "@/lib/exams/constants";
import { createClient } from "@/lib/supabase/server";
import { formatDob } from "@/lib/utils/date";
import type { AttendanceStatus } from "@/app/actions/attendance-marks";

async function ExamAttendanceContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const { id } = await params;
  const supabase = await createClient();

  const [{ data: exam, error: examError }, { data: rows, error: pError }] =
    await Promise.all([
      supabase
        .from("exams")
        .select("id, title, subject, exam_date, start_time, status")
        .eq("id", id)
        .maybeSingle(),
      supabase
        .from("exam_participants")
        .select(
          "id, student_id, participation_status, students(student_code, full_name)"
        )
        .eq("exam_id", id),
    ]);

  if (examError) {
    throw new Error(`Failed to load examination: ${examError.message}`);
  }
  if (!exam) {
    notFound();
  }
  if (pError) {
    throw new Error(`Failed to load participants: ${pError.message}`);
  }

  const items: AttendanceStudentItem[] = (rows ?? [])
    .map((row) => {
      const studentObj = Array.isArray(row.students)
        ? row.students[0]
        : row.students;
      const status: AttendanceStatus =
        row.participation_status === "Present"
          ? "Present"
          : row.participation_status === "Absent"
            ? "Absent"
            : "Assigned";

      return {
        participantId: row.id,
        studentId: row.student_id,
        studentCode: studentObj?.student_code ?? "-",
        fullName: studentObj?.full_name ?? "Unknown Student",
        status,
      };
    })
    .sort((a, b) => a.studentCode.localeCompare(b.studentCode));

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`/admin/exams/${exam.id}`}
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
        >
          ← Back to Exam
        </Link>
      </div>

      <AdminHeader
        adminEmail={admin.email}
        title={`Attendance — ${exam.title}`}
        subtitle={`${exam.subject} · ${formatDob(exam.exam_date)} at ${formatTimeDisplay(exam.start_time)}`}
      />

      <ExamAttendanceClient
        examId={exam.id}
        examStatus={exam.status}
        initialItems={items}
      />
    </div>
  );
}

export default function ExamAttendancePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50 dark:bg-zinc-950">
      <PortalNav mode="admin" active="exams" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
              Loading attendance list...
            </div>
          }
        >
          <ExamAttendanceContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
