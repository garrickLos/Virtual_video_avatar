import { vi } from "vitest";

export function getJsonError_ready(errorText: string) {
	const error = new Error(errorText);
	const jsonfile = new Proxy(
		{},
		{
			get() {
				throw error;
			},
		},
	);
	const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

	return { error, jsonfile, consoleError };
}
