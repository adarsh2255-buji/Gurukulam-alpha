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
      active?: "home" | "exams" | "results" | "profile";
    };

export function PortalNav(props: PortalNavProps) {
  const mode = props.mode ?? "public";
  const active = props.active;

  const linkClass = (isActive: boolean) =>
    isActive
      ? "inline-flex min-h-[44px] items-center rounded-xl bg-white px-3.5 py-2 text-sm font-semibold text-[#A90011] shadow-sm"
      : "inline-flex min-h-[44px] items-center rounded-xl px-3.5 py-2 text-sm font-medium text-white/90 transition-colors hover:bg-white/15 hover:text-white";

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
      <header className="sticky top-0 z-30 border-b border-[#8A000E] bg-[#A90011] text-white shadow-sm">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href={brandHref}
            className="flex min-h-[44px] items-center gap-2.5"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-bold text-[#A90011] shadow-sm">
              G
            </span>
            <div>
              <p className="text-base font-semibold leading-tight tracking-tight text-white">
                Gurukulam
              </p>
              <p className="text-xs text-white/80">{subtitle}</p>
            </div>
          </Link>

          {mode === "admin" ? (
            <>
              <Link
                href="/admin/exams/new"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#A90011] shadow-sm transition-colors hover:bg-[#FDF2F3] md:hidden"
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
                  href="/admin/analytics"
                  className={linkClass(false)}
                >
                  Analytics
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
                    className="ml-1 inline-flex min-h-[44px] items-center rounded-xl border border-white/35 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-white/15"
                  >
                    Sign Out
                  </button>
                </form>
              </nav>
            </>
          ) : mode === "student" ? (
            <>
              <form action={studentLogoutAction} className="md:hidden">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-white/35 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/15"
                >
                  Sign Out
                </button>
              </form>

              <nav className="hidden items-center gap-1.5 md:flex">
                <Link
                  href="/student/dashboard"
                  className={linkClass(active === "home")}
                >
                  Home
                </Link>
                <Link
                  href="/student/exams"
                  className={linkClass(active === "exams")}
                >
                  My Examinations
                </Link>
                <Link
                  href="/student/results"
                  className={linkClass(active === "results")}
                >
                  My Results
                </Link>
                <Link
                  href="/student/profile"
                  className={linkClass(active === "profile")}
                >
                  My Profile
                </Link>
                <form action={studentLogoutAction}>
                  <button
                    type="submit"
                    className="ml-1 inline-flex min-h-[44px] items-center rounded-xl border border-white/35 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-white/15"
                  >
                    Sign Out
                  </button>
                </form>
              </nav>
            </>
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
          className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] md:hidden"
        >
          <div className="grid grid-cols-4">
            <Link
              href="/admin"
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
                active === "home"
                  ? "bg-[#FDF2F3] text-[#A90011]"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              {active === "home" ? (
                <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-[#A90011]" />
              ) : null}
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
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
                active === "exams"
                  ? "bg-[#FDF2F3] text-[#A90011]"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              {active === "exams" ? (
                <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-[#A90011]" />
              ) : null}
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
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
                active === "students"
                  ? "bg-[#FDF2F3] text-[#A90011]"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              {active === "students" ? (
                <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-[#A90011]" />
              ) : null}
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
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
                active === "more"
                  ? "bg-[#FDF2F3] text-[#A90011]"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              {active === "more" ? (
                <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-[#A90011]" />
              ) : null}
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

      {mode === "student" ? (
        <nav
          aria-label="Student mobile navigation"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] md:hidden"
        >
          <div className="grid grid-cols-4">
            <Link
              href="/student/dashboard"
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
                active === "home"
                  ? "bg-[#FDF2F3] text-[#A90011]"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              {active === "home" ? (
                <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-[#A90011]" />
              ) : null}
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
              href="/student/exams"
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
                active === "exams"
                  ? "bg-[#FDF2F3] text-[#A90011]"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              {active === "exams" ? (
                <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-[#A90011]" />
              ) : null}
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
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2Z"
                />
              </svg>
              <span>My Exams</span>
            </Link>

            <Link
              href="/student/results"
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
                active === "results"
                  ? "bg-[#FDF2F3] text-[#A90011]"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              {active === "results" ? (
                <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-[#A90011]" />
              ) : null}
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
                  d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                />
              </svg>
              <span>My Results</span>
            </Link>

            <Link
              href="/student/profile"
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
                active === "profile"
                  ? "bg-[#FDF2F3] text-[#A90011]"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              {active === "profile" ? (
                <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-[#A90011]" />
              ) : null}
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
                  d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
                />
              </svg>
              <span>My Profile</span>
            </Link>
          </div>
        </nav>
      ) : null}
    </>
  );
}
