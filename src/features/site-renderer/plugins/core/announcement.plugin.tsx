import type { SectionComponentProps, SectionPlugin } from "../../engine/types";

function AnnouncementSection({ ctx }: SectionComponentProps) {
  return (
    <div
      role="status"
      className="bg-[var(--tpl-accent)] px-4 py-2 text-center text-[12.5px] font-medium text-[var(--tpl-accent-text)]"
    >
      <div className="mx-auto max-w-[1160px] truncate">
        {ctx.storefront.tenant.announcement}
      </div>
    </div>
  );
}

export const announcementPlugin: SectionPlugin = {
  key: "announcement",
  scope: "core",
  positionLock: "top",
  hasContent: (ctx) =>
    ctx.storefront.tenant.announcementEnabled &&
    Boolean(ctx.storefront.tenant.announcement.trim()),
  Component: AnnouncementSection,
};
