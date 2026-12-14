import { z } from "zod";
import { networkOf } from "@/components/profile/social-links";

const isUrl = (v: string) => /^https?:\/\/\S+$/.test(v);

export const profileFormSchema = z
  .object({
    displayName: z.string().trim().max(50, "too_long"),
    username: z
      .string()
      .trim()
      .min(3, "too_short")
      .max(30, "too_long")
      .regex(/^[a-zA-Z0-9_]+$/, "invalid_format"),
    bio: z.string().max(300, "too_long"),
    bioPrivate: z.string().max(150, "too_long"),
    /** Network key to handle or URL; "" clears it. */
    links: z.record(z.string(), z.string().trim().max(200, "too_long")),
  })
  .superRefine((values, ctx) => {
    for (const [key, raw] of Object.entries(values.links)) {
      const value = raw.trim();
      // A network without a profile base (site, Mastodon, Discord…) only takes a full URL.
      if (value && !networkOf(key)?.base && !isUrl(value))
        ctx.addIssue({
          code: "custom",
          path: ["links", key],
          message: "invalid_url",
        });
    }
  });

export type ProfileFormData = z.infer<typeof profileFormSchema>;
