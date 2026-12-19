import { useState } from "react";

import {
	readStoredValue,
	writeStoredValue,
} from "@/features/shared/utils/storage";

export const useLocalStorage = <T>(key: string, initialValue: T) => {
	const [storedValue, setStoredValue] = useState<T>(() =>
		readStoredValue(key, initialValue),
	);

	const setValue = (value: T | ((val: T) => T)) => {
		const valueToStore = value instanceof Function ? value(storedValue) : value;
		setStoredValue(valueToStore);
		writeStoredValue(key, valueToStore);
	};

	return [storedValue, setValue] as const;
};
