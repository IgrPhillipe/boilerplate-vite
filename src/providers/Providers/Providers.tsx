"use client";

import { QueryProvider } from "../QueryProvider";

export const Providers = ({ children }: { children: React.ReactNode }) => (
	<QueryProvider>{children}</QueryProvider>
);
