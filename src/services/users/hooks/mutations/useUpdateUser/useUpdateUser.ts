import { userKeys } from "@services/users/query-keys";
import { updateUser } from "@services/users/requests";
import type { UpdateUserInput } from "@services/users/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";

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
