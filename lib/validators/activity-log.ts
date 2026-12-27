import { z } from "zod";

import { dateKeySchema, idSchema } from "@/lib/validators/common";
import { taskCadenceSchema } from "@/lib/validators/task";

export const activityLogQuerySchema = z.object({
  from: dateKeySchema.optional(),
  to: dateKeySchema.optional(),
  taskId: idSchema.optional(),
  attributeId: idSchema.optional(),
  cadence: taskCadenceSchema.optional(),
  cursor: z.string().min(1).optional(),
});
