import { z } from "zod";

import { booleanParamSchema, idSchema } from "@/lib/validators/common";

export const todayQuerySchema = z.object({
  attributeId: idSchema.optional(),
  includeInactive: booleanParamSchema,
});
