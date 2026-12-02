import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin-header";
import { AdminStudentTable } from "@/components/admin-student-table";
import { PortalNav } from "@/components/portal-nav";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

type FilterParam = "all" | "pending" | "approved" | "rejected";

function normalizeFilter(raw?: string): FilterParam {
  if (raw === "pending" || raw === "approved" || raw === "rejected") {
    return raw;
  }
  return "all";
}

async function AdminStudentsContent({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const params = await searchParams;
  const initialFilter = normalizeFilter(params.filter);

  const supabase = await createClient();
  const { data: students, error } = await supabase
    .from("students")
    .select(
      "id, student_code, full_name, date_of_birth, approval_status, approved_at, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load students: ${error.message}`);
  }

  const rows = students ?? [];
  const pendingCount = rows.filter(
    (s) => s.approval_status === "pending"
  ).length;
  const approvedCount = rows.filter(
    (s) => s.approval_status === "approved"
  ).length;
  const rejectedCount = rows.filter(
    (s) => s.approval_status === "rejected"
  ).length;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <AdminHeader
        adminEmail={admin.email}
        title="Students & Approvals"
        subtitle="Review student registrations, approve GKM accounts, and search students."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Total
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            {rows.length}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/30">
          <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
            Pending
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-950 dark:text-amber-100">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
            Approved
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-950 dark:text-emerald-100">
            {approvedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-red-200 bg-red-50/70 p-4 dark:border-red-900/60 dark:bg-red-950/30">
          <p className="text-xs font-medium text-red-800 dark:text-red-300">
            Rejected
          </p>
          <p className="mt-1 text-2xl font-bold text-red-950 dark:text-red-100">
            {rejectedCount}
          </p>
        </div>
      </div>

      <AdminStudentTable students={rows} initialFilter={initialFilter} />
    </div>
  );
}

export default function AdminStudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50 dark:bg-zinc-950">
      <PortalNav mode="admin" active="students" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
              Loading students...
            </div>
          }
        >
          <AdminStudentsContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
