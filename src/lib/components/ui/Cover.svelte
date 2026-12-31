<script lang="ts">
	import Photo from './Photo.svelte';
	import Plate from './Plate.svelte';
	import type { PlateKind } from '$lib/data/activities';

	/** An article's photo, or a drawing from its subject when it has none. */
	let { image, category, alt = '', sizes, eager = false }: { image: string; category: string; alt?: string; sizes?: string; eager?: boolean } = $props();

	const plates: Record<string, PlateKind> = { Konservasi: 'rings', Teknik: 'search', Keselamatan: 'search', 'Tips & Trik': 'route', Sejarah: 'contour' };
</script>

{#if image}
	<Photo src={image} {alt} {sizes} {eager} />
{:else}
	<Plate kind={plates[category] ?? 'contour'} />
{/if}
