"use client";

import { useEffect, useRef } from "react";
import { getThemePreviewPath } from "@/lib/preview";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { AdminCard, SectionHeader } from "./ui";

export function LogoThemeTab() {
  const { workspace, template, updateWorkspace } = useTenantAdmin();
  const blobUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = blobUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  if (!workspace || !template) return null;

  function handleUpload(
    field: "primaryLogoUrl" | "headerLogoUrl" | "faviconUrl",
    file: File | null
  ) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    blobUrlsRef.current.push(url);
    updateWorkspace(
      (prev) => ({ ...prev, [field]: url }),
      "Logo preview updated"
    );
  }

  const assets = [
    {
      field: "primaryLogoUrl" as const,
      title: "Primary logo",
      hint: "High resolution transparent PNG recommended.",
      value: workspace.primaryLogoUrl,
    },
    {
      field: "headerLogoUrl" as const,
      title: "Header logo",
      hint: "Compact horizontal version for your top navigation bar.",
      value: workspace.headerLogoUrl,
    },
    {
      field: "faviconUrl" as const,
      title: "Browser icon (favicon)",
      hint: "Square PNG or JPG shown in browser tabs.",
      value: workspace.faviconUrl,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Logo & Theme"
        subtitle="Your admin panel automatically matches the look and colours of your live website."
      />

      {/* Brand asset upload cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {assets.map((asset) => (
          <AdminCard key={asset.field} className="flex flex-col gap-3 p-5">
            <div className="flex h-28 items-center justify-center overflow-hidden rounded-[var(--adm-radius-sm)] border border-dashed border-[var(--adm-border)] bg-[var(--adm-bg)] p-3">
              {asset.value ? (
                <img
                  src={asset.value}
                  alt={asset.title}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <span className="text-[18px] font-bold text-[var(--adm-muted)] [font-family:var(--adm-heading-font)]">
                  {workspace.logoText}
                </span>
              )}
            </div>

            <div>
              <p className="text-[14px] font-bold text-[var(--adm-text)]">
                {asset.title}
              </p>
              <p className="mt-0.5 text-[12px] text-[var(--adm-muted)]">
                {asset.hint}
              </p>
            </div>

            <label className="mt-auto inline-flex h-9 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] text-[12.5px] font-semibold text-[var(--adm-text)] hover:opacity-90">
              {asset.value ? "Replace image" : "Upload PNG / JPG"}
              <input
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) =>
                  handleUpload(asset.field, e.target.files?.[0] ?? null)
                }
              />
            </label>
          </AdminCard>
        ))}
      </div>

      {/* Active Theme card */}
      <AdminCard className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--adm-muted)]">
              Active website theme
            </p>
            <h2 className="mt-1 text-[22px] font-bold text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
              {template.name}
            </h2>
            <p className="mt-1 text-[13px] text-[var(--adm-muted)]">
              Want to try a different look? Use the Theme preview bar at the top
              in demo mode, or contact support on live accounts.
            </p>
          </div>

          <a
            href={getThemePreviewPath(workspace.businessType, workspace.themeSlug)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center rounded-[var(--adm-radius-sm)] bg-[var(--adm-accent)] px-4 text-[13px] font-semibold text-[var(--adm-accent-text)] hover:opacity-90"
          >
            Preview live site ↗
          </a>
        </div>

        <div className="mt-5 flex flex-wrap gap-4 border-t border-[var(--adm-border)] pt-5">
          {[
            { label: "Background", color: template.colors.bg },
            { label: "Card surface", color: template.colors.surface },
            { label: "Hero banner", color: template.colors.heroBg },
            { label: "Brand accent", color: template.colors.accent },
          ].map((sw) => (
            <div key={sw.label} className="flex items-center gap-2.5">
              <span
                className="h-8 w-8 rounded-[var(--adm-radius-sm)] border border-black/15"
                style={{ backgroundColor: sw.color }}
              />
              <div>
                <p className="text-[12px] font-semibold text-[var(--adm-text)]">
                  {sw.label}
                </p>
                <p className="font-mono text-[11px] text-[var(--adm-muted)]">
                  {sw.color}
                </p>
              </div>
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  );
}
