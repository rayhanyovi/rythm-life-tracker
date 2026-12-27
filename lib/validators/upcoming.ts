import { z } from "zod";

import { idSchema } from "@/lib/validators/common";
import { recurringCadenceSchema } from "@/lib/validators/task";

export const upcomingQuerySchema = z.object({
  attributeId: idSchema.optional(),
  horizon: z.enum(["7", "14", "30"]).default("7").transform(Number),
  cadence: recurringCadenceSchema.optional(),
});
