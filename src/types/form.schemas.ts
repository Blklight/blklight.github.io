/**
 * @file form.schemas.ts
 * @description Zod validation schemas for the frontend forms, one file per
 * domain in `./forms/`. Import from here.
 * Designed for use with react-hook-form + @hookform/resolvers/zod.
 *
 * Companion to types/api.types.ts
 * Backend schemas: src/features/*.zod.ts
 *
 * Error messages use neutral keys for i18n compatibility.
 * Translate them in your i18n config (e.g. en.json, pt-BR.json).
 *
 * @example
 * import { registerSchema, type RegisterFormData } from './form.schemas'
 * import { useForm } from 'react-hook-form'
 * import { zodResolver } from '@hookform/resolvers/zod'
 *
 * const form = useForm<RegisterFormData>({
 *   resolver: zodResolver(registerSchema)
 * })
 *
 * @version 1.0.0
 */

export * from "./forms/admin";
export * from "./forms/auth";
export * from "./forms/books";
export * from "./forms/documents";
export * from "./forms/notes";
export * from "./forms/shared";
