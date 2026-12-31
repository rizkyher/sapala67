const OPEN_ADMIN_ROUTES = ['/admin/login', '/admin/setup'];

/** Admin routes are closed unless listed above, so a page added later is protected from the start. */
export const needsLogin = (routeId: string | null): boolean =>
	routeId !== null && (routeId === '/admin' || routeId.startsWith('/admin/')) && !OPEN_ADMIN_ROUTES.includes(routeId);
