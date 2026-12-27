import { listActivity } from "@/lib/activity-log";
import { authedRoute, readQuery } from "@/lib/http";
import { activityLogQuerySchema } from "@/lib/validators/activity-log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = authedRoute(({ request, userId }) =>
  listActivity(userId, readQuery(request, activityLogQuerySchema)),
);
