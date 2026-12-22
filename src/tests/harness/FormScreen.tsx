import { useState } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { useZodForm } from "@/features/shared";

const schema = z.object({
	name: z.string().trim().min(1, "Name is required"),
	age: z.coerce.number().min(18, "Must be 18 or older"),
});

/** A form for the `useZodForm` journey: the app has none yet. */
export const FormScreen = () => {
	const [sent, setSent] = useState("");
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useZodForm({ schema });

	return (
		<main>
			<form
				noValidate
				onSubmit={(event) =>
					void handleSubmit((values) => setSent(JSON.stringify(values)))(event)
				}
			>
				<label>
					Name <input {...register("name")} />
				</label>
				<p>{errors.name?.message}</p>
				<label>
					Age <input {...register("age")} />
				</label>
				<p>{errors.age?.message}</p>
				<Button type="submit">Send</Button>
			</form>
			<output>{sent}</output>
		</main>
	);
};
