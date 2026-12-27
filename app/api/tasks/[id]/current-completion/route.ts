import { clearCurrentPeriod, completeCurrentPeriod } from "@/lib/completions";
import { authedRoute, readBody } from "@/lib/http";
import { upsertCurrentCompletionSchema } from "@/lib/validators/completion";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const PUT = authedRoute(async ({ id, request, userId }) => {
  const { note } = await readBody(request, upsertCurrentCompletionSchema);

  return { completion: await completeCurrentPeriod(userId, id, note ?? null) };
});

export const DELETE = authedRoute(({ id, userId }) =>
  clearCurrentPeriod(userId, id),
);
