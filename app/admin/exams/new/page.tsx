import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin-header";
import { CreateExamForm } from "@/components/create-exam-form";
import { PortalNav } from "@/components/portal-nav";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

async function NewExamContent() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const supabase = await createClient();
  const { data: students, error } = await supabase
    .from("students")
    .select("id, student_code, full_name, date_of_birth")
    .eq("approval_status", "approved")
    .eq("is_active", true)
    .order("student_code", { ascending: true });

  if (error) {
    throw new Error(`Failed to load approved students: ${error.message}`);
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <AdminHeader
        adminEmail={admin.email}
        title="Create Examination"
        subtitle="Enter exam details and assign approved, active students."
      />

      <CreateExamForm students={students ?? []} />
    </div>
  );
}

export default function NewExamPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50 dark:bg-zinc-950">
      <PortalNav mode="admin" active="exams" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-white p-8 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
              Loading exam creation form...
            </div>
          }
        >
          <NewExamContent />
        </Suspense>
      </main>
    </div>
  );
}
