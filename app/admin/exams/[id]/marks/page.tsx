import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import type { AttendanceStatus } from "@/app/actions/attendance-marks";
import { AdminHeader } from "@/components/admin-header";
import {
  ExamMarksClient,
  type MarksStudentItem,
} from "@/components/exam-marks-client";
import { PortalNav } from "@/components/portal-nav";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

async function ExamMarksContent({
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

  const [
    { data: exam, error: examError },
    { data: participantRows, error: pError },
    { data: markRows, error: mError },
  ] = await Promise.all([
    supabase
      .from("exams")
      .select("id, title, subject, total_marks, pass_marks, status, has_published_before")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("exam_participants")
      .select(
        "id, student_id, participation_status, students(student_code, full_name)"
      )
      .eq("exam_id", id),
    supabase
      .from("exam_marks")
      .select("student_id, marks_obtained")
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
  if (mError) {
    throw new Error(`Failed to load marks: ${mError.message}`);
  }

  const marksByStudent = new Map<string, number | null>(
    (markRows ?? []).map((m) => [m.student_id, m.marks_obtained])
  );

  const items: MarksStudentItem[] = (participantRows ?? [])
    .map((row) => {
      const studentObj = Array.isArray(row.students)
        ? row.students[0]
        : row.students;
      const attendanceStatus: AttendanceStatus =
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
        attendanceStatus,
        initialMarks: marksByStudent.get(row.student_id) ?? null,
      };
    })
    .sort((a, b) => a.studentCode.localeCompare(b.studentCode));

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`/admin/exams/${exam.id}`}
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#A90011] hover:text-[#8A000E]"
        >
          ← Back to Exam
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/exams/${exam.id}/attendance`}
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Attendance
          </Link>
          <Link
            href={`/admin/exams/${exam.id}/results`}
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#A90011] hover:text-[#8A000E]"
          >
            Review Results →
          </Link>
        </div>
      </div>

      <AdminHeader
        adminEmail={admin.email}
        title={`Marks Entry — ${exam.title}`}
        subtitle={`${exam.subject} · Max Marks: ${exam.total_marks} · Pass Marks: ${exam.pass_marks}`}
      />

      <ExamMarksClient
        examId={exam.id}
        examStatus={exam.status}
        hasPublishedBefore={exam.has_published_before}
        totalMarks={exam.total_marks}
        passMarks={exam.pass_marks}
        initialItems={items}
      />
    </div>
  );
}

export default function ExamMarksPage({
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
              Loading marks entry...
            </div>
          }
        >
          <ExamMarksContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
