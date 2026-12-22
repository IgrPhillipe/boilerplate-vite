import { HttpResponse, http } from "msw";

import { apiUrl } from "@/mocks/apiUrl";
import { UsersEndpoints as e } from "@/services/users/endpoints";

import { makeUser, makeUserList } from "./factories";

export const userHandlers = [
	http.get(apiUrl(e.list), () => HttpResponse.json(makeUserList())),
	http.get(apiUrl(e.detail(":id")), ({ params }) =>
		HttpResponse.json(makeUser({ id: params.id as string })),
	),
	http.post(apiUrl(e.create), () => HttpResponse.json(makeUser())),
	http.put(apiUrl(e.update(":id")), ({ params }) =>
		HttpResponse.json(makeUser({ id: params.id as string })),
	),
	http.delete(
		apiUrl(e.delete(":id")),
		() => new HttpResponse(null, { status: 204 }),
	),
];
