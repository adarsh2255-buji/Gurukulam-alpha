import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin-header";
import { ExamEditForm } from "@/components/exam-edit-form";
import {
  ExamParticipantsManager,
  type ExamParticipantRow,
} from "@/components/exam-participants-manager";
import { PortalNav } from "@/components/portal-nav";
import { getCurrentAdmin } from "@/lib/auth/admin";
import {
  formatTimeDisplay,
  getExamStatusBadgeClass,
  type ExamStatus,
} from "@/lib/exams/constants";
import { createClient } from "@/lib/supabase/server";
import { formatDob } from "@/lib/utils/date";

async function ExamDetailContent({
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

  const { data: exam, error: examError } = await supabase
    .from("exams")
    .select(
      "id, title, subject, exam_date, start_time, duration_minutes, total_marks, pass_marks, chapter, topics, instructions, status"
    )
    .eq("id", id)
    .maybeSingle();

  if (examError) {
    throw new Error(`Failed to load examination: ${examError.message}`);
  }
  if (!exam) {
    notFound();
  }

  const [{ data: participantRows, error: pError }, { data: approvedStudents, error: sError }] =
    await Promise.all([
      supabase
        .from("exam_participants")
        .select(
          "id, student_id, participation_status, assigned_at, students(student_code, full_name, date_of_birth)"
        )
        .eq("exam_id", exam.id),
      supabase
        .from("students")
        .select("id, student_code, full_name, date_of_birth")
        .eq("approval_status", "approved")
        .eq("is_active", true)
        .order("student_code", { ascending: true }),
    ]);

  if (pError) {
    throw new Error(`Failed to load participants: ${pError.message}`);
  }
  if (sError) {
    throw new Error(`Failed to load approved students: ${sError.message}`);
  }

  const participants: ExamParticipantRow[] = (participantRows ?? [])
    .map((row) => {
      const studentObj = Array.isArray(row.students)
        ? row.students[0]
        : row.students;
      return {
        id: row.id,
        student_id: row.student_id,
        participation_status: row.participation_status,
        assigned_at: row.assigned_at,
        student_code: studentObj?.student_code ?? "-",
        full_name: studentObj?.full_name ?? "Unknown Student",
        date_of_birth: studentObj?.date_of_birth ?? "",
      };
    })
    .sort((a, b) => a.student_code.localeCompare(b.student_code));

  const assignedStudentIds = new Set(participants.map((p) => p.student_id));
  const unassignedStudents = (approvedStudents ?? []).filter(
    (s) => !assignedStudentIds.has(s.id)
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <AdminHeader
        adminEmail={admin.email}
        title={exam.title}
        subtitle={`${exam.subject} • ${formatDob(exam.exam_date)} at ${formatTimeDisplay(exam.start_time)}`}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/exams"
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#A90011] hover:text-[#8A000E]"
        >
          ← Back to Examinations
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${getExamStatusBadgeClass(
              exam.status
            )}`}
          >
            {exam.status}
          </span>
          <span className="rounded-full bg-zinc-200/80 px-3 py-1 text-xs font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
            Assigned: {participants.length}
          </span>
        </div>
      </div>

      {/* 1-tap Mobile-first shortcuts for Attendance, Marks Entry & Review Results */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Link
          href={`/admin/exams/${exam.id}/attendance`}
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
        >
          Take Attendance
        </Link>
        <Link
          href={`/admin/exams/${exam.id}/marks`}
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] px-4 py-2.5 text-sm font-semibold text-[#A90011] transition-colors hover:bg-[#F9DDE0]"
        >
          Enter Marks
        </Link>
        <Link
          href={`/admin/exams/${exam.id}/results`}
          className="col-span-2 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#A90011] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8A000E] sm:col-span-1"
        >
          Review Results
        </Link>
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
          Edit Examination Details & Status
        </h2>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Update exam metadata, marks, syllabus, or change status between
          Scheduled, Ongoing, Completed, Results Published, and Cancelled.
        </p>

        <div className="mt-5">
          <ExamEditForm
            examId={exam.id}
            defaults={{
              title: exam.title,
              subject: exam.subject,
              examDate: exam.exam_date,
              startTime: exam.start_time,
              durationMinutes: exam.duration_minutes,
              totalMarks: exam.total_marks,
              passMarks: exam.pass_marks,
              chapter: exam.chapter ?? "",
              topics: exam.topics ?? "",
              instructions: exam.instructions ?? "",
              status: exam.status as ExamStatus,
            }}
          />
        </div>
      </section>

      <ExamParticipantsManager
        examId={exam.id}
        examStatus={exam.status}
        participants={participants}
        unassignedStudents={unassignedStudents}
      />
    </div>
  );
}

export default function ExamDetailPage({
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
            <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-white p-8 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
              Loading examination details...
            </div>
          }
        >
          <ExamDetailContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
