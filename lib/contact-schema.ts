// The contact form's Zod schema. Imported directly by the Server Action (the
// real check) and lazily by the client form (instant feedback), so Zod never
// sits in the home page's first-load JS. zod/mini keeps the lazy chunk small.
import * as z from "zod/mini";
import { TOPICS } from "./contact";

export const contactSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(1, "Please tell me your name."), z.maxLength(120, "That name is a little long.")),
  email: z.string().check(z.trim(), z.maxLength(200, "That email is a little long."), z.regex(z.regexes.email, "That email doesn't look right.")),
  topic: z.enum(TOPICS, "Pick the closest option, or “Something else”."),
  message: z
    .string()
    .check(
      z.trim(),
      z.minLength(20, "A little more detail helps: at least 20 characters."),
      z.maxLength(5000, "Please keep it under 5,000 characters."),
    ),
});

export type ContactInput = z.infer<typeof contactSchema>;
