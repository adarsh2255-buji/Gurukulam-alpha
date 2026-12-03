import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PortalNav } from "@/components/portal-nav";
import { getAuthenticatedStudent } from "@/lib/auth/student-session";
import {
  computeExamPercentage,
  fetchStudentPublishedResults,
} from "@/lib/student/portal";
import { formatDob } from "@/lib/utils/date";

async function StudentResultsContent() {
  const student = await getAuthenticatedStudent();
  if (!student) {
    redirect("/student/login");
  }

  const publishedResults = await fetchStudentPublishedResults(student);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <div className="border-b border-zinc-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-950">
          My Results
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Only published examination results assigned to {student.student_code}{" "}
          are displayed here.
        </p>
      </div>

      {publishedResults.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center shadow-sm">
          <p className="text-base font-semibold text-zinc-900">
            No published results yet
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Draft and unpublished examination marks remain hidden until an
            administrator publishes the results.
          </p>
          <Link
            href="/student/exams"
            className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[#A90011] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8A000E]"
          >
            View My Examinations →
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {publishedResults.map((item) => {
            const isAbsent = item.participation_status === "Absent";
            const pct = isAbsent
              ? null
              : computeExamPercentage(item.marks_obtained, item.total_marks);
            const badgeClass = isAbsent
              ? "bg-zinc-200 text-zinc-700"
              : item.passed
                ? "bg-emerald-600 text-white"
                : "bg-[#A90011] text-white";
            const badgeText = isAbsent
              ? "Absent"
              : item.passed
                ? "Pass"
                : "Fail";

            return (
              <article
                key={item.exam_id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-bold text-zinc-950">
                        {item.title}
                      </h2>
                      <p className="mt-0.5 text-xs font-semibold text-[#A90011]">
                        {item.subject}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        Exam Date: {formatDob(item.exam_date)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${badgeClass}`}
                    >
                      {badgeText}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-zinc-50 p-3 text-center">
                    <div>
                      <p className="text-[11px] font-medium text-zinc-500">
                        Obtained
                      </p>
                      <p className="mt-0.5 text-base font-bold text-zinc-950">
                        {isAbsent
                          ? "Absent"
                          : item.marks_obtained !== null
                            ? item.marks_obtained
                            : "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-zinc-500">
                        Max Marks
                      </p>
                      <p className="mt-0.5 text-base font-bold text-zinc-950">
                        {item.total_marks}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-zinc-500">
                        Percentage
                      </p>
                      <p className="mt-0.5 text-base font-bold text-[#A90011]">
                        {pct !== null ? `${pct}%` : "—"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                  <span className="text-xs text-zinc-500">
                    Pass Mark: {item.pass_marks}
                  </span>
                  <Link
                    href={`/student/results/${item.exam_id}`}
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] px-4 py-2 text-xs font-semibold text-[#A90011] transition-colors hover:bg-[#F9DDE0]"
                  >
                    Result Details →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function StudentResultsPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50">
      <PortalNav mode="student" active="results" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
              Loading published results...
            </div>
          }
        >
          <StudentResultsContent />
        </Suspense>
      </main>
    </div>
  );
}
