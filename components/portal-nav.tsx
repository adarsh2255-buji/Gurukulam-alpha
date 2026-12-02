import Link from "next/link";
import { adminLogoutAction } from "@/app/actions/admin";
import { studentLogoutAction } from "@/app/actions/student";

type PortalNavProps =
  | {
      mode?: "public";
      active?: "register" | "student-login" | "admin";
    }
  | {
      mode: "admin";
      active?: "home" | "exams" | "students" | "more";
    }
  | {
      mode: "student";
      active?: "dashboard";
    };

export function PortalNav(props: PortalNavProps) {
  const mode = props.mode ?? "public";
  const active = props.active;

  const linkClass = (isActive: boolean) =>
    isActive
      ? "inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white"
      : "inline-flex min-h-[44px] items-center rounded-xl px-3.5 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white";

  const brandHref =
    mode === "admin"
      ? "/admin"
      : mode === "student"
        ? "/student/dashboard"
        : "/";

  const subtitle =
    mode === "admin"
      ? "Admin Portal"
      : mode === "student"
        ? "Student Portal"
        : "Exam Mark Tracking System";

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href={brandHref} className="flex min-h-[44px] items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
              G
            </span>
            <div>
              <p className="text-base font-semibold leading-tight tracking-tight text-zinc-950 dark:text-zinc-50">
                Gurukulam
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {subtitle}
              </p>
            </div>
          </Link>

          {mode === "admin" ? (
            <>
              <Link
                href="/admin/exams/new"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 md:hidden"
              >
                + New Exam
              </Link>

              <nav className="hidden items-center gap-1.5 md:flex">
                <Link href="/admin" className={linkClass(active === "home")}>
                  Home
                </Link>
                <Link
                  href="/admin/exams"
                  className={linkClass(active === "exams")}
                >
                  Exams
                </Link>
                <Link
                  href="/admin/students"
                  className={linkClass(active === "students")}
                >
                  Students
                </Link>
                <Link
                  href="/admin/more"
                  className={linkClass(active === "more")}
                >
                  More
                </Link>
                <form action={adminLogoutAction}>
                  <button
                    type="submit"
                    className="ml-1 inline-flex min-h-[44px] items-center rounded-xl border border-zinc-300 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    Sign Out
                  </button>
                </form>
              </nav>
            </>
          ) : mode === "student" ? (
            <nav className="flex items-center gap-2">
              <Link
                href="/student/dashboard"
                className={linkClass(active === "dashboard")}
              >
                Dashboard
              </Link>
              <form action={studentLogoutAction}>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-zinc-300 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  Sign Out
                </button>
              </form>
            </nav>
          ) : (
            <nav className="flex flex-wrap items-center gap-1.5">
              <Link href="/" className={linkClass(active === "register")}>
                Register
              </Link>
              <Link
                href="/student/login"
                className={linkClass(active === "student-login")}
              >
                Student
              </Link>
              <Link href="/admin" className={linkClass(active === "admin")}>
                Admin
              </Link>
            </nav>
          )}
        </div>
      </header>

      {mode === "admin" ? (
        <nav
          aria-label="Admin mobile navigation"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden dark:border-zinc-800 dark:bg-zinc-950/95"
        >
          <div className="grid grid-cols-4">
            <Link
              href="/admin"
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
                active === "home"
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z"
                />
              </svg>
              <span>Home</span>
            </Link>

            <Link
              href="/admin/exams"
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
                active === "exams"
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 7h6m-6 4h4"
                />
              </svg>
              <span>Exams</span>
            </Link>

            <Link
              href="/admin/students"
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
                active === "students"
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm14 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
                />
              </svg>
              <span>Students</span>
            </Link>

            <Link
              href="/admin/more"
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
                active === "more"
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="12" cy="5" r="1.5" fill="currentColor" />
                <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                <circle cx="12" cy="19" r="1.5" fill="currentColor" />
              </svg>
              <span>More</span>
            </Link>
          </div>
        </nav>
      ) : null}
    </>
  );
}
