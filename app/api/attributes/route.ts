import { createAttribute, listAttributes } from "@/lib/attributes";
import { authedRoute, readBody } from "@/lib/http";
import { createAttributeSchema } from "@/lib/validators/attribute";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = authedRoute(async ({ userId }) => ({
  attributes: await listAttributes(userId),
}));

export const POST = authedRoute(async ({ request, userId }) => {
  const { name } = await readBody(request, createAttributeSchema);

  return { attribute: await createAttribute(userId, name) };
}, 201);
