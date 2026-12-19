// The native timer, kept even if a test fakes `setTimeout` later (the clock setup fakes only Date).
const nativeSetTimeout = globalThis.setTimeout;

/** Waits `ms` of real time, whatever the fake timers do. */
export const realDelay = (ms: number) =>
	new Promise<void>((done) => nativeSetTimeout(done, ms));
