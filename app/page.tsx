import Link from "next/link";
import { PortalNav } from "@/components/portal-nav";
import { StudentRegisterForm } from "@/components/student-register-form";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <PortalNav active="register" />

      <main className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-6 sm:px-6 md:grid-cols-5 md:gap-8 md:py-12">
        <section className="order-2 space-y-6 md:order-1 md:col-span-2">
          <div className="space-y-3">
            <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              Student Admission & Exam Portal
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Welcome to Gurukulam
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Register as a new student to receive your unique Gurukulam
              registration number (starting with{" "}
              <code className="rounded bg-zinc-200/70 px-1 py-0.5 font-mono text-xs dark:bg-zinc-800">
                GKM01
              </code>
              ). Once an administrator approves your registration, you can log
              in to view your exam marks.
            </p>
          </div>

          <ol className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 text-sm dark:border-zinc-800 dark:bg-zinc-900">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                1
              </span>
              <span className="text-zinc-700 dark:text-zinc-300">
                Enter your full name and date of birth.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                2
              </span>
              <span className="text-zinc-700 dark:text-zinc-300">
                Save or screenshot your generated{" "}
                <strong className="font-semibold">GKM</strong> registration
                number.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                3
              </span>
              <span className="text-zinc-700 dark:text-zinc-300">
                Wait for admin approval, then sign in via{" "}
                <Link
                  href="/student/login"
                  className="font-medium text-indigo-600 underline-offset-2 hover:underline dark:text-indigo-400"
                >
                  Student Login
                </Link>
                .
              </span>
            </li>
          </ol>
        </section>

        <section className="order-1 md:order-2 md:col-span-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
              Student Registration
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Enter your details below to generate your registration number.
            </p>

            <div className="mt-6">
              <StudentRegisterForm />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-5 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              <span>Already approved?</span>
              <Link
                href="/student/login"
                className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                Go to Student Login →
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
