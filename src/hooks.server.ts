import { redirect, type Handle } from '@sveltejs/kit';
import { validateSession, SESSION_COOKIE } from '$lib/server/auth';
import { needsLogin } from '$lib/utils/access';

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

	// The layout guard covers page views only: form actions and data requests can run without it.
	if (!event.locals.user && needsLogin(event.route.id)) throw redirect(303, '/admin/login');

	const response = await resolve(event);
	for (const [name, value] of Object.entries(SECURITY_HEADERS)) response.headers.set(name, value);
	return response;
};
