<script lang="ts">
	import { page } from '$app/stores';
	import { siteData } from '$lib/data/site';

	type Props = {
		title: string;
		description: string;
		image?: string;
		type?: 'website' | 'article';
		schema?: Record<string, unknown>;
	};
	let { title, description, image = '/images/og.jpg', type = 'website', schema }: Props = $props();

	const url = $derived(siteData.url + ($page.url.pathname === '/' ? '/' : $page.url.pathname.replace(/\/$/, '')));
	const absoluteImage = $derived(new URL(image, siteData.url).href);
	// "<" is escaped so stored titles can never close the script element.
	const json = $derived(schema && JSON.stringify({ '@context': 'https://schema.org', ...schema }).replace(/</g, '\\u003c'));
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:site_name" content={siteData.name} />
	<meta property="og:locale" content="id_ID" />
	<meta property="og:type" content={type} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={absoluteImage} />
	<meta name="twitter:card" content="summary_large_image" />
	{#if json}{@html `<script type="application/ld+json">${json}</` + 'script>'}{/if}
</svelte:head>
