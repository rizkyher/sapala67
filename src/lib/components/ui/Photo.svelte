<script lang="ts">
	import { resolvePhoto } from '$lib/data/photos';

	type Props = {
		src: string;
		alt: string;
		sizes?: string;
		eager?: boolean;
		/** Keep the photo's own proportions instead of filling the parent. */
		natural?: boolean;
		class?: string;
	};
	let { src, alt, sizes = '100vw', eager = false, natural = false, class: klass = '' }: Props = $props();

	const photo = $derived(resolvePhoto(src));
	let failedSrc = $state('');
	const failed = $derived(!src || failedSrc === src);
	const fit = $derived(natural ? 'block h-auto w-full' : 'block h-full w-full object-cover');
</script>

{#if failed}
	<!-- The caption stands in for a photo that is missing or fails to load. -->
	<span class="flex h-full min-h-40 w-full items-end bg-pine p-5 text-cream {klass}">{alt}</span>
{:else if photo}
	<picture class="contents">
		<source type="image/avif" srcset={photo.avif} {sizes} />
		<source type="image/webp" srcset={photo.webp} {sizes} />
		<img
			class="{fit} {klass}"
			src={photo.fallback}
			{alt}
			width={photo.w}
			height={photo.h}
			style:background-color={photo.tone}
			loading={eager ? 'eager' : 'lazy'}
			fetchpriority={eager ? 'high' : 'auto'}
			decoding="async"
			onerror={() => (failedSrc = src)}
		/>
	</picture>
{:else}
	<img class="{fit} {klass}" {src} {alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onerror={() => (failedSrc = src)} />
{/if}
