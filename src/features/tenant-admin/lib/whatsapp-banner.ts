import { getDisplayTenantDomain } from "@/lib/tenant/url";
import type { TemplateConfig } from "@/types/template";
import type { TenantHighlightItem } from "../types";

export function buildWhatsAppCaption(params: {
  businessName: string;
  subdomain: string;
  siteUrl?: string;
  highlight: TenantHighlightItem;
}): string {
  const link = params.siteUrl || `https://${getDisplayTenantDomain(params.subdomain)}`;
  const lines = [
    `*${params.highlight.title}*`,
    params.highlight.priceTag ? `Price: ${params.highlight.priceTag}` : "",
    "",
    params.highlight.body,
    "",
    `Order or enquire at ${params.businessName}:`,
    link,
  ];
  return lines.filter((line, idx, arr) => !(line === "" && arr[idx - 1] === "")).join("\n");
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a ready-to-post 1080×1920 WhatsApp Status PNG banner
 * styled using the tenant's exact theme colors and heading font.
 */
export function renderWhatsAppBannerPng(params: {
  template: TemplateConfig;
  businessName: string;
  subdomain: string;
  highlight: TenantHighlightItem;
  eyebrow: string;
}): string {
  const { template, businessName, subdomain, highlight, eyebrow } = params;
  const width = 1080;
  const height = 1920;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Background
  ctx.fillStyle = template.colors.heroBg;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative card frame
  ctx.fillStyle = template.colors.bg;
  const pad = 72;
  ctx.beginPath();
  ctx.roundRect(pad, 260, width - pad * 2, height - 520, 40);
  ctx.fill();

  // Accent bar at top of card
  ctx.fillStyle = template.colors.accent;
  ctx.fillRect(pad + 64, 340, 120, 12);

  // Business name
  ctx.fillStyle = template.colors.muted;
  ctx.font = `600 38px ${template.typography.bodyFont}`;
  ctx.fillText(businessName.toUpperCase(), pad + 64, 435);

  // Eyebrow pill
  ctx.fillStyle = template.colors.accent;
  ctx.font = `700 30px ${template.typography.bodyFont}`;
  const eyeW = ctx.measureText(eyebrow.toUpperCase()).width + 56;
  ctx.beginPath();
  ctx.roundRect(pad + 64, 520, eyeW, 64, 32);
  ctx.fill();

  ctx.fillStyle = template.colors.accentText;
  ctx.fillText(eyebrow.toUpperCase(), pad + 92, 563);

  // Title
  ctx.fillStyle = template.colors.text;
  ctx.font = `700 84px ${template.typography.headingFont}`;
  const titleLines = wrapText(ctx, highlight.title, width - pad * 2 - 128);
  let y = 720;
  for (const line of titleLines.slice(0, 3)) {
    ctx.fillText(line, pad + 64, y);
    y += 102;
  }

  // Body
  ctx.fillStyle = template.colors.muted;
  ctx.font = `400 44px ${template.typography.bodyFont}`;
  const bodyLines = wrapText(ctx, highlight.body, width - pad * 2 - 128);
  y += 40;
  for (const line of bodyLines.slice(0, 5)) {
    ctx.fillText(line, pad + 64, y);
    y += 66;
  }

  // Price tag if provided
  if (highlight.priceTag) {
    y += 40;
    ctx.fillStyle = template.colors.accent;
    ctx.font = `700 72px ${template.typography.headingFont}`;
    ctx.fillText(highlight.priceTag, pad + 64, y + 40);
  }

  // Footer CTA inside card
  const footY = height - 420;
  ctx.strokeStyle = template.colors.border;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pad + 64, footY - 40);
  ctx.lineTo(width - pad - 64, footY - 40);
  ctx.stroke();

  ctx.fillStyle = template.colors.text;
  ctx.font = `600 38px ${template.typography.bodyFont}`;
  ctx.fillText("Order or enquire online:", pad + 64, footY + 18);

  ctx.fillStyle = template.colors.accent;
  ctx.font = `700 44px ${template.typography.bodyFont}`;
  ctx.fillText(getDisplayTenantDomain(subdomain), pad + 64, footY + 80);

  return canvas.toDataURL("image/png");
}
