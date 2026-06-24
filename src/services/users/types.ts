export interface User {
	id: string;
	name: string | null;
	email: string;
	createdAt: string;
}

export interface CreateUserInput {
	name: string;
	email: string;
}

export interface UpdateUserInput {
	id: string;
	data: Partial<Pick<User, "name">>;
}

export interface ListUsersParams {
	page?: number;
	pageSize?: number;
	search?: string;
}
