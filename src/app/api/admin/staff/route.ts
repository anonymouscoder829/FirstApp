import {
  apiCreated,
  apiOk,
  parseJsonBody,
  withApiHandler,
} from "@/lib/api/response";
import { createStaffSchema } from "@/lib/api/schemas/admin";
import { getBackend } from "@/server/db";
import { requireAdmin, requireSuperuser } from "@/server/security/session";

export const GET = withApiHandler(async () => {
  await requireAdmin();
  const staff = await getBackend().listStaff();
  return apiOk(staff);
});

export const POST = withApiHandler(async (request: Request) => {
  const actor = await requireSuperuser();
  const body = await parseJsonBody(request, createStaffSchema);
  const created = await getBackend().createStaff(actor, body);
  return apiCreated(created);
});
