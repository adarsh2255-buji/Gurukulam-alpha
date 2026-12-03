"use client";

import { useState } from "react";
import { EXAM_STATUSES, type ExamStatus } from "@/lib/exams/constants";

export type ExamFormInitialValues = {
  title?: string;
  subject?: string;
  examDate?: string;
  startTime?: string;
  durationMinutes?: number;
  totalMarks?: number;
  passMarks?: number;
  chapter?: string;
  topics?: string;
  instructions?: string;
  status?: ExamStatus;
};

export function ExamFormFields({
  defaults,
}: {
  defaults?: ExamFormInitialValues;
}) {
  const [totalMarks, setTotalMarks] = useState<string>(
    defaults?.totalMarks !== undefined ? String(defaults.totalMarks) : "100"
  );
  const [passMarks, setPassMarks] = useState<string>(
    defaults?.passMarks !== undefined ? String(defaults.passMarks) : "40"
  );

  const totalNum = Number(totalMarks);
  const passNum = Number(passMarks);
  const marksMismatch =
    totalMarks !== "" &&
    passMarks !== "" &&
    Number.isFinite(totalNum) &&
    Number.isFinite(passNum) &&
    (totalNum <= 0 || passNum < 0 || passNum > totalNum);

  const inputClass =
    "mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#A90011] focus:outline-none focus:ring-2 focus:ring-[#A90011]/20 sm:text-sm";

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-1">
        <label
          htmlFor="title"
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Exam Name *
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          defaultValue={defaults?.title ?? ""}
          placeholder="e.g. Unit Test 1"
          className={inputClass}
        />
      </div>

      <div className="sm:col-span-1">
        <label
          htmlFor="subject"
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Subject *
        </label>
        <input
          id="subject"
          name="subject"
          type="text"
          required
          defaultValue={defaults?.subject ?? ""}
          placeholder="e.g. Mathematics"
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="examDate"
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Exam Date *
        </label>
        <input
          id="examDate"
          name="examDate"
          type="date"
          required
          defaultValue={defaults?.examDate ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="startTime"
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Start Time *
        </label>
        <input
          id="startTime"
          name="startTime"
          type="time"
          required
          defaultValue={defaults?.startTime?.slice(0, 5) ?? "09:30"}
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="durationMinutes"
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Duration (Minutes) *
        </label>
        <input
          id="durationMinutes"
          name="durationMinutes"
          type="number"
          min={1}
          step={1}
          required
          defaultValue={defaults?.durationMinutes ?? 90}
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="status"
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Examination Status *
        </label>
        <select
          id="status"
          name="status"
          defaultValue={defaults?.status ?? "Scheduled"}
          className={inputClass}
        >
          {EXAM_STATUSES.map((status) => (
            <option
              key={status}
              value={status}
              disabled={
                status === "Results Published" &&
                defaults?.status !== "Results Published"
              }
            >
              {status}
              {status === "Results Published" &&
              defaults?.status !== "Results Published"
                ? " (Use Review Results)"
                : ""}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="totalMarks"
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Total / Maximum Marks *
        </label>
        <input
          id="totalMarks"
          name="totalMarks"
          type="number"
          min={1}
          step="0.01"
          required
          value={totalMarks}
          onChange={(e) => setTotalMarks(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="passMarks"
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Pass Marks *
        </label>
        <input
          id="passMarks"
          name="passMarks"
          type="number"
          min={0}
          step="0.01"
          required
          value={passMarks}
          onChange={(e) => setPassMarks(e.target.value)}
          className={inputClass}
        />
        {marksMismatch ? (
          <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
            Pass marks must be between 0 and total marks ({totalMarks}).
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="chapter"
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Chapter
        </label>
        <input
          id="chapter"
          name="chapter"
          type="text"
          defaultValue={defaults?.chapter ?? ""}
          placeholder="e.g. Chapter 3: Quadratic Equations"
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="topics"
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Topics
        </label>
        <input
          id="topics"
          name="topics"
          type="text"
          defaultValue={defaults?.topics ?? ""}
          placeholder="e.g. Factorization, Discriminant, Word problems"
          className={inputClass}
        />
      </div>

      <div className="sm:col-span-2">
        <label
          htmlFor="instructions"
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          Instructions
        </label>
        <textarea
          id="instructions"
          name="instructions"
          rows={3}
          defaultValue={defaults?.instructions ?? ""}
          placeholder="Enter exam rules, allowed materials, or reporting time instructions..."
          className={inputClass}
        />
      </div>
    </div>
  );
}
