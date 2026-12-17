import { z } from "zod";

import { SIGNUP_TYPES } from "./signup-types";
export { SIGNUP_TYPES };

/** ZIP code for Munroe Falls, Ohio. Yard signs are only delivered in the city. */
export const MUNROE_FALLS_ZIP = "44262";

const opt = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((v) => (v ? v : undefined));

export const signupSchema = z
  .object({
    type: z.enum(Object.keys(SIGNUP_TYPES) as [keyof typeof SIGNUP_TYPES, ...(keyof typeof SIGNUP_TYPES)[]]),
    firstName: z.string().trim().min(1, "Please add your first name.").max(80),
    lastName: z.string().trim().min(1, "Please add your last name.").max(80),
    email: z
      .string()
      .trim()
      .max(200)
      .optional()
      .transform((v) => (v ? v : undefined))
      .pipe(z.string().email("That email doesn't look right.").optional()),
    phone: opt,
    address: opt,
    zip: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Please enter a 5-digit ZIP code."),
    message: z
      .string()
      .trim()
      .max(2000)
      .optional()
      .transform((v) => (v ? v : undefined)),
    consent: z.literal(true, { message: "Please check the box so we can contact you." }),
  })
  .superRefine((d, ctx) => {
    if (!d.email && !d.phone) {
      ctx.addIssue({ code: "custom", path: ["email"], message: "Please give us an email or a phone number." });
    }
    if (d.type === "yard-sign") {
      if (!d.address) {
        ctx.addIssue({ code: "custom", path: ["address"], message: "We need a street address to deliver your sign." });
      }
      if (!d.zip.startsWith(MUNROE_FALLS_ZIP)) {
        ctx.addIssue({ code: "custom", path: ["zip"], message: "Yard signs are for addresses in Munroe Falls (ZIP 44262)." });
      }
    }
  });

export type Signup = z.infer<typeof signupSchema>;
