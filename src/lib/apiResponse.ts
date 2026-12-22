import { type ResponsePromise, SchemaValidationError } from "ky";
import type { z } from "zod";

/**
 * The API answered with success, but not with what the schema expects, so a
 * screen can tell this apart from ky's `HTTPError`. It carries the endpoint and
 * nothing of the answer, which may hold personal data.
 */
export class ApiResponseError extends Error {
	override name = "ApiResponseError";
	readonly endpoint: string;

	constructor(endpoint: string) {
		super(`Unexpected response from ${endpoint}`);
		this.endpoint = endpoint;
	}
}

interface ParseResponseOptions<Schema extends z.ZodType> {
	/** The method and path, for the error: `GET users/7`. */
	endpoint: string;
	schema: Schema;
}

/** The JSON body of a call, checked against `schema`. */
export const parseResponse = async <Schema extends z.ZodType>(
	call: ResponsePromise,
	{ endpoint, schema }: ParseResponseOptions<Schema>,
): Promise<z.output<Schema>> => {
	try {
		return (await call.json(schema)) as z.output<Schema>;
	} catch (error) {
		// A body that isn't JSON is a SyntaxError, whose message quotes it.
		if (
			error instanceof SchemaValidationError ||
			error instanceof SyntaxError
		) {
			// biome-ignore lint/style/useErrorCause: the cause would carry the answer
			throw new ApiResponseError(endpoint);
		}
		throw error;
	}
};
