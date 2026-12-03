"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { parseAndValidateExamFormData } from "@/lib/exams/constants";
import { createClient } from "@/lib/supabase/server";

export type ExamActionState = {
  error?: string;
  success?: string;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function extractUniqueStudentIds(formData: FormData): string[] {
  const rawIds = formData
    .getAll("studentIds")
    .map((v) => String(v).trim())
    .filter((v) => UUID_REGEX.test(v));
  return Array.from(new Set(rawIds));
}

export async function createExamAction(
  _prevState: ExamActionState,
  formData: FormData
): Promise<ExamActionState> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const parsed = parseAndValidateExamFormData(formData);
  if (!parsed.ok) {
    return { error: parsed.error };
  }

  const studentIds = extractUniqueStudentIds(formData);
  const {
    title,
    subject,
    examDate,
    startTime,
    durationMinutes,
    totalMarks,
    passMarks,
    chapter,
    topics,
    instructions,
    status,
  } = parsed.data;

  const supabase = await createClient();
  const { data: examId, error } = await supabase.rpc(
    "create_exam_with_participants",
    {
      p_title: title,
      p_subject: subject,
      p_exam_date: examDate,
      p_start_time: startTime,
      p_duration_minutes: durationMinutes,
      p_total_marks: totalMarks,
      p_pass_marks: passMarks,
      p_chapter: chapter || undefined,
      p_topics: topics || undefined,
      p_instructions: instructions || undefined,
      p_status: status,
      p_student_ids: studentIds,
    }
  );

  if (error || !examId) {
    return {
      error: error?.message ?? "Failed to create examination.",
    };
  }

  revalidatePath("/admin/exams");
  redirect(`/admin/exams/${examId}`);
}

export async function updateExamAction(
  examId: string,
  _prevState: ExamActionState,
  formData: FormData
): Promise<ExamActionState> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  if (!UUID_REGEX.test(examId)) {
    return { error: "Invalid examination ID." };
  }

  const parsed = parseAndValidateExamFormData(formData);
  if (!parsed.ok) {
    return { error: parsed.error };
  }

  const {
    title,
    subject,
    examDate,
    startTime,
    durationMinutes,
    totalMarks,
    passMarks,
    chapter,
    topics,
    instructions,
    status,
  } = parsed.data;

  const supabase = await createClient();
  const { data: existingExam, error: fetchError } = await supabase
    .from("exams")
    .select("id, status")
    .eq("id", examId)
    .maybeSingle();

  if (fetchError || !existingExam) {
    return { error: "Examination not found." };
  }

  if (
    status === "Results Published" &&
    existingExam.status !== "Results Published"
  ) {
    return {
      error:
        "Use Review Results to validate and publish examination results.",
    };
  }

  const { error } = await supabase
    .from("exams")
    .update({
      title,
      subject,
      exam_date: examDate,
      start_time: startTime,
      duration_minutes: durationMinutes,
      total_marks: totalMarks,
      pass_marks: passMarks,
      chapter: chapter || null,
      topics: topics || null,
      instructions: instructions || null,
      status,
    })
    .eq("id", examId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/exams");
  revalidatePath(`/admin/exams/${examId}`);
  return { success: "Examination details updated." };
}

export async function addExamParticipantsAction(
  examId: string,
  _prevState: ExamActionState,
  formData: FormData
): Promise<ExamActionState> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  if (!UUID_REGEX.test(examId)) {
    return { error: "Invalid examination ID." };
  }

  const studentIds = extractUniqueStudentIds(formData);
  if (studentIds.length === 0) {
    return { error: "Select at least one student to assign." };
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

  if (exam.status !== "Scheduled") {
    return {
      error:
        "Assigned students can only be modified while the examination is in Scheduled status.",
    };
  }

  // Verify every requested student is approved and active
  const { data: eligibleStudents, error: studentError } = await supabase
    .from("students")
    .select("id")
    .in("id", studentIds)
    .eq("approval_status", "approved")
    .eq("is_active", true);

  if (studentError) {
    return { error: studentError.message };
  }

  const eligibleIds = new Set((eligibleStudents ?? []).map((s) => s.id));
  if (eligibleIds.size !== studentIds.length) {
    return {
      error:
        "Only approved and active students can be assigned to an examination.",
    };
  }

  // Filter out students already assigned to prevent duplicates
  const { data: existingRows, error: existingError } = await supabase
    .from("exam_participants")
    .select("student_id")
    .eq("exam_id", examId)
    .in("student_id", studentIds);

  if (existingError) {
    return { error: existingError.message };
  }

  const alreadyAssigned = new Set(
    (existingRows ?? []).map((r) => r.student_id)
  );
  const toInsert = studentIds
    .filter((id) => !alreadyAssigned.has(id))
    .map((studentId) => ({
      exam_id: examId,
      student_id: studentId,
      participation_status: "Assigned",
      assigned_by: admin.userId,
    }));

  if (toInsert.length === 0) {
    return { error: "All selected students are already assigned to this exam." };
  }

  const { error: insertError } = await supabase
    .from("exam_participants")
    .insert(toInsert);

  if (insertError) {
    return { error: insertError.message };
  }

  revalidatePath("/admin/exams");
  revalidatePath(`/admin/exams/${examId}`);
  return {
    success: `Assigned ${toInsert.length} student${toInsert.length === 1 ? "" : "s"} to this examination.`,
  };
}

export async function removeExamParticipantAction(
  examId: string,
  participantId: string
): Promise<{ error?: string }> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  if (!UUID_REGEX.test(examId) || !UUID_REGEX.test(participantId)) {
    return { error: "Invalid identifier." };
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

  if (exam.status !== "Scheduled") {
    return {
      error:
        "Assigned students can only be removed while the examination is in Scheduled status.",
    };
  }

  const { error } = await supabase
    .from("exam_participants")
    .delete()
    .eq("id", participantId)
    .eq("exam_id", examId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/exams");
  revalidatePath(`/admin/exams/${examId}`);
  return {};
}
