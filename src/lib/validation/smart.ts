import { z } from "zod";

// Only this empty public response has been observed. Do not infer document
// fields or publication permissions from a successful HTTP response.
export const publicTqfEmptySchema = z
  .object({
    data: z.array(z.never()).length(0),
    pagination: z
      .object({
        page: z.literal(1),
        pageSize: z.literal(20),
        totalItems: z.literal(0),
        totalPages: z.literal(1),
      })
      .strict(),
  })
  .strict();
