"use client";

import { useState } from "react";

export function CopyRegButton({ regCode }: { regCode: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(regCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="min-h-[44px] rounded-xl border border-indigo-200 bg-white px-4 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-50 dark:border-indigo-800 dark:bg-zinc-900 dark:text-indigo-300 dark:hover:bg-indigo-950"
    >
      {copied ? "Copied!" : "Copy Number"}
    </button>
  );
}
