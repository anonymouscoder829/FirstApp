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
