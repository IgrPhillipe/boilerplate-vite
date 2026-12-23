import { setupWorker } from "msw/browser";

import { handlers } from "./handlers";

const worker = setupWorker(...handlers);

/** A call with no handler is only warned about, and goes on to the API. */
export const startWorker = () => worker.start({ onUnhandledFrame: "warn" });
