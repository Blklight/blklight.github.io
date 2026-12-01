import { z } from "zod";
import { COMPLEXITY, DISCOUNT_TYPES, TAX_MODES } from "./calc";
import { isSupportedCurrency } from "./currency";
import { PAPER_TEXTURES, PAYMENT_METHODS } from "./types";

/** Form schemas; messages are `validation.*` keys resolved by useValidationMessage. */

const positive = z
  .number({ error: "required" })
  .positive({ error: "must_be_positive" });
const nonNegative = z
  .number({ error: "required" })
  .min(0, { error: "must_be_positive" });

export const invoiceItemSchema = z
  .object({
    id: z.string(),
    type: z.enum(["hourly", "fixed"]),
    name: z
      .string()
      .trim()
      .min(1, { error: "required" })
      .max(200, { error: "too_long" }),
    hours: nonNegative,
    complexity: z.enum(COMPLEXITY),
    quantity: nonNegative,
    unitPriceCents: positive.int(),
  })
  .superRefine((item, ctx) => {
    // Only the field the item type uses has to be filled.
    if (item.type === "hourly" && item.hours <= 0)
      ctx.addIssue({
        code: "custom",
        path: ["hours"],
        message: "must_be_positive",
      });
    if (item.type === "fixed" && item.quantity <= 0)
      ctx.addIssue({
        code: "custom",
        path: ["quantity"],
        message: "must_be_positive",
      });
  });

const currency = z
  .string()
  .refine(isSupportedCurrency, { error: "invalid_currency" });

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, { error: "invalid_format" });

export const invoiceDraftSchema = z
  .object({
    clientId: z.string().nullable(),
    projectName: z
      .string()
      .trim()
      .min(1, { error: "required" })
      .max(120, { error: "too_long" }),
    description: z.string().max(5000, { error: "too_long" }),
    contingencyPct: nonNegative.max(100, { error: "invalid_format" }),
    discountType: z.enum(DISCOUNT_TYPES),
    // Percent (0–100) or cents; the percent ceiling is checked below.
    discountValue: nonNegative,
    taxLabel: z.string().trim().max(40, { error: "too_long" }),
    taxPct: nonNegative.max(100, { error: "invalid_format" }),
    taxMode: z.enum(TAX_MODES),
    hoursPerDay: positive.int().max(24, { error: "invalid_format" }),
    currency,
    issueDate: isoDate,
    dueDate: isoDate.nullable(),
    validUntil: isoDate.nullable(),
    terms: z.string().max(5000, { error: "too_long" }),
    notes: z.string().max(5000, { error: "too_long" }),
    contractDocumentId: z.string().nullable(),
    contractTitle: z.string().nullable(),
    items: z.array(invoiceItemSchema).max(200),
  })
  .refine((d) => d.discountType !== "percent" || d.discountValue <= 100, {
    path: ["discountValue"],
    error: "invalid_format",
  });

export type InvoiceDraftValues = z.infer<typeof invoiceDraftSchema>;

const optionalText = (max: number) =>
  z.string().trim().max(max, { error: "too_long" });

export const clientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "required" })
    .max(120, { error: "too_long" }),
  email: z.union([z.literal(""), z.email({ error: "invalid_email" })]),
  taxId: optionalText(32),
  address: optionalText(500),
  notes: optionalText(2000),
});

export const brandSchema = z.object({
  logoUrl: z.string().nullable(),
  businessName: optionalText(120),
  taxId: optionalText(32),
  email: z.union([z.literal(""), z.email({ error: "invalid_email" })]),
  phone: optionalText(40),
  address: optionalText(500),
  paymentInstructions: optionalText(2000),
  pixKey: optionalText(77),
  pixCity: optionalText(15),
  defaultTerms: optionalText(5000),
  footerNote: optionalText(1000),
  defaultHourlyRateCents: positive.int(),
  currency,
  paperTexture: z.enum(PAPER_TEXTURES),
  showComplexity: z.boolean(),
  showContingency: z.boolean(),
});

const isoDay = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, { error: "invalid_format" });

export const paymentSchema = z.object({
  date: isoDay,
  amountCents: positive.int(),
  method: z.enum(PAYMENT_METHODS),
  note: optionalText(200),
});
