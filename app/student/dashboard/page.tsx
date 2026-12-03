import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PortalNav } from "@/components/portal-nav";
import { getAuthenticatedStudent } from "@/lib/auth/student-session";
import { createClient } from "@/lib/supabase/server";
import { formatDob } from "@/lib/utils/date";

async function StudentDashboardContent() {
  const student = await getAuthenticatedStudent();
  if (!student) {
    redirect("/student/login");
  }

  const supabase = await createClient();
  const { data: results, error } = await supabase.rpc(
    "get_student_published_results",
    {
      p_student_code: student.student_code,
      p_date_of_birth: student.date_of_birth,
    }
  );

  if (error) {
    throw new Error(`Failed to load published results: ${error.message}`);
  }

  const publishedResults = results ?? [];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <span className="rounded-md border border-[#F2C6CB] bg-[#FDF2F3] px-2.5 py-1 font-mono text-sm font-bold text-[#A90011]">
            {student.student_code}
          </span>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            Approved
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold text-zinc-950">
          Welcome, {student.full_name}
        </h1>
        <p className="mt-0.5 text-sm text-zinc-500">
          Date of Birth: {formatDob(student.date_of_birth)}
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-zinc-950">
          Published Exam Results
        </h2>

        {publishedResults.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-zinc-600">
              No published results available yet. Only examinations assigned to
              you with status <strong>Results Published</strong> appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {publishedResults.map((item) => {
              const isAbsent = item.participation_status === "Absent";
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
                <div
                  key={item.exam_id}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-zinc-950">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-zinc-600">
                        {item.subject} · {formatDob(item.exam_date)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${badgeClass}`}
                    >
                      {badgeText}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50 px-3.5 py-3">
                    <span className="text-xs font-medium text-zinc-500">
                      Marks Obtained
                    </span>
                    <span className="text-lg font-bold text-zinc-950">
                      {isAbsent
                        ? "Absent"
                        : item.marks_obtained !== null
                          ? `${item.marks_obtained} / ${item.total_marks}`
                          : "-"}
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs text-zinc-500">
                    Pass Mark: {item.pass_marks} · Attendance:{" "}
                    {item.participation_status}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function StudentDashboardPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50">
      <PortalNav mode="student" active="dashboard" />
      <main className="px-4 py-6 sm:px-6 md:py-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-4xl rounded-2xl border border-zinc-200 bg-white p-8 text-sm text-zinc-500">
              Loading student dashboard...
            </div>
          }
        >
          <StudentDashboardContent />
        </Suspense>
      </main>
    </div>
  );
}
