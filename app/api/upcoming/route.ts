import { authedRoute, readQuery } from "@/lib/http";
import { getUpcoming } from "@/lib/upcoming";
import { upcomingQuerySchema } from "@/lib/validators/upcoming";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = authedRoute(({ request, userId }) =>
  getUpcoming(userId, readQuery(request, upcomingQuerySchema)),
);
