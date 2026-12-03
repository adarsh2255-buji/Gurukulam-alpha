import { redirect } from "next/navigation";
import { Suspense } from "react";
import { studentLogoutAction } from "@/app/actions/student";
import { PortalNav } from "@/components/portal-nav";
import { getAuthenticatedStudent } from "@/lib/auth/student-session";
import { fetchStudentProfileDetails } from "@/lib/student/portal";
import { formatDob } from "@/lib/utils/date";

function formatDateTime(iso: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

async function StudentProfileContent() {
  const student = await getAuthenticatedStudent();
  if (!student) {
    redirect("/student/login");
  }

  const profile = await fetchStudentProfileDetails(student);
  if (!profile) {
    redirect("/student/login");
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <div className="border-b border-zinc-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-950">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Your personal, parent contact, and Gurukulam account details.
        </p>
      </div>

      {/* Personal Details */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-semibold text-zinc-950">
          Personal Details
        </h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-3">
            <dt className="text-zinc-500">Full Name</dt>
            <dd className="font-semibold text-zinc-950">{profile.full_name}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-3">
            <dt className="text-zinc-500">Registration Number</dt>
            <dd className="rounded-md border border-[#F2C6CB] bg-[#FDF2F3] px-2.5 py-0.5 font-mono font-bold text-[#A90011]">
              {profile.student_code}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-3">
            <dt className="text-zinc-500">Date of Birth</dt>
            <dd className="font-semibold text-zinc-950">
              {formatDob(profile.date_of_birth)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-3">
            <dt className="text-zinc-500">Email</dt>
            <dd className="text-right font-medium text-zinc-900">
              {profile.email ?? "Not provided"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-zinc-500">Grade / Class</dt>
            <dd className="font-medium text-zinc-900">
              {profile.grade_level ?? "Not provided"}
            </dd>
          </div>
        </dl>
      </section>

      {/* Parent Contact */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-semibold text-zinc-950">
          Parent / Guardian Contact
        </h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-3">
            <dt className="text-zinc-500">Parent Name</dt>
            <dd className="font-medium text-zinc-900">
              {profile.parent_name ?? "Not provided"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-zinc-500">Parent Contact</dt>
            <dd className="font-medium text-zinc-900">
              {profile.parent_contact ?? "Not provided"}
            </dd>
          </div>
        </dl>
      </section>

      {/* Account Information */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-semibold text-zinc-950">
          Account Information
        </h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-3">
            <dt className="text-zinc-500">Approval Status</dt>
            <dd className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-emerald-800">
              {profile.approval_status}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-3">
            <dt className="text-zinc-500">Account Status</dt>
            <dd className="font-semibold text-zinc-900">
              {profile.is_active ? "Active" : "Inactive"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-3">
            <dt className="text-zinc-500">Registered On</dt>
            <dd className="font-medium text-zinc-900">
              {formatDateTime(profile.created_at)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-zinc-500">Approved On</dt>
            <dd className="font-medium text-zinc-900">
              {formatDateTime(profile.approved_at)}
            </dd>
          </div>
        </dl>

        <p className="mt-4 rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] px-3.5 py-2.5 text-xs text-[#7A000C]">
          Profile, registration number, attendance, and mark records are managed
          by your institution administrator and cannot be modified here.
        </p>

        <form action={studentLogoutAction} className="mt-5">
          <button
            type="submit"
            className="min-h-[48px] w-full rounded-xl bg-[#A90011] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8A000E]"
          >
            Sign Out
          </button>
        </form>
      </section>
    </div>
  );
}

export default function StudentProfilePage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50">
      <PortalNav mode="student" active="profile" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-3xl rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
              Loading your profile...
            </div>
          }
        >
          <StudentProfileContent />
        </Suspense>
      </main>
    </div>
  );
}
