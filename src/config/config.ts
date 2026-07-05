import { z } from "zod";

import { optionalTextFieldSchema, textFieldSchema } from "@/features/shared";

const envSchema = z.object({
  VITE_API_URL: textFieldSchema,
  VITE_OPENAI_API_KEY: optionalTextFieldSchema,
});

const env = envSchema.parse(import.meta.env);

export type Env = z.infer<typeof envSchema>;

export const AppConfig = {
  API_URL: env.VITE_API_URL || "/api",
  OPENAI_API_KEY: env.VITE_OPENAI_API_KEY || undefined,
};
