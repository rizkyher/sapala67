import type { Handle } from '@sveltejs/kit';
import { validateSession, SESSION_COOKIE } from '$lib/server/auth';

// Cloudflare applies static/_headers to files only, so rendered pages need the same four set here.
const SECURITY_HEADERS = {
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'X-Frame-Options': 'SAMEORIGIN',
	'Permissions-Policy': 'geolocation=(), microphone=(), camera=()'
};

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = null;

	const db = event.platform?.env?.DB;
	const sessionId = event.cookies.get(SESSION_COOKIE);

	if (db && sessionId) {
		try {
			event.locals.user = await validateSession(db, sessionId);
		} catch {
			event.locals.user = null;
		}
	}

	const response = await resolve(event);
	for (const [name, value] of Object.entries(SECURITY_HEADERS)) response.headers.set(name, value);
	return response;
};
