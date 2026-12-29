const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghjkmnpqrstuvwxyz";
const DIGITS = "23456789";
const ALL = `${UPPER}${LOWER}${DIGITS}`;

function randomIndex(max: number): number {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

/**
 * Generates a readable temporary password (10 chars, upper + lower + number).
 */
export function generateTempPassword(length = 10): string {
  const chars = [
    UPPER[randomIndex(UPPER.length)],
    LOWER[randomIndex(LOWER.length)],
    DIGITS[randomIndex(DIGITS.length)],
  ];
  for (let i = chars.length; i < length; i += 1) {
    chars.push(ALL[randomIndex(ALL.length)]);
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Include at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Include at least one lowercase letter.";
  }
  if (!/[0-9]/.test(password)) {
    return "Include at least one number.";
  }
  return null;
}

export function buildWhatsAppWelcomeMessage(params: {
  businessName: string;
  ownerName: string;
  productionUrl: string;
  adminUrl: string;
  email: string;
  password: string;
}): string {
  return [
    `Hello ${params.ownerName},`,
    "",
    `Your website for *${params.businessName}* is now ready!`,
    "",
    `Website: ${params.productionUrl}`,
    `Admin panel: ${params.adminUrl}`,
    `Login email: ${params.email}`,
    `Temporary password: ${params.password}`,
    "",
    "Please sign in and change your password on first login.",
  ].join("\n");
}
