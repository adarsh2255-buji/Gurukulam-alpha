"use client";

import Link from "next/link";
import { useState } from "react";
import {
  formatTimeDisplay,
  getExamStatusBadgeClass,
} from "@/lib/exams/constants";
import type { StudentAssignedExam } from "@/lib/student/portal";
import { formatDob } from "@/lib/utils/date";

type TabKey = "upcoming" | "completed";

function AttendancePill({ status }: { status: string }) {
  if (status === "Present") {
    return (
      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
        Present
      </span>
    );
  }
  if (status === "Absent") {
    return (
      <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#A90011]">
        Absent
      </span>
    );
  }
  return (
    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
      Not Marked
    </span>
  );
}

export function StudentExamsClient({
  upcomingExams,
  completedExams,
}: {
  upcomingExams: StudentAssignedExam[];
  completedExams: StudentAssignedExam[];
}) {
  const [tab, setTab] = useState<TabKey>("upcoming");
  const activeList = tab === "upcoming" ? upcomingExams : completedExams;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-zinc-100 p-1 sm:inline-grid">
        <button
          type="button"
          onClick={() => setTab("upcoming")}
          className={`min-h-[44px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
            tab === "upcoming"
              ? "bg-white text-[#A90011] shadow-sm"
              : "text-zinc-600 hover:text-zinc-900"
          }`}
        >
          Upcoming ({upcomingExams.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("completed")}
          className={`min-h-[44px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
            tab === "completed"
              ? "bg-white text-[#A90011] shadow-sm"
              : "text-zinc-600 hover:text-zinc-900"
          }`}
        >
          Completed ({completedExams.length})
        </button>
      </div>

      {activeList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
          {tab === "upcoming"
            ? "You have no upcoming examinations assigned."
            : "You have no completed examinations yet."}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {activeList.map((exam) => (
            <article
              key={exam.exam_id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-zinc-950">
                      {exam.title}
                    </h2>
                    <p className="mt-0.5 text-xs font-semibold text-[#A90011]">
                      {exam.subject}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getExamStatusBadgeClass(
                      exam.status
                    )}`}
                  >
                    {exam.status}
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-zinc-50 p-3 text-xs">
                  <div>
                    <dt className="text-zinc-500">Date</dt>
                    <dd className="font-semibold text-zinc-900">
                      {formatDob(exam.exam_date)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-zinc-500">Start Time</dt>
                    <dd className="font-semibold text-zinc-900">
                      {formatTimeDisplay(exam.start_time)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-zinc-500">Duration</dt>
                    <dd className="font-semibold text-zinc-900">
                      {exam.duration_minutes} mins
                    </dd>
                  </div>
                  <div>
                    <dt className="text-zinc-500">Maximum Marks</dt>
                    <dd className="font-semibold text-zinc-900">
                      {exam.total_marks} (Pass {exam.pass_marks})
                    </dd>
                  </div>
                </dl>

                {exam.chapter ? (
                  <p className="mt-3 text-xs text-zinc-700">
                    <strong>Chapter:</strong> {exam.chapter}
                  </p>
                ) : null}

                {exam.topics ? (
                  <p className="mt-1 text-xs text-zinc-600">
                    <strong>Topics:</strong> {exam.topics}
                  </p>
                ) : null}

                {exam.instructions ? (
                  <p className="mt-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
                    <strong>Instructions:</strong> {exam.instructions}
                  </p>
                ) : null}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span>Attendance:</span>
                  <AttendancePill status={exam.participation_status} />
                </div>

                {exam.status === "Results Published" ? (
                  <Link
                    href={`/student/results/${exam.exam_id}`}
                    className="inline-flex min-h-[44px] items-center rounded-xl bg-[#A90011] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8A000E]"
                  >
                    View Result →
                  </Link>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
