import { toSearchParams } from "@/features/shared";
import { parseResponse } from "@/lib/apiResponse";
import { http } from "@/lib/http";

import { UsersEndpoints as e } from "./endpoints";
import { userListSchema, userSchema } from "./schemas";
import type {
	CreateUserInput,
	ListUsersParams,
	UpdateUserInput,
} from "./types";

export const getUsers = (params?: ListUsersParams) =>
	parseResponse(
		http.get(e.list, { searchParams: toSearchParams({ ...params }) }),
		{ endpoint: `GET ${e.list}`, schema: userListSchema },
	);

export const getUser = (id: string) =>
	parseResponse(http.get(e.detail(id)), {
		endpoint: `GET ${e.detail(id)}`,
		schema: userSchema,
	});

export const createUser = (data: CreateUserInput) =>
	parseResponse(http.post(e.create, { json: data }), {
		endpoint: `POST ${e.create}`,
		schema: userSchema,
	});

export const updateUser = ({ id, data }: UpdateUserInput) =>
	parseResponse(http.put(e.update(id), { json: data }), {
		endpoint: `PUT ${e.update(id)}`,
		schema: userSchema,
	});

export const deleteUser = async (id: string): Promise<void> => {
	await http.delete(e.delete(id));
};
