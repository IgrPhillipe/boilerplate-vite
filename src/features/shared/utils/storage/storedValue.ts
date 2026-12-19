export const readStoredValue = <T>(key: string, fallback: T): T => {
	try {
		const item = window.localStorage.getItem(key);
		return item ? (JSON.parse(item) as T) : fallback;
	} catch {
		return fallback;
	}
};

export const writeStoredValue = <T>(key: string, value: T): void => {
	if (typeof window === "undefined") return;

	window.localStorage.setItem(key, JSON.stringify(value));
};
