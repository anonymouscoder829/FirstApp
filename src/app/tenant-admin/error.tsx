"use client";

import Link from "next/link";

export default function TenantAdminError({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f6f7f9] px-6 text-center text-[#111827]">
      <h1 className="mb-2 text-[22px] font-bold">
        Something went wrong loading your studio
      </h1>
      <p className="mb-6 max-w-[400px] text-[14px] text-[#6b7280]">
        Try reloading this view. Your saved updates are safe.
      </p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="cursor-pointer rounded-md bg-[#111827] px-4 py-2 text-[13.5px] font-medium text-white hover:bg-[#1f2937]"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-md border border-[#d1d5db] bg-white px-4 py-2 text-[13.5px] font-medium text-[#111827] hover:bg-[#f9fafb]"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
