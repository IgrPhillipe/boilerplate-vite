// Captured when this module loads, before any fake timer is installed.
const nativeSetTimeout = globalThis.setTimeout;

/** Waits `ms` of real time, whatever the fake timers do. */
export const realDelay = (ms: number) =>
	new Promise<void>((done) => nativeSetTimeout(done, ms));
