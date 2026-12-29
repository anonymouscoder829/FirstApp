"use client";

import Link from "next/link";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f4f5f7] px-6 text-center text-[#111319]">
      <p className="mb-2 text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[#b42318]">
        Unexpected error
      </p>
      <h1 className="mb-2 text-[1.6rem] font-bold">
        Something went wrong in Superadmin
      </h1>
      <p className="mb-6 max-w-[420px] text-[0.88rem] text-[#5d6470]">
        Try reloading this view. Your other saved data has not been lost.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="cursor-pointer rounded-lg bg-[#0f1218] px-5 py-2.5 text-[0.84rem] font-semibold text-white hover:bg-[#1e2430]"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-lg border border-[#d6dae2] bg-white px-5 py-2.5 text-[0.84rem] font-semibold text-[#111319] hover:bg-[#f9fafb]"
        >
          Back to site
        </Link>
      </div>
    </main>
  );
}
