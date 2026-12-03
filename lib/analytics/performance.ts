import type {
  StudentAssignedExam,
  StudentPublishedResult,
} from "@/lib/student/portal";

export type TrendDirection = "improving" | "declining" | "steady" | "insufficient";

export type PerformanceTrendPoint = {
  examId: string;
  title: string;
  subjectKey: string;
  subjectName: string;
  examType: string;
  examDate: string;
  marksObtained: number;
  totalMarks: number;
  passMarks: number;
  percentage: number;
  passed: boolean;
};

export type SubjectPerformanceSummary = {
  subjectKey: string;
  subjectName: string;
  examCount: number;
  averagePercentage: number;
  highestPercentage: number;
  lowestPercentage: number;
  passCount: number;
  failCount: number;
  needsImprovement: boolean;
  exams: PerformanceTrendPoint[];
};

export type PassFailHistoryItem = {
  examId: string;
  title: string;
  subjectName: string;
  examType: string;
  examDate: string;
  attendanceStatus: "Present" | "Absent";
  marksObtained: number | null;
  totalMarks: number;
  passMarks: number;
  percentage: number | null;
  outcome: "Pass" | "Fail" | "Absent";
};

export type StudentAnalyticsSummary = {
  overallAverage: number | null;
  totalAttendedExams: number;
  attendancePercentage: number | null;
  presentCount: number;
  absentCount: number;
  recordedAttendanceCount: number;
  highestScoreExam: PerformanceTrendPoint | null;
  lowestScoreExam: PerformanceTrendPoint | null;
  passedCount: number;
  failedCount: number;
  trendDirection: TrendDirection;
  trendDelta: number | null;
  subjects: SubjectPerformanceSummary[];
  trendPoints: PerformanceTrendPoint[];
  passFailHistory: PassFailHistoryItem[];
  availableSubjects: { key: string; name: string }[];
  availableExamTypes: string[];
};

export function getTodayIsoDate(): string {
  // Use local calendar date in YYYY-MM-DD format
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function normalizeSubjectKey(raw: string): string {
  return raw.trim().toLowerCase();
}

export function formatSubjectLabel(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "General";
  if (trimmed === trimmed.toLowerCase()) {
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  }
  return trimmed;
}

export function inferExamType(title: string, term?: string | null): string {
  const explicit = term?.trim();
  if (explicit) return explicit;

  const lower = title.toLowerCase();
  if (lower.includes("unit")) return "Unit Test";
  if (lower.includes("mid")) return "Midterm";
  if (lower.includes("model")) return "Model Exam";
  if (lower.includes("final") || lower.includes("annual")) return "Final Exam";
  if (lower.includes("term")) return "Term Exam";
  if (lower.includes("quiz") || lower.includes("test")) return "Test / Quiz";
  return "General";
}

export function computeTrendDelta(
  percentages: number[]
): { direction: TrendDirection; delta: number | null } {
  if (percentages.length < 2) {
    return { direction: "insufficient", delta: null };
  }
  const latest = percentages[percentages.length - 1];
  const previous = percentages[percentages.length - 2];
  const delta = roundOneDecimal(latest - previous);

  if (delta >= 2) return { direction: "improving", delta };
  if (delta <= -2) return { direction: "declining", delta };
  return { direction: "steady", delta };
}

export function computeStudentAnalytics(
  assignedExams: Pick<
    StudentAssignedExam,
    "exam_id" | "status" | "exam_date" | "participation_status"
  >[],
  publishedResults: (Pick<
    StudentPublishedResult,
    | "exam_id"
    | "title"
    | "subject"
    | "exam_date"
    | "total_marks"
    | "pass_marks"
    | "participation_status"
    | "marks_obtained"
    | "passed"
  > & { term?: string | null })[],
  todayIso: string = getTodayIsoDate()
): StudentAnalyticsSummary {
  // Exclude cancelled and uncompleted future exams from attendance calculations
  const eligibleAttendanceExams = assignedExams.filter(
    (e) =>
      e.status !== "Cancelled" &&
      (e.status === "Results Published" ||
        e.status === "Completed" ||
        e.exam_date <= todayIso)
  );

  const presentCount = eligibleAttendanceExams.filter(
    (e) => e.participation_status === "Present"
  ).length;
  const absentCount = eligibleAttendanceExams.filter(
    (e) => e.participation_status === "Absent"
  ).length;
  const recordedAttendanceCount = presentCount + absentCount;
  const attendancePercentage =
    recordedAttendanceCount > 0
      ? roundOneDecimal((presentCount / recordedAttendanceCount) * 100)
      : null;

  // Published results RPC already guarantees status === 'Results Published' and assigned student
  const validPublished = [...publishedResults].sort((a, b) =>
    a.exam_date.localeCompare(b.exam_date)
  );

  const trendPoints: PerformanceTrendPoint[] = [];
  const passFailHistory: PassFailHistoryItem[] = [];

  for (const r of validPublished) {
    const subjectKey = normalizeSubjectKey(r.subject);
    const subjectName = formatSubjectLabel(r.subject);
    const examType = inferExamType(r.title, r.term);

    if (r.participation_status === "Absent") {
      passFailHistory.push({
        examId: r.exam_id,
        title: r.title,
        subjectName,
        examType,
        examDate: r.exam_date,
        attendanceStatus: "Absent",
        marksObtained: null,
        totalMarks: r.total_marks,
        passMarks: r.pass_marks,
        percentage: null,
        outcome: "Absent",
      });
      continue;
    }

    if (
      r.participation_status === "Present" &&
      r.marks_obtained !== null &&
      r.total_marks > 0
    ) {
      const percentage = roundOneDecimal((r.marks_obtained / r.total_marks) * 100);
      const passed = Boolean(r.passed);
      const point: PerformanceTrendPoint = {
        examId: r.exam_id,
        title: r.title,
        subjectKey,
        subjectName,
        examType,
        examDate: r.exam_date,
        marksObtained: r.marks_obtained,
        totalMarks: r.total_marks,
        passMarks: r.pass_marks,
        percentage,
        passed,
      };
      trendPoints.push(point);
      passFailHistory.push({
        examId: r.exam_id,
        title: r.title,
        subjectName,
        examType,
        examDate: r.exam_date,
        attendanceStatus: "Present",
        marksObtained: r.marks_obtained,
        totalMarks: r.total_marks,
        passMarks: r.pass_marks,
        percentage,
        outcome: passed ? "Pass" : "Fail",
      });
    }
  }

  const totalAttendedExams = trendPoints.length;
  const passedCount = trendPoints.filter((p) => p.passed).length;
  const failedCount = trendPoints.filter((p) => !p.passed).length;

  const overallAverage =
    totalAttendedExams > 0
      ? roundOneDecimal(
          trendPoints.reduce((acc, p) => acc + p.percentage, 0) /
            totalAttendedExams
        )
      : null;

  let highestScoreExam: PerformanceTrendPoint | null = null;
  let lowestScoreExam: PerformanceTrendPoint | null = null;
  for (const p of trendPoints) {
    if (
      !highestScoreExam ||
      p.percentage > highestScoreExam.percentage ||
      (p.percentage === highestScoreExam.percentage &&
        p.examDate > highestScoreExam.examDate)
    ) {
      highestScoreExam = p;
    }
    if (
      !lowestScoreExam ||
      p.percentage < lowestScoreExam.percentage ||
      (p.percentage === lowestScoreExam.percentage &&
        p.examDate > lowestScoreExam.examDate)
    ) {
      lowestScoreExam = p;
    }
  }

  const { direction: trendDirection, delta: trendDelta } = computeTrendDelta(
    trendPoints.map((p) => p.percentage)
  );

  // Subject-wise aggregation
  const subjectMap = new Map<
    string,
    { subjectName: string; exams: PerformanceTrendPoint[] }
  >();
  for (const p of trendPoints) {
    const existing = subjectMap.get(p.subjectKey);
    if (existing) {
      existing.exams.push(p);
    } else {
      subjectMap.set(p.subjectKey, { subjectName: p.subjectName, exams: [p] });
    }
  }

  const subjects: SubjectPerformanceSummary[] = Array.from(
    subjectMap.entries()
  )
    .map(([subjectKey, group]) => {
      const avg = roundOneDecimal(
        group.exams.reduce((acc, e) => acc + e.percentage, 0) /
          group.exams.length
      );
      const highest = Math.max(...group.exams.map((e) => e.percentage));
      const lowest = Math.min(...group.exams.map((e) => e.percentage));
      const sPass = group.exams.filter((e) => e.passed).length;
      const sFail = group.exams.filter((e) => !e.passed).length;
      const needsImprovement = avg < 50 || (sFail > 0 && avg < 60);

      return {
        subjectKey,
        subjectName: group.subjectName,
        examCount: group.exams.length,
        averagePercentage: avg,
        highestPercentage: highest,
        lowestPercentage: lowest,
        passCount: sPass,
        failCount: sFail,
        needsImprovement,
        exams: group.exams,
      };
    })
    .sort((a, b) => a.averagePercentage - b.averagePercentage);

  const availableSubjects = subjects
    .map((s) => ({ key: s.subjectKey, name: s.subjectName }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const availableExamTypes = Array.from(
    new Set(trendPoints.map((p) => p.examType))
  ).sort((a, b) => a.localeCompare(b));

  return {
    overallAverage,
    totalAttendedExams,
    attendancePercentage,
    presentCount,
    absentCount,
    recordedAttendanceCount,
    highestScoreExam,
    lowestScoreExam,
    passedCount,
    failedCount,
    trendDirection,
    trendDelta,
    subjects,
    trendPoints,
    passFailHistory: [...passFailHistory].reverse(),
    availableSubjects,
    availableExamTypes,
  };
}

// ---------------- PART B: ADMIN CLASS & STUDENT ANALYTICS ----------------

export type AdminExamRecord = {
  id: string;
  title: string;
  subject: string;
  term: string | null;
  exam_date: string;
  total_marks: number;
  pass_marks: number;
  status: string;
};

export type AdminStudentRecord = {
  id: string;
  student_code: string;
  full_name: string;
  date_of_birth: string;
  approval_status: string;
  is_active: boolean;
};

export type AdminParticipantRecord = {
  exam_id: string;
  student_id: string;
  participation_status: string;
};

export type AdminMarkRecord = {
  exam_id: string;
  student_id: string;
  marks_obtained: number | null;
};

export type ClassTrendPoint = {
  examId: string;
  title: string;
  subjectKey: string;
  subjectName: string;
  examType: string;
  examDate: string;
  averagePercentage: number;
  passPercentage: number;
  attendedCount: number;
  absentCount: number;
};

export type SubjectClassAverage = {
  subjectKey: string;
  subjectName: string;
  examCount: number;
  entryCount: number;
  averagePercentage: number;
  passPercentage: number;
};

export type AttentionStudentItem = {
  studentId: string;
  studentCode: string;
  fullName: string;
  overallAverage: number | null;
  attendancePercentage: number | null;
  failedCount: number;
  absentCount: number;
  reasons: string[];
};

export type AdminStudentAnalyticsItem = {
  student: AdminStudentRecord;
  analytics: StudentAnalyticsSummary;
  attentionReasons: string[];
};

export type AdminClassAnalyticsSummary = {
  totalActiveStudents: number;
  overallClassAverage: number | null;
  latestExam: ClassTrendPoint | null;
  subjectAverages: SubjectClassAverage[];
  classTrend: ClassTrendPoint[];
  availableSubjects: { key: string; name: string }[];
  availableExamTypes: string[];
  studentsNeedingAttention: AttentionStudentItem[];
  studentAnalyticsList: AdminStudentAnalyticsItem[];
};

export function computeAdminClassAnalytics(
  students: AdminStudentRecord[],
  exams: AdminExamRecord[],
  participants: AdminParticipantRecord[],
  marks: AdminMarkRecord[],
  todayIso: string = getTodayIsoDate()
): AdminClassAnalyticsSummary {
  const activeStudents = students.filter(
    (s) => s.approval_status === "approved" && s.is_active
  );

  const examMap = new Map(exams.map((e) => [e.id, e]));
  const markMap = new Map(
    marks.map((m) => [`${m.exam_id}:${m.student_id}`, m.marks_obtained])
  );

  // All published exams (Results Published excludes Cancelled & Scheduled future exams)
  const publishedExams = exams
    .filter((e) => e.status === "Results Published")
    .sort((a, b) => a.exam_date.localeCompare(b.exam_date));

  const classTrend: ClassTrendPoint[] = [];
  const allPublishedPercentages: number[] = [];
  const subjectAgg = new Map<
    string,
    {
      subjectName: string;
      examIds: Set<string>;
      percentages: number[];
      passCount: number;
    }
  >();

  for (const exam of publishedExams) {
    const examParticipants = participants.filter((p) => p.exam_id === exam.id);
    const examPercentages: number[] = [];
    let passCount = 0;
    let absentCount = 0;

    for (const p of examParticipants) {
      if (p.participation_status === "Absent") {
        absentCount += 1;
        continue;
      }
      if (p.participation_status !== "Present") continue;

      const obtained = markMap.get(`${exam.id}:${p.student_id}`) ?? null;
      if (obtained === null || exam.total_marks <= 0) continue;

      const pct = roundOneDecimal((obtained / exam.total_marks) * 100);
      examPercentages.push(pct);
      allPublishedPercentages.push(pct);
      if (obtained >= exam.pass_marks) {
        passCount += 1;
      }

      const sKey = normalizeSubjectKey(exam.subject);
      const sName = formatSubjectLabel(exam.subject);
      const group = subjectAgg.get(sKey) ?? {
        subjectName: sName,
        examIds: new Set<string>(),
        percentages: [],
        passCount: 0,
      };
      group.examIds.add(exam.id);
      group.percentages.push(pct);
      if (obtained >= exam.pass_marks) {
        group.passCount += 1;
      }
      subjectAgg.set(sKey, group);
    }

    if (examPercentages.length > 0) {
      const avgPct = roundOneDecimal(
        examPercentages.reduce((a, b) => a + b, 0) / examPercentages.length
      );
      const passPct = roundOneDecimal(
        (passCount / examPercentages.length) * 100
      );
      classTrend.push({
        examId: exam.id,
        title: exam.title,
        subjectKey: normalizeSubjectKey(exam.subject),
        subjectName: formatSubjectLabel(exam.subject),
        examType: inferExamType(exam.title, exam.term),
        examDate: exam.exam_date,
        averagePercentage: avgPct,
        passPercentage: passPct,
        attendedCount: examPercentages.length,
        absentCount,
      });
    }
  }

  const overallClassAverage =
    allPublishedPercentages.length > 0
      ? roundOneDecimal(
          allPublishedPercentages.reduce((a, b) => a + b, 0) /
            allPublishedPercentages.length
        )
      : null;

  const latestExam =
    classTrend.length > 0 ? classTrend[classTrend.length - 1] : null;

  const subjectAverages: SubjectClassAverage[] = Array.from(
    subjectAgg.entries()
  )
    .map(([subjectKey, g]) => ({
      subjectKey,
      subjectName: g.subjectName,
      examCount: g.examIds.size,
      entryCount: g.percentages.length,
      averagePercentage: roundOneDecimal(
        g.percentages.reduce((a, b) => a + b, 0) / g.percentages.length
      ),
      passPercentage: roundOneDecimal(
        (g.passCount / g.percentages.length) * 100
      ),
    }))
    .sort((a, b) => a.averagePercentage - b.averagePercentage);

  const availableSubjects = subjectAverages
    .map((s) => ({ key: s.subjectKey, name: s.subjectName }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const availableExamTypes = Array.from(
    new Set(classTrend.map((c) => c.examType))
  ).sort((a, b) => a.localeCompare(b));

  // Per-student analytics & Students Needing Attention
  const studentAnalyticsList: AdminStudentAnalyticsItem[] = activeStudents
    .map((student) => {
      const studentParticipants = participants.filter(
        (p) => p.student_id === student.id
      );

      const assignedRows = studentParticipants
        .map((p) => {
          const exam = examMap.get(p.exam_id);
          if (!exam) return null;
          return {
            exam_id: exam.id,
            status: exam.status,
            exam_date: exam.exam_date,
            participation_status: p.participation_status,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const publishedRows = studentParticipants
        .map((p) => {
          const exam = examMap.get(p.exam_id);
          if (!exam || exam.status !== "Results Published") return null;
          const obtained = markMap.get(`${exam.id}:${student.id}`) ?? null;
          return {
            exam_id: exam.id,
            title: exam.title,
            subject: exam.subject,
            term: exam.term,
            exam_date: exam.exam_date,
            total_marks: exam.total_marks,
            pass_marks: exam.pass_marks,
            participation_status: p.participation_status,
            marks_obtained: obtained,
            passed:
              p.participation_status === "Present" &&
              obtained !== null &&
              obtained >= exam.pass_marks,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const analytics = computeStudentAnalytics(
        assignedRows,
        publishedRows,
        todayIso
      );

      const attentionReasons: string[] = [];
      if (analytics.failedCount >= 2) {
        attentionReasons.push(
          `Repeated failures (${analytics.failedCount} exams below pass mark)`
        );
      }
      const recentPercentages = analytics.trendPoints.map((p) => p.percentage);
      const consecutiveDecline =
        recentPercentages.length >= 3 &&
        recentPercentages[recentPercentages.length - 1] <
          recentPercentages[recentPercentages.length - 2] &&
        recentPercentages[recentPercentages.length - 2] <
          recentPercentages[recentPercentages.length - 3];

      if (
        (analytics.trendDirection === "declining" &&
          analytics.trendDelta !== null &&
          analytics.trendDelta <= -5) ||
        consecutiveDecline
      ) {
        const dropText =
          analytics.trendDelta !== null && analytics.trendDelta < 0
            ? `${analytics.trendDelta}%`
            : "across recent exams";
        attentionReasons.push(`Declining recent performance (${dropText})`);
      }
      if (
        analytics.attendancePercentage !== null &&
        analytics.attendancePercentage < 75
      ) {
        attentionReasons.push(
          `Low attendance (${analytics.attendancePercentage}%)`
        );
      }
      if (analytics.absentCount >= 2) {
        attentionReasons.push(`Repeated absences (${analytics.absentCount})`);
      }
      const weakSubjects = analytics.subjects.filter(
        (s) => s.averagePercentage < 45
      );
      if (weakSubjects.length > 0) {
        attentionReasons.push(
          `Low subject average: ${weakSubjects
            .map((s) => `${s.subjectName} (${s.averagePercentage}%)`)
            .join(", ")}`
        );
      }

      return {
        student,
        analytics,
        attentionReasons,
      };
    })
    .sort((a, b) => a.student.student_code.localeCompare(b.student.student_code));

  const studentsNeedingAttention: AttentionStudentItem[] = studentAnalyticsList
    .filter((item) => item.attentionReasons.length > 0)
    .map((item) => ({
      studentId: item.student.id,
      studentCode: item.student.student_code,
      fullName: item.student.full_name,
      overallAverage: item.analytics.overallAverage,
      attendancePercentage: item.analytics.attendancePercentage,
      failedCount: item.analytics.failedCount,
      absentCount: item.analytics.absentCount,
      reasons: item.attentionReasons,
    }));

  return {
    totalActiveStudents: activeStudents.length,
    overallClassAverage,
    latestExam,
    subjectAverages,
    classTrend,
    availableSubjects,
    availableExamTypes,
    studentsNeedingAttention,
    studentAnalyticsList,
  };
}
