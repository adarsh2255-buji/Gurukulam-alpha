export type ReviewStatus = "Draft" | "Ready for Review" | "Published";

export type ResultParticipantInput = {
  participantId: string;
  studentId: string;
  studentCode: string;
  fullName: string;
  attendanceStatus: "Assigned" | "Present" | "Absent";
  marksObtained: number | null;
};

export type StudentResultRow = ResultParticipantInput & {
  outcome: "Pass" | "Fail" | "Absent" | "Incomplete";
};

export type ValidationIssue = {
  category: "exam" | "attendance" | "marks";
  message: string;
};

export type ExamReviewEvaluation = {
  rows: StudentResultRow[];
  issues: ValidationIssue[];
  reviewStatus: ReviewStatus;
  canPublish: boolean;
  summary: {
    totalAssigned: number;
    presentCount: number;
    absentCount: number;
    notMarkedCount: number;
    enteredCount: number;
    passCount: number;
    failCount: number;
    classAverage: number | null;
    highestMark: number | null;
    lowestMark: number | null;
  };
};

export function evaluateExamResults(
  exam: {
    status: string;
    totalMarks: number;
    passMarks: number;
  },
  participants: ResultParticipantInput[]
): ExamReviewEvaluation {
  const issues: ValidationIssue[] = [];

  if (exam.status === "Cancelled") {
    issues.push({
      category: "exam",
      message: "Cancelled examinations cannot have results published.",
    });
  }

  if (participants.length === 0) {
    issues.push({
      category: "exam",
      message: "At least one assigned student is required before publishing.",
    });
  }

  const notMarkedList: string[] = [];
  const missingMarksList: string[] = [];
  const invalidMarksList: string[] = [];
  const absentWithMarksList: string[] = [];

  const presentMarks: number[] = [];
  let presentCount = 0;
  let absentCount = 0;
  let notMarkedCount = 0;
  let enteredCount = 0;
  let passCount = 0;
  let failCount = 0;

  const rows: StudentResultRow[] = participants.map((p) => {
    const label = `${p.studentCode} (${p.fullName})`;

    if (p.attendanceStatus === "Assigned") {
      notMarkedCount += 1;
      notMarkedList.push(label);
      return { ...p, outcome: "Incomplete" };
    }

    if (p.attendanceStatus === "Absent") {
      absentCount += 1;
      if (p.marksObtained !== null) {
        absentWithMarksList.push(label);
      }
      return { ...p, outcome: "Absent" };
    }

    // Present student
    presentCount += 1;
    if (p.marksObtained === null) {
      missingMarksList.push(label);
      return { ...p, outcome: "Incomplete" };
    }

    if (
      !Number.isFinite(p.marksObtained) ||
      p.marksObtained < 0 ||
      p.marksObtained > exam.totalMarks
    ) {
      invalidMarksList.push(label);
      return { ...p, outcome: "Incomplete" };
    }

    enteredCount += 1;
    presentMarks.push(p.marksObtained);
    const passed = p.marksObtained >= exam.passMarks;
    if (passed) {
      passCount += 1;
    } else {
      failCount += 1;
    }

    return {
      ...p,
      outcome: passed ? "Pass" : "Fail",
    };
  });

  if (notMarkedList.length > 0) {
    issues.push({
      category: "attendance",
      message: `Attendance not recorded for ${notMarkedList.length} student(s): ${notMarkedList.join(", ")}.`,
    });
  }

  if (missingMarksList.length > 0) {
    issues.push({
      category: "marks",
      message: `Marks not entered for ${missingMarksList.length} present student(s): ${missingMarksList.join(", ")}.`,
    });
  }

  if (invalidMarksList.length > 0) {
    issues.push({
      category: "marks",
      message: `Marks must be between 0 and ${exam.totalMarks} for: ${invalidMarksList.join(", ")}.`,
    });
  }

  if (absentWithMarksList.length > 0) {
    issues.push({
      category: "marks",
      message: `Absent students must not have marks entered: ${absentWithMarksList.join(", ")}.`,
    });
  }

  const classAverage =
    presentMarks.length > 0
      ? Number(
          (
            presentMarks.reduce((acc, m) => acc + m, 0) / presentMarks.length
          ).toFixed(2)
        )
      : null;
  const highestMark =
    presentMarks.length > 0 ? Math.max(...presentMarks) : null;
  const lowestMark =
    presentMarks.length > 0 ? Math.min(...presentMarks) : null;

  const canPublish = issues.length === 0 && exam.status !== "Results Published";
  const reviewStatus: ReviewStatus =
    exam.status === "Results Published"
      ? "Published"
      : issues.length === 0
        ? "Ready for Review"
        : "Draft";

  return {
    rows,
    issues,
    reviewStatus,
    canPublish,
    summary: {
      totalAssigned: participants.length,
      presentCount,
      absentCount,
      notMarkedCount,
      enteredCount,
      passCount,
      failCount,
      classAverage,
      highestMark,
      lowestMark,
    },
  };
}
