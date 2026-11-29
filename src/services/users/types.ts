import type { User } from "./schemas";

export type { User };

export interface CreateUserInput {
	email: string;
	name?: string;
	password: string;
}

export interface UpdateUserInput {
	id: string;
	data: Partial<CreateUserInput>;
}

export interface ListUsersParams {
	page?: number;
	limit?: number;
	search?: string;
}
