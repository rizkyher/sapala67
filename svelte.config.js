import adapter from '@sveltejs/adapter-cloudflare';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		// Folders, not single files: Cloudflare caps this list at 100 rules and the photo archive alone passes that.
		adapter: adapter({ routes: { include: ['/*'], exclude: ['<build>', '/images/*', '/terrain/*', '/logo.png', '/robots.txt', '/favicon*', '/apple-touch-icon.png'] } }),
		prerender: {
			// Placeholder photos under /images/* are supplied later by the editors;
			// don't fail the build while they're still missing.
			handleHttpError: ({ path, message }) => {
				if (path.startsWith('/images/')) return;
				throw new Error(message);
			}
		}
	}
};

export default config;
