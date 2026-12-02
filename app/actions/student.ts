"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  clearStudentSessionCookie,
  lookupStudentByCodeAndDob,
  setPendingRegistrationCookie,
  setStudentSessionCookie,
} from "@/lib/auth/student-session";
import { normalizeRegCode } from "@/lib/utils/date";

export type StudentActionState = {
  error?: string;
  statusNotice?: "pending" | "rejected";
  studentCode?: string;
};

function parseIsoDate(raw: FormDataEntryValue | null): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  const ddmmyyyy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (ddmmyyyy) {
    const [, day, month, year] = ddmmyyyy;
    return `${year}-${month}-${day}`;
  }
  return null;
}

export async function registerStudentAction(
  _prevState: StudentActionState,
  formData: FormData
): Promise<StudentActionState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const dateOfBirth = parseIsoDate(formData.get("dateOfBirth"));

  if (!fullName) {
    return { error: "Please enter your full name." };
  }

  if (!dateOfBirth) {
    return { error: "Please select a valid date of birth." };
  }

  const today = new Date().toISOString().slice(0, 10);
  if (dateOfBirth > today) {
    return { error: "Date of birth cannot be in the future." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("register_student", {
    p_full_name: fullName,
    p_date_of_birth: dateOfBirth,
  });

  if (error || !data || data.length === 0) {
    return {
      error: error?.message ?? "Could not complete registration. Please try again.",
    };
  }

  const registered = data[0];
  await setPendingRegistrationCookie(
    registered.student_code,
    registered.date_of_birth
  );

  redirect(
    `/register/pending?reg=${encodeURIComponent(registered.student_code)}`
  );
}

export async function studentLoginAction(
  _prevState: StudentActionState,
  formData: FormData
): Promise<StudentActionState> {
  const rawCode = String(formData.get("studentCode") ?? "");
  const studentCode = normalizeRegCode(rawCode);
  const dateOfBirth = parseIsoDate(formData.get("dateOfBirth"));

  if (!studentCode) {
    return { error: "Please enter your registration number (e.g. GKM01)." };
  }

  if (!dateOfBirth) {
    return { error: "Please select your date of birth." };
  }

  const student = await lookupStudentByCodeAndDob(studentCode, dateOfBirth);

  if (!student) {
    return {
      error: "Invalid registration number or date of birth.",
    };
  }

  if (student.approval_status === "pending") {
    return {
      statusNotice: "pending",
      studentCode: student.student_code,
      error: `Registration ${student.student_code} is still waiting for admin approval. You can log in once an admin approves your registration.`,
    };
  }

  if (student.approval_status === "rejected") {
    return {
      statusNotice: "rejected",
      studentCode: student.student_code,
      error: `Registration ${student.student_code} was not approved. Please contact the administrator.`,
    };
  }

  await setStudentSessionCookie(student.student_code, student.date_of_birth);
  redirect("/student/dashboard");
}

export async function studentLogoutAction() {
  await clearStudentSessionCookie();
  redirect("/student/login");
}
