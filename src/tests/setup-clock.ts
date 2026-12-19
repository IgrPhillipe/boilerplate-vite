import { beforeEach, vi } from "vitest";

import { NOW } from "@/tests/fixtures/clock";

/**
 * Fakes only Date: it starts at NOW and ticks with real time, so elapsed-time
 * checks still pass; timers stay real.
 */
const fixClock = () => {
	vi.useFakeTimers({ toFake: ["Date"], now: NOW, shouldAdvanceTime: true });
};

fixClock();

// A test may move the clock or restore the real one; the next starts at NOW.
beforeEach(fixClock);
