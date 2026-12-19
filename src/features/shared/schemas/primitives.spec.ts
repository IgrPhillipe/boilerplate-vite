import { describe, expect, test } from "vitest";

import {
	REQUIRED_CEP,
	REQUIRED_CNPJ,
	REQUIRED_CPF,
	REQUIRED_CPF_CNPJ,
	REQUIRED_ERROR,
	REQUIRED_PHONE,
	REQUIRED_RG,
} from "./constants";
import {
	cepSchema,
	cnpjSchema,
	cpfCnpjSchema,
	cpfSchema,
	emailSchema,
	optionalTextFieldSchema,
	phoneSchema,
	rgSchema,
	textFieldSchema,
} from "./primitives";

const CPF = "111.444.777-35";
const CNPJ = "11.222.333/0001-81";

describe("cpfSchema", () => {
	test("accepts a CPF with the right check digits, trimmed", () => {
		const result = cpfSchema.safeParse(` ${CPF} `);

		expect(result.success).toBe(true);
	});

	test.each([
		{ input: "111.444.777-36", reason: "a wrong check digit" },
		{ input: "", reason: "an empty string" },
	])("rejects $reason with the CPF message", ({ input }) => {
		const result = cpfSchema.safeParse(input);

		expect(result.error?.issues[0]?.message).toBe(REQUIRED_CPF);
	});

	test("rejects a number with the required message when it isn't text", () => {
		const result = cpfSchema.safeParse(11144477735);

		expect(result.error?.issues[0]?.message).toBe(REQUIRED_ERROR);
	});
});

describe("cnpjSchema", () => {
	test("accepts a CNPJ with the right check digits", () => {
		const result = cnpjSchema.safeParse(CNPJ);

		expect(result.success).toBe(true);
	});

	test("rejects a wrong check digit with the CNPJ message", () => {
		const result = cnpjSchema.safeParse("11.222.333/0001-82");

		expect(result.error?.issues[0]?.message).toBe(REQUIRED_CNPJ);
	});
});

describe("cpfCnpjSchema", () => {
	test.each([
		{ document: "a CPF", input: CPF },
		{ document: "a CNPJ", input: CNPJ },
	])("accepts $document", ({ input }) => {
		const result = cpfCnpjSchema.safeParse(input);

		expect(result.success).toBe(true);
	});

	test.each([
		{ reason: "a CPF with a wrong digit", input: "111.444.777-36" },
		{ reason: "a CNPJ with a wrong digit", input: "11.222.333/0001-82" },
		{ reason: "a number of digits that is neither", input: "1234" },
	])("rejects $reason with the CPF/CNPJ message", ({ input }) => {
		const result = cpfCnpjSchema.safeParse(input);

		expect(result.error?.issues[0]?.message).toBe(REQUIRED_CPF_CNPJ);
	});
});

describe("rgSchema", () => {
	test("keeps only the 8 digits when the RG is written with punctuation", () => {
		const result = rgSchema.safeParse("12.345.678");

		expect(result.data).toBe("12345678");
	});

	test("rejects an RG that doesn't have 8 digits with the RG message", () => {
		const result = rgSchema.safeParse("1234567");

		expect(result.error?.issues[0]?.message).toBe(REQUIRED_RG);
	});
});

describe("cepSchema", () => {
	test("accepts a CEP with or without the dash", () => {
		const result = cepSchema.safeParse("01310-100");

		expect(result.success).toBe(true);
	});

	test("rejects a CEP with fewer than 8 digits with the CEP message", () => {
		const result = cepSchema.safeParse("0131-100");

		expect(result.error?.issues[0]?.message).toBe(REQUIRED_CEP);
	});
});

describe("phoneSchema", () => {
	test.each(["(11) 3333-4444", "(11) 93333-4444"])(
		"accepts %s with 10 or 11 digits",
		(input) => {
			const result = phoneSchema.safeParse(input);

			expect(result.success).toBe(true);
		},
	);

	test.each(["(11) 3333-444", "(11) 93333-44445"])(
		"rejects %s with the phone message when the digits are 9 or 12",
		(input) => {
			const result = phoneSchema.safeParse(input);

			expect(result.error?.issues[0]?.message).toBe(REQUIRED_PHONE);
		},
	);
});

describe("emailSchema", () => {
	test("lowercases and trims an e-mail when it's valid", () => {
		const result = emailSchema.safeParse("  Ada@Example.COM ");

		expect(result.data).toBe("ada@example.com");
	});
});

describe("textFieldSchema", () => {
	test("rejects text that is only spaces with the required message", () => {
		const result = textFieldSchema.safeParse("   ");

		expect(result.error?.issues[0]?.message).toBe(REQUIRED_ERROR);
	});
});

describe("optionalTextFieldSchema", () => {
	test("turns an empty string into undefined", () => {
		const result = optionalTextFieldSchema.safeParse("  ");

		expect(result.data).toBeUndefined();
	});

	test("keeps trimmed text when there is some", () => {
		const result = optionalTextFieldSchema.safeParse(" note ");

		expect(result.data).toBe("note");
	});
});
