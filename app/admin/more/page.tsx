import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { adminLogoutAction } from "@/app/actions/admin";
import { AdminHeader } from "@/components/admin-header";
import { PortalNav } from "@/components/portal-nav";
import { getCurrentAdmin } from "@/lib/auth/admin";

async function AdminMoreContent() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const menuItems = [
    {
      href: "/admin/analytics",
      title: "Performance Analytics",
      description: "Class averages, trends, and students needing attention",
    },
    {
      href: "/admin/exams/new",
      title: "Create New Examination",
      description: "Schedule an exam and assign approved students",
    },
    {
      href: "/admin/exams",
      title: "All Examinations",
      description: "Open exams for attendance, marks entry, or editing",
    },
    {
      href: "/admin/students",
      title: "Student Approvals",
      description: "Approve, reject, or review GKM registrations",
    },
    {
      href: "/",
      title: "Student Registration Page",
      description: "Open the public GKM student registration form",
    },
    {
      href: "/student/login",
      title: "Student Login Page",
      description: "Open the student portal sign-in page",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <AdminHeader adminEmail={admin.email} title="More & Account" />

      <div className="divide-y divide-zinc-100 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex min-h-[60px] items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
          >
            <div>
              <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                {item.title}
              </p>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                {item.description}
              </p>
            </div>
            <span className="text-zinc-400">→</span>
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Signed-In Administrator
        </p>
        <p className="mt-1 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
          {admin.email}
        </p>

        <form action={adminLogoutAction} className="mt-4">
          <button
            type="submit"
            className="min-h-[48px] w-full rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            Sign Out
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminMorePage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-50 dark:bg-zinc-950">
      <PortalNav mode="admin" active="more" />
      <main className="px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
              Loading menu...
            </div>
          }
        >
          <AdminMoreContent />
        </Suspense>
      </main>
    </div>
  );
}
