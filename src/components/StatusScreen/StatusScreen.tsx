import { Link } from "@tanstack/react-router";
import { type ReactNode, useEffect, useRef } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface StatusScreenProps {
	title: string;
	description: string;
	/** Actions shown before the way home. */
	children?: ReactNode;
}

/**
 * The screen shown in place of a page. Its heading takes the focus, so a screen
 * reader says what happened.
 */
export const StatusScreen = ({
	title,
	description,
	children,
}: StatusScreenProps) => {
	const heading = useRef<HTMLHeadingElement>(null);

	useEffect(() => {
		heading.current?.focus();
	}, []);

	return (
		<main className="flex min-h-svh flex-col items-center justify-center gap-4 p-8 text-center">
			<h1
				ref={heading}
				tabIndex={-1}
				className="text-3xl font-bold tracking-tight outline-none"
			>
				{title}
			</h1>
			<p className="text-muted-foreground max-w-md">{description}</p>
			<div className="flex flex-wrap justify-center gap-2">
				{children}
				<Link
					to="/"
					// `cn` lets the variant's border win over the transparent one.
					className={cn(buttonVariants({ variant: "outline" }))}
				>
					Go to home
				</Link>
			</div>
		</main>
	);
};
