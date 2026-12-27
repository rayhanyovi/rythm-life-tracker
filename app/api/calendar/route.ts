import { getCalendarMonth } from "@/lib/calendar";
import { authedRoute, readQuery } from "@/lib/http";
import { calendarQuerySchema } from "@/lib/validators/calendar";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = authedRoute(({ request, userId }) =>
  getCalendarMonth(userId, readQuery(request, calendarQuerySchema)),
);
