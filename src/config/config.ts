import { z } from "zod";

const envSchema = z.object({
	VITE_API_URL: z
		.string({ error: "VITE_API_URL must be a string" })
		.trim()
		.default("")
		.transform((value) => value || "/api"),
	VITE_ENABLE_MOCKS: z
		.string({ error: "VITE_ENABLE_MOCKS must be a string" })
		.trim()
		.default("")
		.pipe(
			z.enum(["", "on", "off"], {
				error: 'VITE_ENABLE_MOCKS must be "on" or "off"',
			}),
		),
});

export type Env = z.infer<typeof envSchema>;

export const parseEnv = (source: Record<string, unknown>): Env => {
	const result = envSchema.safeParse(source);

	if (!result.success) {
		const details = result.error.issues
			.map((issue) => `${issue.path.join(".")}: ${issue.message}`)
			.join("; ");
		throw new Error(`Invalid environment variables: ${details}`);
	}

	return result.data;
};

const env = parseEnv(import.meta.env);

export const AppConfig = {
	API_URL: env.VITE_API_URL,
	/** Whether MSW answers the API; only `pnpm dev` acts on it (`main.tsx`). */
	ENABLE_MOCKS: env.VITE_ENABLE_MOCKS === "on",
};
