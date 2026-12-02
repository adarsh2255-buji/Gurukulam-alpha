export const EXAM_STATUSES = [
  "Scheduled",
  "Ongoing",
  "Completed",
  "Results Published",
  "Cancelled",
] as const;

export type ExamStatus = (typeof EXAM_STATUSES)[number];

export function isExamStatus(value: string): value is ExamStatus {
  return (EXAM_STATUSES as readonly string[]).includes(value);
}

export function getExamStatusBadgeClass(status: string): string {
  switch (status) {
    case "Scheduled":
      return "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300";
    case "Ongoing":
      return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
    case "Completed":
      return "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300";
    case "Results Published":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300";
    case "Cancelled":
      return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300";
    default:
      return "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";
  }
}

export function formatTimeDisplay(timeStr: string | null | undefined): string {
  if (!timeStr) return "-";
  const match = /^(\d{2}):(\d{2})/.exec(timeStr);
  if (!match) return timeStr;
  const hour24 = Number(match[1]);
  const minute = match[2];
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${minute} ${period}`;
}

export type ParsedExamPayload = {
  title: string;
  subject: string;
  examDate: string;
  startTime: string;
  durationMinutes: number;
  totalMarks: number;
  passMarks: number;
  chapter: string;
  topics: string;
  instructions: string;
  status: ExamStatus;
};

export function parseAndValidateExamFormData(
  formData: FormData
): { ok: true; data: ParsedExamPayload } | { ok: false; error: string } {
  const title = String(formData.get("title") ?? "").trim();
  const subject = String(formData.get("subject") ?? "").trim();
  const examDate = String(formData.get("examDate") ?? "").trim();
  const startTime = String(formData.get("startTime") ?? "").trim();
  const durationMinutes = Number(formData.get("durationMinutes"));
  const totalMarks = Number(formData.get("totalMarks"));
  const passMarks = Number(formData.get("passMarks"));
  const chapter = String(formData.get("chapter") ?? "").trim();
  const topics = String(formData.get("topics") ?? "").trim();
  const instructions = String(formData.get("instructions") ?? "").trim();
  const rawStatus = String(formData.get("status") ?? "Scheduled").trim();

  if (!title) {
    return { ok: false, error: "Exam name is required." };
  }
  if (!subject) {
    return { ok: false, error: "Subject is required." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(examDate)) {
    return { ok: false, error: "Please provide a valid exam date." };
  }
  if (!/^\d{2}:\d{2}(:\d{2})?$/.test(startTime)) {
    return { ok: false, error: "Please provide a valid start time." };
  }
  if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
    return {
      ok: false,
      error: "Duration must be a whole number greater than 0 minutes.",
    };
  }
  if (!Number.isFinite(totalMarks) || totalMarks <= 0) {
    return {
      ok: false,
      error: "Total (maximum) marks must be greater than 0.",
    };
  }
  if (!Number.isFinite(passMarks) || passMarks < 0) {
    return { ok: false, error: "Pass marks must be 0 or greater." };
  }
  if (passMarks > totalMarks) {
    return {
      ok: false,
      error: "Pass marks cannot be greater than total (maximum) marks.",
    };
  }
  if (!isExamStatus(rawStatus)) {
    return { ok: false, error: "Invalid examination status selected." };
  }

  return {
    ok: true,
    data: {
      title,
      subject,
      examDate,
      startTime: startTime.slice(0, 5),
      durationMinutes,
      totalMarks,
      passMarks,
      chapter,
      topics,
      instructions,
      status: rawStatus,
    },
  };
}
