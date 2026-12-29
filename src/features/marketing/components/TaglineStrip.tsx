export function TaglineStrip() {
  return (
    <div className="border-y border-[#eceef2] bg-[#fafafa] py-4">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center justify-between gap-3 px-5 text-[13px] text-[#525866] sm:flex-row sm:px-8">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span className="font-medium text-[#111827]">Bakeries</span>
          <span className="text-[#d1d5db]" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-[#111827]">Gyms</span>
          <span className="text-[#d1d5db]" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-[#111827]">Salons</span>
          <span className="text-[#d1d5db]" aria-hidden="true">
            /
          </span>
          <span className="text-[#6b7280]">More business types soon</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[12.5px] text-[#6b7280]">
          <span>Subdomain included</span>
          <span>Mobile-first</span>
          <span>WhatsApp ready</span>
        </div>
      </div>
    </div>
  );
}
