import { z } from 'zod';

const emailField = z.string().trim().toLowerCase().email().max(254);
export const codeFields = z.object({ email: emailField });
export const verifyFields = codeFields.extend({ code: z.string().regex(/^\d{6}$/) });
export const enquiryFields = z.object({
  artworkId: z.string().min(1).max(100),
  dimensions: z.string().max(200).optional(),
  message: z.string().trim().min(1).max(4000),
  requestId: z.uuid(),
  price: z.string().max(32).optional(),
  currency: z.string().length(3).optional(),
});
const option = z.object({ dimensions: z.string(), price: z.string() });
export const snapshotSchema = option.extend({
  title: z.string(), currency: z.string(), sizeOptions: z.array(option).optional(),
});
