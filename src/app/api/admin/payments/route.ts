import {
  apiCreated,
  apiOk,
  parseJsonBody,
  parseQueryParams,
  withApiHandler,
} from "@/lib/api/response";
import {
  paymentQuerySchema,
  recordPaymentSchema,
} from "@/lib/api/schemas/admin";
import { getBackend } from "@/server/db";
import { requireAdmin } from "@/server/security/session";

export const GET = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const query = parseQueryParams(request, paymentQuerySchema);
  const items = await getBackend().listPayments(query);
  return apiOk(items);
});

export const POST = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const body = await parseJsonBody(request, recordPaymentSchema);
  const result = await getBackend().recordPayment(body);
  return apiCreated(result);
});
