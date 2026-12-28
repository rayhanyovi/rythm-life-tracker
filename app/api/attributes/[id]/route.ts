import { deleteAttribute, renameAttribute } from "@/lib/attributes";
import { authedRoute, readBody } from "@/lib/http";
import { updateAttributeSchema } from "@/lib/validators/attribute";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const PATCH = authedRoute(async ({ id, request, userId }) => {
  const { name } = await readBody(request, updateAttributeSchema);

  return { attribute: await renameAttribute(userId, id, name) };
});

export const DELETE = authedRoute(({ id, userId }) =>
  deleteAttribute(userId, id),
);
