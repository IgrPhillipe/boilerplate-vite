import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

import { StatusScreen } from "@/components/StatusScreen";
import { Button } from "@/components/ui/button";

/**
 * What a route that throws shows. It says nothing about the error, whose
 * message or data may be personal; React logs it to the console.
 */
export const RouteError = () => {
	const router = useRouter();
	const queryClient = useQueryClient();

	const retry = async () => {
		// A failed query would throw its cached error again.
		void queryClient.resetQueries({
			predicate: (query) => query.state.status === "error",
		});
		// Runs the loaders again and clears the error.
		await router.invalidate();
	};

	return (
		<StatusScreen
			title="Something went wrong"
			description="This page couldn't be shown. Try again, or go back to the home page."
		>
			<Button onClick={() => void retry()}>Try again</Button>
		</StatusScreen>
	);
};
