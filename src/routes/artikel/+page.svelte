<script lang="ts">
	import { replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import Journal from '$lib/components/chapters/Journal.svelte';
	import Seo from '$lib/components/ui/Seo.svelte';
	import { ALL_CATEGORIES } from '$lib/utils/text';

	let { data } = $props();
	const asked = page.url.searchParams;
	let query = $state(asked.get('cari') ?? '');
	let category = $state(asked.get('kategori') ?? ALL_CATEGORIES);

	/** Keeps the filter in the address, so a filtered list can be shared or reloaded. */
	function remember() {
		const params = new URLSearchParams();
		if (query.trim()) params.set('cari', query.trim());
		if (category !== ALL_CATEGORIES) params.set('kategori', category);
		replaceState(params.size ? `?${params}` : page.url.pathname, page.state);
	}
</script>

<Seo title="Jurnal lapangan SAPALA 67" description="Catatan tentang pendakian, navigasi, konservasi, dan keselamatan di alam bebas dari SAPALA 67 Tasikmalaya." />

<div class="page">
	<Journal items={data.articles} heading="h1" bind:query bind:category onchange={remember} />
</div>

<style>
	.page :global(section) {
		padding-top: calc(var(--nav-h) + clamp(3rem, 7vw, 7rem));
	}
</style>
