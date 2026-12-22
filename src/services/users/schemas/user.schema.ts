import { z } from "zod";

/** Mirrors `UserDto` in boilerplate-nest. */
export const userSchema = z.object({
	id: z.string(),
	// Any text, as in `UserDto`: the API accepts addresses `z.email()` refuses,
	// and one of them would make the whole list fail.
	email: z.string(),
	name: z.string().nullable(),
	role: z.enum(["USER", "ADMIN"]),
	createdAt: z.string(),
	updatedAt: z.string(),
});

export type User = z.infer<typeof userSchema>;

export const userListSchema = z.object({
	data: z.array(userSchema),
	total: z.number().int(),
});
export type UserList = z.infer<typeof userListSchema>;
