import { http } from "@lib/http";

import { UsersEndpoints as e } from "./endpoints";
import type { UserList } from "./schemas";
import type {
	CreateUserInput,
	ListUsersParams,
	UpdateUserInput,
	User,
} from "./types";

const toSearchParams = (params: ListUsersParams = {}) =>
	Object.fromEntries(
		Object.entries(params)
			.filter(([, value]) => value !== undefined && value !== "")
			.map(([key, value]) => [key, String(value)]),
	);

export const getUsers = (params?: ListUsersParams) =>
	http.get(e.list, { searchParams: toSearchParams(params) }).json<UserList>();

export const getUser = (id: string) => http.get(e.detail(id)).json<User>();

export const createUser = (data: CreateUserInput) =>
	http.post(e.create, { json: data }).json<User>();

export const updateUser = ({ id, data }: UpdateUserInput) =>
	http.put(e.update(id), { json: data }).json<User>();

export const deleteUser = async (id: string): Promise<void> => {
	await http.delete(e.delete(id));
};
