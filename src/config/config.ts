import { optionalTextFieldSchema, textFieldSchema } from "@/features/shared";
import { z } from "zod";

const envSchema = z.object({
  VITE_API_URL: textFieldSchema,
  VITE_OPENAI_API_KEY: optionalTextFieldSchema,
});

const env = envSchema.parse(import.meta.env);

export type Env = z.infer<typeof envSchema>;

export const API_URL = env.VITE_API_URL;
export const OPENAI_API_KEY = env.VITE_OPENAI_API_KEY;

export const AppConfig = {
  API_URL,
  OPENAI_API_KEY,
};
