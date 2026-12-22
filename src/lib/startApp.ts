const MOCKS_FAILED =
	"Mocks were requested (VITE_ENABLE_MOCKS=on) but the mock worker failed to start, so the app didn't load. See the console for the cause.";

interface StartAppOptions {
	/** Starts the mock worker; left out when mocks are off. */
	startMocks?: () => Promise<void>;
	render: () => void;
	root: HTMLElement;
}

/**
 * Renders the app, after the mock worker when there is one, so no call leaves
 * before its mock. A worker that fails leaves a message instead of the app:
 * without it the calls would reach the real API unnoticed.
 */
export const startApp = async ({
	startMocks,
	render,
	root,
}: StartAppOptions) => {
	try {
		await startMocks?.();
	} catch (error) {
		console.error(MOCKS_FAILED, error);
		const alert = document.createElement("p");
		alert.setAttribute("role", "alert");
		alert.textContent = MOCKS_FAILED;
		root.replaceChildren(alert);
		return;
	}
	render();
};
