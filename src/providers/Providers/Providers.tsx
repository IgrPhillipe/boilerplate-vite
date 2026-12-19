import { QueryProvider } from "@/providers/QueryProvider";

export const Providers = ({ children }: { children: React.ReactNode }) => (
	<QueryProvider>{children}</QueryProvider>
);
