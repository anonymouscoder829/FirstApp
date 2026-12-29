"use client";

import { useTenantAdmin } from "../context/TenantAdminContext";
import { AdminCard, AdminSwitch, SectionHeader } from "./ui";

export function ReviewsTab() {
  const { workspace, updateWorkspace, hasFeature } = useTenantAdmin();
  if (!workspace) return null;

  const unlocked = hasFeature("google_reviews");

  return (
    <div>
      <SectionHeader
        title="Google Reviews"
        subtitle="Show real feedback from happy customers on your website to build instant trust."
      />

      {!unlocked && (
        <AdminCard className="mb-5 border-[var(--adm-accent)] bg-[var(--adm-surface-alt)] p-5">
          <p className="text-[14px] font-semibold text-[var(--adm-text)]">
            Available on Pro &amp; Super plans
          </p>
          <p className="mt-1 text-[13px] text-[var(--adm-muted)]">
            Upgrade your plan anytime to sync and display live Google Business
            Profile reviews automatically.
          </p>
        </AdminCard>
      )}

      <AdminCard className="mb-5 flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: workspace.googleConnected
                  ? "#12b76a"
                  : "#9ca3af",
              }}
            />
            <p className="text-[15px] font-bold text-[var(--adm-text)]">
              {workspace.googleConnected
                ? "Google profile connected"
                : "Not connected yet"}
            </p>
          </div>
          <p className="mt-1 font-mono text-[12px] text-[var(--adm-muted)]">
            Place ID: {workspace.googlePlaceId || "—"}
          </p>
        </div>

        <AdminSwitch
          checked={workspace.googleConnected}
          disabled={!unlocked}
          onChange={() =>
            updateWorkspace(
              (prev) => ({ ...prev, googleConnected: !prev.googleConnected }),
              "Google reviews sync setting updated"
            )
          }
          label="Toggle Google reviews connection"
        />
      </AdminCard>

      <div className="flex flex-col gap-3">
        {workspace.reviews.map((rev) => (
          <AdminCard key={rev.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[14.5px] font-semibold text-[var(--adm-text)]">
                  {rev.author}
                </p>
                <p className="mt-0.5 text-[12.5px] text-[var(--adm-accent)]">
                  {"★".repeat(rev.rating)}
                  {"☆".repeat(5 - rev.rating)}
                  <span className="ml-2 text-[var(--adm-muted)]">
                    {rev.dateLabel}
                  </span>
                </p>
              </div>
              <AdminSwitch
                checked={rev.visible}
                disabled={!unlocked}
                onChange={() =>
                  updateWorkspace(
                    (prev) => ({
                      ...prev,
                      reviews: prev.reviews.map((r) =>
                        r.id === rev.id ? { ...r, visible: !r.visible } : r
                      ),
                    }),
                    "Review visibility updated"
                  )
                }
                label={`Show review by ${rev.author}`}
              />
            </div>
            <p className="mt-3 text-[13.5px] leading-[1.6] text-[var(--adm-muted)]">
              “{rev.comment}”
            </p>
          </AdminCard>
        ))}
      </div>
    </div>
  );
}
