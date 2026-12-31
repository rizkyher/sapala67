import { getDB } from '$lib/server/platform';
import { listArticles } from '$lib/server/db';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ platform }) => ({ articles: await listArticles(getDB(platform), true) });
