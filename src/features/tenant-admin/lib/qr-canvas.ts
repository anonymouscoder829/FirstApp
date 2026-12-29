/**
 * Deterministic visual QR-style matrix helper for demo preview & downloadable PNG.
 * Swap with a real QR encoder library once backend serves live tenant URLs.
 */
export function buildDeterministicQrMatrix(seed: string, size = 21): boolean[][] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  function drawFinder(r0: number, c0: number) {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = edge || inner;
      }
    }
  }

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      hash ^= (r * 31 + c * 17 + 7) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (Math.abs(hash) % 100) < 48;
    }
  }

  return grid;
}

export function downloadQrPng(params: {
  url: string;
  businessName: string;
  accentColor: string;
}) {
  const size = 21;
  const scale = 16;
  const margin = 48;
  const matrix = buildDeterministicQrMatrix(params.url, size);
  const canvasW = size * scale + margin * 2;
  const canvasH = canvasW + 90;

  const canvas = document.createElement("canvas");
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvasW, canvasH);

  ctx.fillStyle = "#111827";
  matrix.forEach((row, r) => {
    row.forEach((cell, c) => {
      if (cell) {
        ctx.fillRect(margin + c * scale, margin + r * scale, scale - 1, scale - 1);
      }
    });
  });

  ctx.fillStyle = "#111827";
  ctx.font = "700 22px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(params.businessName, canvasW / 2, canvasW + 24);

  ctx.fillStyle = params.accentColor;
  ctx.font = "600 16px system-ui, -apple-system, sans-serif";
  ctx.fillText(params.url.replace(/^https?:\/\//, ""), canvasW / 2, canvasW + 54);

  const link = document.createElement("a");
  link.download = `${params.businessName.toLowerCase().replace(/\s+/g, "-")}-qr.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
