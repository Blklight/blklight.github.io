import { z } from "zod";

export const NOTE_COLORS = [
  "slate",
  "gray",
  "zinc",
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
  "pink",
  "rose",
] as const;

export const passwordSchema = z
  .string()
  .min(8, "too_short")
  .refine((pwd) => /[A-Z]/.test(pwd), {
    message: "password_uppercase_required",
  })
  .refine((pwd) => /[0-9]/.test(pwd), {
    message: "password_number_required",
  })
  .refine((pwd) => /[!@#$%^&*]/.test(pwd), {
    message: "password_special_required",
  });
