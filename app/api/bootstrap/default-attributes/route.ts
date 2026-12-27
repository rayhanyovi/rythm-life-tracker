import { seedDefaultAttributes } from "@/lib/attributes";
import { authedRoute } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = authedRoute(({ userId }) => seedDefaultAttributes(userId));
