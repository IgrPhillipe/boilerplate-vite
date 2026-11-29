import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userKeys } from "../../../query-keys";
import { updateUser } from "../../../requests";
import type { UpdateUserInput } from "../../../types";

export const useUpdateUser = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: UpdateUserInput) => updateUser(input),
		onSuccess: (user) => {
			queryClient.setQueryData(userKeys.detail(user.id), user);
			return queryClient.invalidateQueries({ queryKey: userKeys.lists() });
		},
	});
};
