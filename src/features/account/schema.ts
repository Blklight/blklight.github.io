import { z } from "zod";
import { passwordSchema } from "@/types/form.schemas";

export const passwordFormSchema = z
  .object({
    currentPassword: z.string(),
    newPassword: passwordSchema.max(128, "too_long"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "passwords_must_match",
    path: ["confirmPassword"],
  });

export type PasswordFormData = z.infer<typeof passwordFormSchema>;
