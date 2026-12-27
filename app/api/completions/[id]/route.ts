import { deleteCompletion, updateCompletionNote } from "@/lib/completions";
import { authedRoute, readBody } from "@/lib/http";
import { updateCompletionSchema } from "@/lib/validators/completion";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const PATCH = authedRoute(async ({ id, request, userId }) => {
  const { note } = await readBody(request, updateCompletionSchema);

  return { completion: await updateCompletionNote(userId, id, note) };
});

export const DELETE = authedRoute(({ id, userId }) =>
  deleteCompletion(userId, id),
);
