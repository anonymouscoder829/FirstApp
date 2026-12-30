import "server-only";

import { randomBytes } from "node:crypto";

const LOWER = "abcdefghijkmnpqrstuvwxyz";
const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const DIGITS = "23456789";
const SYMBOLS = "@#$%&*!?";
const ALL = `${LOWER}${UPPER}${DIGITS}${SYMBOLS}`;

function pickChar(charset: string): string {
  const bytes = randomBytes(1);
  return charset[bytes[0]! % charset.length]!;
}

/**
 * Generates a cryptographically secure temporary password using Node CSPRNG.
 * Guarantees at least one lowercase, uppercase, digit, and symbol.
 */
export function generateTemporaryPassword(length = 14): string {
  const chars = [
    pickChar(LOWER),
    pickChar(UPPER),
    pickChar(DIGITS),
    pickChar(SYMBOLS),
  ];

  while (chars.length < length) {
    chars.push(pickChar(ALL));
  }

  // Fisher-Yates shuffle using CSPRNG bytes
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomBytes(1)[0]! % (i + 1);
    [chars[i], chars[j]] = [chars[j]!, chars[i]!];
  }

  return chars.join("");
}
