import { error } from '@sveltejs/kit';
import { getDB } from '$lib/server/platform';
import { getEvent } from '$lib/server/db';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, platform }) => {
	const event = await getEvent(getDB(platform), params.slug);
	if (!event || !event.published) throw error(404, 'Agenda tidak ditemukan');
	return { event };
};
