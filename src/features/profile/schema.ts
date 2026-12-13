import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https?:\/\/\S+$/.test(v), "invalid_url");

export const profileFormSchema = z.object({
  displayName: z.string().trim().max(50, "too_long"),
  username: z
    .string()
    .trim()
    .min(3, "too_short")
    .max(30, "too_long")
    .regex(/^[a-zA-Z0-9_]+$/, "invalid_format"),
  bio: z.string().max(300, "too_long"),
  bioPrivate: z.string().max(150, "too_long"),
  twitter: z.string().trim().max(100, "too_long"),
  github: z.string().trim().max(100, "too_long"),
  linkedin: z.string().trim().max(100, "too_long"),
  instagram: z.string().trim().max(100, "too_long"),
  bluesky: z.string().trim().max(100, "too_long"),
  website: optionalUrl,
});

export type ProfileFormData = z.infer<typeof profileFormSchema>;
