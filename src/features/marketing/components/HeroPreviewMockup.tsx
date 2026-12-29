export function HeroPreviewMockup() {
  return (
    <div
      className="overflow-hidden rounded-[10px] bg-[#fdf5ec] shadow-[0_24px_60px_rgba(0,0,0,0.35)]"
      aria-label="HK Bakery live preview"
    >
      <div className="flex items-center gap-[0.65rem] bg-[#e6e8ec] px-3 py-2">
        <span
          className="inline-flex items-center gap-[0.32rem]"
          aria-hidden="true"
        >
          <span className="block h-[7px] w-[7px] rounded-full bg-[#cdd2db]" />
          <span className="block h-[7px] w-[7px] rounded-full bg-[#cdd2db]" />
          <span className="block h-[7px] w-[7px] rounded-full bg-[#cdd2db]" />
        </span>
        <span className="rounded-full bg-white px-[0.62rem] py-[0.14rem] text-[0.62rem] font-medium leading-[1.3] text-[#5b6270]">
          hk.elite.com
        </span>
      </div>
      <div className="bg-[#fdf5ec] px-5 pb-[1.3rem] pt-[1.15rem]">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-[0.72rem] font-bold text-[#9e3a11]">
            HK Bakery
          </span>
          <span className="text-[0.64rem] font-medium text-[#9e3a11]">
            Menu · Cakes · Contact
          </span>
        </div>
        <div className="mb-3 rounded-md bg-[#bf3f11] px-[1.2rem] py-7 text-white">
          <h3 className="mb-1 text-[1.15rem] font-bold tracking-[-0.015em]">
            Today&apos;s specials
          </h3>
          <p className="text-[0.68rem] text-white/90">
            Fresh from the oven. Order on WhatsApp.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-[0.6rem]">
          <div className="rounded bg-[#fde3c6] px-[0.65rem] py-[0.85rem] text-[0.64rem] font-medium text-[#8b3b16]">
            Plum cake
          </div>
          <div className="rounded bg-[#fde3c6] px-[0.65rem] py-[0.85rem] text-[0.64rem] font-medium text-[#8b3b16]">
            Butter buns
          </div>
          <div className="rounded bg-[#fde3c6] px-[0.65rem] py-[0.85rem] text-[0.64rem] font-medium text-[#8b3b16]">
            Custom cakes
          </div>
        </div>
      </div>
    </div>
  );
}
