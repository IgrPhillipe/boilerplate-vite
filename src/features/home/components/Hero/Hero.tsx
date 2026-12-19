import { Button } from "@/components/ui/button";

export const Hero = () => (
	<main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
		<h1 className="text-4xl font-bold tracking-tight">boilerplate-vite</h1>
		<p className="text-muted-foreground max-w-md text-center">
			React 19 + Vite + TanStack Router. Feature-based architecture.
		</p>
		<Button>Get Started</Button>
	</main>
);
