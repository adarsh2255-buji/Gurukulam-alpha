import crypto from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export type StudentSessionPayload = {
  studentCode: string;
  dateOfBirth: string;
  exp: number;
};

export type VerifiedStudent = {
  id: string;
  student_code: string;
  full_name: string;
  date_of_birth: string;
  approval_status: "pending" | "approved" | "rejected";
  approved_at: string | null;
};

const STUDENT_SESSION_COOKIE = "gkm_student_session";
const PENDING_REG_COOKIE = "gkm_pending_reg";

function getSigningSecret(): string {
  const secret = process.env.STUDENT_SESSION_SECRET?.trim();
  if (secret) return secret;

  if (process.env.NODE_ENV === "production") {
    throw new Error("STUDENT_SESSION_SECRET is required in production.");
  }

  return "dev-only-gurukulam-student-secret";
}

function signPayload(payload: StudentSessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(token: string | undefined): StudentSessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as StudentSessionPayload;
    if (
      !parsed ||
      typeof parsed.studentCode !== "string" ||
      typeof parsed.dateOfBirth !== "string" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function setPendingRegistrationCookie(
  studentCode: string,
  dateOfBirth: string
) {
  const cookieStore = await cookies();
  const token = signPayload({
    studentCode,
    dateOfBirth,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  });
  cookieStore.set(PENDING_REG_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function setStudentSessionCookie(
  studentCode: string,
  dateOfBirth: string
) {
  const cookieStore = await cookies();
  const token = signPayload({
    studentCode,
    dateOfBirth,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  });
  cookieStore.set(STUDENT_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearStudentSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(STUDENT_SESSION_COOKIE);
}

export async function lookupStudentByCodeAndDob(
  studentCode: string,
  dateOfBirth: string
): Promise<VerifiedStudent | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("student_login", {
    p_student_code: studentCode,
    p_date_of_birth: dateOfBirth,
  });

  if (error || !data || data.length === 0) {
    return null;
  }

  const row = data[0];
  if (!row.found || !row.id || !row.student_code) {
    return null;
  }

  return {
    id: row.id,
    student_code: row.student_code,
    full_name: row.full_name,
    date_of_birth: row.date_of_birth,
    approval_status: row.approval_status as VerifiedStudent["approval_status"],
    approved_at: row.approved_at,
  };
}

export async function getPendingRegistrationStudent(
  expectedCode?: string
): Promise<VerifiedStudent | null> {
  await connection();
  const cookieStore = await cookies();
  const payload = verifyToken(cookieStore.get(PENDING_REG_COOKIE)?.value);
  if (!payload) return null;

  if (
    expectedCode &&
    payload.studentCode.toUpperCase() !== expectedCode.toUpperCase()
  ) {
    return null;
  }

  return lookupStudentByCodeAndDob(payload.studentCode, payload.dateOfBirth);
}

export async function getAuthenticatedStudent(): Promise<VerifiedStudent | null> {
  await connection();
  const cookieStore = await cookies();
  const payload = verifyToken(cookieStore.get(STUDENT_SESSION_COOKIE)?.value);
  if (!payload) return null;

  const student = await lookupStudentByCodeAndDob(
    payload.studentCode,
    payload.dateOfBirth
  );

  if (!student || student.approval_status !== "approved") {
    return null;
  }

  return student;
}
