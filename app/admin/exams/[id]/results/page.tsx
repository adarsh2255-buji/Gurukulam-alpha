import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin-header";
import { PortalNav } from "@/components/portal-nav";
import {
  ReviewResultsClient,
  type MarkHistoryItem,
} from "@/components/review-results-client";
import { getCurrentAdmin } from "@/lib/auth/admin";
import {
  evaluateExamResults,
  type ResultParticipantInput,
} from "@/lib/exams/results";
import { createClient } from "@/lib/supabase/server";

async function ReviewResultsContent({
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
    { data: historyRows, error: hError },
  ] = await Promise.all([
    supabase
      .from("exams")
      .select(
        "id, title, subject, exam_date, start_time, duration_minutes, total_marks, pass_marks, status, has_published_before, results_published_at, results_reopened_at, reopen_reason"
      )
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
    supabase
      .from("exam_mark_history")
      .select(
        "id, previous_marks, new_marks, reason, modified_by_email, modified_at, students(student_code, full_name)"
      )
      .eq("exam_id", id)
      .order("modified_at", { ascending: false }),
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
  if (hError) {
    throw new Error(`Failed to load modification history: ${hError.message}`);
  }

  const marksByStudent = new Map(
    (markRows ?? []).map((m) => [m.student_id, m.marks_obtained])
  );

  const participants: ResultParticipantInput[] = (participantRows ?? [])
    .map((row) => {
      const studentObj = Array.isArray(row.students)
        ? row.students[0]
        : row.students;
      const attendanceStatus: ResultParticipantInput["attendanceStatus"] =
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
        marksObtained: marksByStudent.get(row.student_id) ?? null,
      };
    })
    .sort((a, b) => a.studentCode.localeCompare(b.studentCode));

  const evaluation = evaluateExamResults(
    {
      status: exam.status,
      totalMarks: exam.total_marks,
      passMarks: exam.pass_marks,
    },
    participants
  );

  const history: MarkHistoryItem[] = (historyRows ?? []).map((h) => {
    const studentObj = Array.isArray(h.students) ? h.students[0] : h.students;
    return {
      id: h.id,
      studentCode: studentObj?.student_code ?? "-",
      studentName: studentObj?.full_name ?? "Unknown Student",
      previousMarks: h.previous_marks,
      newMarks: h.new_marks,
      reason: h.reason,
      modifiedByEmail: h.modified_by_email,
      modifiedAt: h.modified_at,
    };
  });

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
            className="inline-flex min-h-[44px] items-center text-xs font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Attendance
          </Link>
          <Link
            href={`/admin/exams/${exam.id}/marks`}
            className="inline-flex min-h-[44px] items-center text-xs font-semibold text-[#A90011] hover:text-[#8A000E]"
          >
            Marks Entry
          </Link>
        </div>
      </div>

      <AdminHeader
        adminEmail={admin.email}
        title={`Review Results — ${exam.title}`}
        subtitle="Validate attendance and marks, review class summary, and publish results."
      />

      <ReviewResultsClient
        exam={{
          id: exam.id,
          title: exam.title,
          subject: exam.subject,
          examDate: exam.exam_date,
          startTime: exam.start_time,
          durationMinutes: exam.duration_minutes,
          totalMarks: exam.total_marks,
          passMarks: exam.pass_marks,
          status: exam.status,
          hasPublishedBefore: exam.has_published_before,
          resultsPublishedAt: exam.results_published_at,
          resultsReopenedAt: exam.results_reopened_at,
          reopenReason: exam.reopen_reason,
        }}
        evaluation={evaluation}
        history={history}
      />
    </div>
  );
}

export default function ExamReviewResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50">
      <PortalNav mode="admin" active="exams" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
              Loading result review...
            </div>
          }
        >
          <ReviewResultsContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
