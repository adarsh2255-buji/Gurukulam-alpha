export function AnalyticsCalculationNote({
  scope = "student",
}: {
  scope?: "student" | "admin";
}) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
      <h2 className="text-sm font-semibold text-zinc-950">
        How Averages & Attendance Are Calculated
      </h2>
      <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-zinc-600">
        <li>
          <strong>Exam Percentage:</strong>{" "}
          <code>(Obtained Marks ÷ Exam Maximum Marks) × 100</code>, so exams with
          different maximum marks are weighted fairly by percentage.
        </li>
        <li>
          <strong>{scope === "admin" ? "Class & Subject Averages:" : "Overall & Subject Averages:"}</strong>{" "}
          Calculated using <strong>published results</strong> for{" "}
          <strong>attended (Present)</strong> examinations only. Absent
          records, cancelled exams, unheld future exams, and unpublished marks
          are excluded.
        </li>
        <li>
          <strong>Corrected Results:</strong> Whenever published results are
          reopened, corrected, and republished, analytics use the latest
          published marks.
        </li>
        <li>
          <strong>Attendance Percentage:</strong>{" "}
          <code>(Present Exams ÷ Recorded Assigned Exams) × 100</code>,
          excluding cancelled and unheld future examinations.
        </li>
      </ul>
    </section>
  );
}
