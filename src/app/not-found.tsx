import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f4f5f7] px-6 text-center text-[#111319]">
      <p className="mb-3 text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[#b78d37]">
        404
      </p>
      <h1 className="mb-3 text-[2rem] font-bold tracking-[-0.02em]">
        Page not found
      </h1>
      <p className="mb-7 max-w-[420px] text-[0.92rem] text-[#5d6470]">
        The page or template you are looking for does not exist or may have been
        moved.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-md bg-[#0f1218] px-5 py-2.5 text-[0.85rem] font-semibold text-white transition-colors hover:bg-[#1c212c]"
        >
          Back to home
        </Link>
        <Link
          href="/preview"
          className="rounded-md border border-[#d7dbe2] bg-white px-5 py-2.5 text-[0.85rem] font-semibold text-[#111319] transition-colors hover:bg-[#f9fafb]"
        >
          View templates
        </Link>
      </div>
    </main>
  );
}
