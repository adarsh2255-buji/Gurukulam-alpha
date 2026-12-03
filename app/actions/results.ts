"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/admin";
import {
  evaluateExamResults,
  type ResultParticipantInput,
} from "@/lib/exams/results";
import { createClient } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function revalidateAllResultRoutes(examId: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/exams");
  revalidatePath(`/admin/exams/${examId}`);
  revalidatePath(`/admin/exams/${examId}/attendance`);
  revalidatePath(`/admin/exams/${examId}/marks`);
  revalidatePath(`/admin/exams/${examId}/results`);
  revalidatePath("/student/dashboard");
}

async function loadExamForEvaluation(examId: string) {
  const supabase = await createClient();
  const [
    { data: exam, error: examError },
    { data: participantRows, error: pError },
    { data: markRows, error: mError },
  ] = await Promise.all([
    supabase
      .from("exams")
      .select(
        "id, title, subject, total_marks, pass_marks, status, has_published_before"
      )
      .eq("id", examId)
      .maybeSingle(),
    supabase
      .from("exam_participants")
      .select(
        "id, student_id, participation_status, students(student_code, full_name)"
      )
      .eq("exam_id", examId),
    supabase
      .from("exam_marks")
      .select("id, student_id, marks_obtained")
      .eq("exam_id", examId),
  ]);

  if (examError || !exam) {
    return { error: examError?.message ?? "Examination not found." };
  }
  if (pError) {
    return { error: pError.message };
  }
  if (mError) {
    return { error: mError.message };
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

  return { supabase, exam, evaluation };
}

export async function publishExamResultsAction(
  examId: string
): Promise<{ error?: string; message?: string }> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  if (!UUID_REGEX.test(examId)) {
    return { error: "Invalid examination ID." };
  }

  const loaded = await loadExamForEvaluation(examId);
  if ("error" in loaded) {
    return { error: loaded.error };
  }

  const { supabase, exam, evaluation } = loaded;

  if (exam.status === "Results Published") {
    return { error: "Results are already published for this examination." };
  }

  if (evaluation.issues.length > 0) {
    return {
      error: evaluation.issues.map((i) => i.message).join(" "),
    };
  }

  const nowIso = new Date().toISOString();

  const { error: updateExamError } = await supabase
    .from("exams")
    .update({
      status: "Results Published",
      results_published_at: nowIso,
      results_published_by: admin.userId,
      has_published_before: true,
    })
    .eq("id", examId);

  if (updateExamError) {
    return { error: updateExamError.message };
  }

  const { error: finalizeMarksError } = await supabase
    .from("exam_marks")
    .update({ is_draft: false })
    .eq("exam_id", examId);

  if (finalizeMarksError) {
    return { error: finalizeMarksError.message };
  }

  revalidateAllResultRoutes(examId);
  return {
    message: exam.has_published_before
      ? "Corrected results republished successfully."
      : "Results published successfully.",
  };
}

export async function reopenExamResultsAction(
  examId: string,
  reopenReason?: string
): Promise<{ error?: string; message?: string }> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  if (!UUID_REGEX.test(examId)) {
    return { error: "Invalid examination ID." };
  }

  const supabase = await createClient();
  const { data: exam, error: examError } = await supabase
    .from("exams")
    .select("id, status")
    .eq("id", examId)
    .maybeSingle();

  if (examError || !exam) {
    return { error: "Examination not found." };
  }

  if (exam.status !== "Results Published") {
    return { error: "Only published results can be reopened." };
  }

  const { error } = await supabase
    .from("exams")
    .update({
      status: "Completed",
      results_reopened_at: new Date().toISOString(),
      results_reopened_by: admin.userId,
      reopen_reason: reopenReason?.trim() || null,
    })
    .eq("id", examId);

  if (error) {
    return { error: error.message };
  }

  revalidateAllResultRoutes(examId);
  return {
    message:
      "Results reopened for correction. They are hidden from students until republished.",
  };
}

export async function correctPublishedMarkAction(
  examId: string,
  participantId: string,
  studentId: string,
  newMarkInput: string,
  reason: string
): Promise<{ error?: string; message?: string }> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  if (
    !UUID_REGEX.test(examId) ||
    !UUID_REGEX.test(participantId) ||
    !UUID_REGEX.test(studentId)
  ) {
    return { error: "Invalid identifier." };
  }

  const trimmedReason = reason.trim();
  if (!trimmedReason) {
    return { error: "A reason is required when modifying published marks." };
  }

  const numericMark = Number(newMarkInput.trim());
  if (newMarkInput.trim() === "" || !Number.isFinite(numericMark) || numericMark < 0) {
    return { error: "Please enter a valid non-negative mark." };
  }

  const supabase = await createClient();
  const [
    { data: exam, error: examError },
    { data: participant, error: pError },
    { data: existingMark, error: mError },
  ] = await Promise.all([
    supabase
      .from("exams")
      .select("id, total_marks, status, has_published_before")
      .eq("id", examId)
      .maybeSingle(),
    supabase
      .from("exam_participants")
      .select("id, student_id, participation_status")
      .eq("id", participantId)
      .eq("exam_id", examId)
      .maybeSingle(),
    supabase
      .from("exam_marks")
      .select("id, marks_obtained")
      .eq("exam_id", examId)
      .eq("student_id", studentId)
      .maybeSingle(),
  ]);

  if (examError || !exam) {
    return { error: "Examination not found." };
  }
  if (exam.status === "Results Published") {
    return { error: "Reopen published results before editing marks." };
  }
  if (exam.status === "Cancelled") {
    return { error: "Cannot edit marks for a cancelled examination." };
  }
  if (!exam.has_published_before) {
    return { error: "Use Marks Entry before initial publication." };
  }
  if (pError || !participant || participant.student_id !== studentId) {
    return { error: "Student is not assigned to this examination." };
  }
  if (participant.participation_status === "Absent") {
    return { error: "Cannot assign marks to an Absent student." };
  }
  if (numericMark > exam.total_marks) {
    return {
      error: `Marks cannot exceed maximum marks (${exam.total_marks}).`,
    };
  }
  if (mError) {
    return { error: mError.message };
  }

  const previousMarks = existingMark?.marks_obtained ?? null;
  if (previousMarks === numericMark) {
    return { error: "Updated mark is the same as the existing mark." };
  }

  const { data: upsertedMark, error: upsertError } = await supabase
    .from("exam_marks")
    .upsert(
      {
        exam_id: examId,
        student_id: studentId,
        participant_id: participantId,
        marks_obtained: numericMark,
        is_draft: true,
        graded_by: admin.userId,
      },
      { onConflict: "exam_id,student_id" }
    )
    .select("id")
    .single();

  if (upsertError || !upsertedMark) {
    return { error: upsertError?.message ?? "Failed to update mark." };
  }

  const { error: historyError } = await supabase
    .from("exam_mark_history")
    .insert({
      exam_id: examId,
      student_id: studentId,
      exam_mark_id: upsertedMark.id,
      previous_marks: previousMarks,
      new_marks: numericMark,
      reason: trimmedReason,
      modified_by: admin.userId,
      modified_by_email: admin.email,
      modified_at: new Date().toISOString(),
    });

  if (historyError) {
    return { error: historyError.message };
  }

  revalidateAllResultRoutes(examId);
  return {
    message:
      "Mark updated and logged in audit history. Republish results to make changes visible to students.",
  };
}
