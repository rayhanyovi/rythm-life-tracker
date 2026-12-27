import { authedRoute, readQuery } from "@/lib/http";
import { getToday } from "@/lib/today";
import { todayQuerySchema } from "@/lib/validators/today";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = authedRoute(({ request, userId }) =>
  getToday(userId, readQuery(request, todayQuerySchema)),
);
