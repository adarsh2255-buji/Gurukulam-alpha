"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export type AttendanceStatus = "Assigned" | "Present" | "Absent";

export type AttendanceEntryInput = {
  participantId: string;
  status: AttendanceStatus;
};

export type MarksEntryInput = {
  participantId: string;
  studentId: string;
  marksInput: string;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function revalidateExamRoutes(examId: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/exams");
  revalidatePath(`/admin/exams/${examId}`);
  revalidatePath(`/admin/exams/${examId}/attendance`);
  revalidatePath(`/admin/exams/${examId}/marks`);
}

export async function saveAttendanceAction(
  examId: string,
  entries: AttendanceEntryInput[]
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
  if (exam.status === "Cancelled") {
    return { error: "Cannot update attendance for a cancelled examination." };
  }
  if (exam.status === "Results Published") {
    return {
      error:
        "Results are published. Reopen results from Review Results before updating attendance.",
    };
  }

  const validEntries = entries.filter(
    (e) =>
      UUID_REGEX.test(e.participantId) &&
      (e.status === "Assigned" || e.status === "Present" || e.status === "Absent")
  );

  if (validEntries.length === 0) {
    return { error: "No attendance changes to save." };
  }

  const nowIso = new Date().toISOString();
  const grouped: Record<AttendanceStatus, string[]> = {
    Present: [],
    Absent: [],
    Assigned: [],
  };

  for (const entry of validEntries) {
    grouped[entry.status].push(entry.participantId);
  }

  for (const status of ["Present", "Absent", "Assigned"] as const) {
    const ids = grouped[status];
    if (ids.length === 0) continue;

    const { error } = await supabase
      .from("exam_participants")
      .update({
        participation_status: status,
        attendance_marked_at: status === "Assigned" ? null : nowIso,
        attendance_marked_by: status === "Assigned" ? null : admin.userId,
      })
      .eq("exam_id", examId)
      .in("id", ids);

    if (error) {
      return { error: error.message };
    }
  }

  revalidateExamRoutes(examId);
  return { message: "Attendance saved." };
}

export async function markAllPresentAction(
  examId: string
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
  if (exam.status === "Cancelled") {
    return { error: "Cannot mark attendance for a cancelled examination." };
  }
  if (exam.status === "Results Published") {
    return {
      error:
        "Results are published. Reopen results from Review Results before updating attendance.",
    };
  }

  const { error } = await supabase
    .from("exam_participants")
    .update({
      participation_status: "Present",
      attendance_marked_at: new Date().toISOString(),
      attendance_marked_by: admin.userId,
    })
    .eq("exam_id", examId);

  if (error) {
    return { error: error.message };
  }

  revalidateExamRoutes(examId);
  return { message: "All assigned students marked Present." };
}

export async function saveMarksDraftAction(
  examId: string,
  entries: MarksEntryInput[]
): Promise<{ error?: string; message?: string; savedCount?: number }> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  if (!UUID_REGEX.test(examId)) {
    return { error: "Invalid examination ID." };
  }

  const supabase = await createClient();
  const [{ data: exam, error: examError }, { data: participants, error: pError }] =
    await Promise.all([
      supabase
        .from("exams")
        .select("id, total_marks, status, has_published_before")
        .eq("id", examId)
        .maybeSingle(),
      supabase
        .from("exam_participants")
        .select("id, student_id, participation_status")
        .eq("exam_id", examId),
    ]);

  if (examError || !exam) {
    return { error: "Examination not found." };
  }
  if (exam.status === "Cancelled") {
    return { error: "Cannot save marks for a cancelled examination." };
  }
  if (exam.status === "Results Published") {
    return {
      error:
        "Results are published. Reopen results from Review Results before editing marks.",
    };
  }
  if (exam.has_published_before) {
    return {
      error:
        "This examination was previously published. Use Review Results to record a reason for mark corrections.",
    };
  }
  if (pError) {
    return { error: pError.message };
  }

  const participantMap = new Map(
    (participants ?? []).map((p) => [p.id, p])
  );

  const upsertRows: {
    exam_id: string;
    student_id: string;
    participant_id: string;
    marks_obtained: number;
    is_draft: boolean;
    graded_by: string;
  }[] = [];
  const clearStudentIds: string[] = [];

  for (const entry of entries) {
    if (
      !UUID_REGEX.test(entry.participantId) ||
      !UUID_REGEX.test(entry.studentId)
    ) {
      continue;
    }

    const participant = participantMap.get(entry.participantId);
    if (!participant || participant.student_id !== entry.studentId) {
      return { error: "One or more selected students are not assigned to this exam." };
    }

    const raw = entry.marksInput.trim();
    if (raw === "") {
      clearStudentIds.push(entry.studentId);
      continue;
    }

    if (participant.participation_status === "Absent") {
      return {
        error:
          "Marks cannot be entered for an Absent student. Clear the mark or update attendance first.",
      };
    }

    const numericMark = Number(raw);
    if (!Number.isFinite(numericMark) || numericMark < 0) {
      return { error: "Marks must be a valid number 0 or greater." };
    }
    if (numericMark > exam.total_marks) {
      return {
        error: `Marks cannot exceed maximum marks (${exam.total_marks}).`,
      };
    }

    upsertRows.push({
      exam_id: examId,
      student_id: entry.studentId,
      participant_id: entry.participantId,
      marks_obtained: numericMark,
      is_draft: true,
      graded_by: admin.userId,
    });
  }

  if (upsertRows.length > 0) {
    const { error: upsertError } = await supabase
      .from("exam_marks")
      .upsert(upsertRows, { onConflict: "exam_id,student_id" });

    if (upsertError) {
      return { error: upsertError.message };
    }
  }

  if (clearStudentIds.length > 0) {
    const { error: deleteError } = await supabase
      .from("exam_marks")
      .delete()
      .eq("exam_id", examId)
      .in("student_id", clearStudentIds);

    if (deleteError) {
      return { error: deleteError.message };
    }
  }

  revalidateExamRoutes(examId);
  return {
    message: `Draft saved (${upsertRows.length} entered).`,
    savedCount: upsertRows.length,
  };
}
