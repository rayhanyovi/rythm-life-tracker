import { authedRoute, readBody, readQuery } from "@/lib/http";
import { createTask, listTasks } from "@/lib/tasks";
import { createTaskSchema, listTasksQuerySchema } from "@/lib/validators/task";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = authedRoute(async ({ request, userId }) => ({
  tasks: await listTasks(userId, readQuery(request, listTasksQuerySchema)),
}));

export const POST = authedRoute(
  async ({ request, userId }) => ({
    task: await createTask(userId, await readBody(request, createTaskSchema)),
  }),
  201,
);
