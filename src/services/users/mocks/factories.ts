import type { User, UserList } from "@/services/users/schemas";

export const makeUser = (overrides?: Partial<User>): User => ({
	id: "user-1",
	email: "alice@example.com",
	name: "Alice",
	role: "USER",
	createdAt: "2024-01-01T00:00:00.000Z",
	updatedAt: "2024-01-01T00:00:00.000Z",
	...overrides,
});

export const makeUserList = (): UserList => ({
	data: [
		makeUser(),
		makeUser({
			id: "user-2",
			email: "bob@example.com",
			name: "Bob",
			role: "ADMIN",
			createdAt: "2024-02-01T00:00:00.000Z",
			updatedAt: "2024-02-01T00:00:00.000Z",
		}),
	],
	total: 2,
});
