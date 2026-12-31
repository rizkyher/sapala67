import type { SubmitFunction } from '@sveltejs/kit';

/** Asks before a destructive form is sent. It has to run inside enhance, which ignores a prevented submit event. */
export const askFirst =
	(question: string): SubmitFunction =>
	({ cancel }) => {
		if (!confirm(question)) cancel();
	};
