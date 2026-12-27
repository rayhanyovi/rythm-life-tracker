import { z } from "zod";

import { idSchema } from "@/lib/validators/common";
import { recurringCadenceSchema } from "@/lib/validators/task";

export const calendarQuerySchema = z.object({
  attributeId: idSchema.optional(),
  month: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
    .optional(),
  cadence: recurringCadenceSchema.optional(),
});
