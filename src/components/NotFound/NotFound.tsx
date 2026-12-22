import { useLocation } from "@tanstack/react-router";

import { StatusScreen } from "@/components/StatusScreen";

export const NotFound = () => {
	const pathname = useLocation({ select: (location) => location.pathname });

	return (
		<StatusScreen
			// Another unknown address is a new screen, so its heading takes the focus.
			key={pathname}
			title="Page not found"
			description="There is nothing at this address."
		/>
	);
};
