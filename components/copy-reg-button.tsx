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
      className="min-h-[44px] rounded-xl border border-[#F2C6CB] bg-white px-4 py-2 text-xs font-semibold text-[#A90011] transition-colors hover:bg-[#FDF2F3]"
    >
      {copied ? "Copied!" : "Copy Number"}
    </button>
  );
}
