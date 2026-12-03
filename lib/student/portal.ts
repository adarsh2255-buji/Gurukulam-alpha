import { createClient } from "@/lib/supabase/server";
import type { VerifiedStudent } from "@/lib/auth/student-session";

export type StudentAssignedExam = {
  exam_id: string;
  title: string;
  subject: string;
  exam_date: string;
  start_time: string;
  duration_minutes: number;
  total_marks: number;
  pass_marks: number;
  chapter: string | null;
  topics: string | null;
  instructions: string | null;
  status: string;
  participation_status: string;
  results_published_at: string | null;
};

export type StudentPublishedResult = {
  exam_id: string;
  title: string;
  subject: string;
  exam_date: string;
  start_time: string;
  duration_minutes: number;
  total_marks: number;
  pass_marks: number;
  chapter: string | null;
  topics: string | null;
  results_published_at: string | null;
  participation_status: string;
  marks_obtained: number | null;
  remarks: string | null;
  passed: boolean;
};

export type StudentProfileDetails = {
  id: string;
  student_code: string;
  full_name: string;
  date_of_birth: string;
  email: string | null;
  grade_level: string | null;
  parent_name: string | null;
  parent_contact: string | null;
  approval_status: string;
  approved_at: string | null;
  is_active: boolean;
  created_at: string;
};

export type StudentDashboardStats = {
  totalAssignedExams: number;
  averagePercentage: number | null;
  passedCount: number;
  attendancePercentage: number | null;
  presentCount: number;
  markedAttendanceCount: number;
};

export function computeExamPercentage(
  marksObtained: number | null,
  totalMarks: number
): number | null {
  if (marksObtained === null || !Number.isFinite(totalMarks) || totalMarks <= 0) {
    return null;
  }
  return Math.round((marksObtained / totalMarks) * 1000) / 10;
}

export function computeStudentDashboardStats(
  assignedExams: Pick<StudentAssignedExam, "participation_status">[],
  publishedResults: Pick<
    StudentPublishedResult,
    "participation_status" | "marks_obtained" | "total_marks" | "passed"
  >[]
): StudentDashboardStats {
  const totalAssignedExams = assignedExams.length;

  // Averages and pass count use published, attended examinations only
  const attendedPublished = publishedResults.filter(
    (r) =>
      r.participation_status === "Present" &&
      r.marks_obtained !== null &&
      r.total_marks > 0
  );

  let averagePercentage: number | null = null;
  if (attendedPublished.length > 0) {
    const sumPercentages = attendedPublished.reduce((acc, r) => {
      return acc + ((r.marks_obtained ?? 0) / r.total_marks) * 100;
    }, 0);
    averagePercentage =
      Math.round((sumPercentages / attendedPublished.length) * 10) / 10;
  }

  const passedCount = attendedPublished.filter((r) => r.passed).length;

  // Attendance percentage from assigned examination participation records
  const presentCount = assignedExams.filter(
    (e) => e.participation_status === "Present"
  ).length;
  const markedAttendanceCount = assignedExams.filter(
    (e) =>
      e.participation_status === "Present" ||
      e.participation_status === "Absent"
  ).length;

  const attendancePercentage =
    markedAttendanceCount > 0
      ? Math.round((presentCount / markedAttendanceCount) * 1000) / 10
      : null;

  return {
    totalAssignedExams,
    averagePercentage,
    passedCount,
    attendancePercentage,
    presentCount,
    markedAttendanceCount,
  };
}

export function splitAssignedExams(exams: StudentAssignedExam[]) {
  const upcomingExams = exams.filter(
    (e) => e.status === "Scheduled" || e.status === "Ongoing"
  );
  const completedExams = exams
    .filter((e) => e.status !== "Scheduled" && e.status !== "Ongoing")
    .sort((a, b) => b.exam_date.localeCompare(a.exam_date));

  return { upcomingExams, completedExams };
}

export async function fetchStudentAssignedExams(
  student: Pick<VerifiedStudent, "student_code" | "date_of_birth">
): Promise<StudentAssignedExam[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_student_assigned_exams", {
    p_student_code: student.student_code,
    p_date_of_birth: student.date_of_birth,
  });

  if (error) {
    throw new Error(`Failed to load examinations: ${error.message}`);
  }

  return data ?? [];
}

export async function fetchStudentPublishedResults(
  student: Pick<VerifiedStudent, "student_code" | "date_of_birth">,
  examId?: string
): Promise<StudentPublishedResult[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc(
    "get_student_published_result_details",
    {
      p_student_code: student.student_code,
      p_date_of_birth: student.date_of_birth,
      p_exam_id: examId ?? undefined,
    }
  );

  if (error) {
    throw new Error(`Failed to load published results: ${error.message}`);
  }

  return data ?? [];
}

export async function fetchStudentProfileDetails(
  student: Pick<VerifiedStudent, "student_code" | "date_of_birth">
): Promise<StudentProfileDetails | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_student_profile_details", {
    p_student_code: student.student_code,
    p_date_of_birth: student.date_of_birth,
  });

  if (error) {
    throw new Error(`Failed to load profile: ${error.message}`);
  }

  if (!data || data.length === 0) {
    return null;
  }

  return data[0];
}
