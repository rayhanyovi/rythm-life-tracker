import { reorderAttributes } from "@/lib/attributes";
import { authedRoute, readBody } from "@/lib/http";
import { reorderAttributesSchema } from "@/lib/validators/attribute";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = authedRoute(async ({ request, userId }) => {
  const { attributeIds } = await readBody(request, reorderAttributesSchema);

  return { attributes: await reorderAttributes(userId, attributeIds) };
});
