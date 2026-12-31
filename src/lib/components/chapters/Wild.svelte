<script lang="ts">
	import { flushSync, tick } from 'svelte';
	import { ChevronLeft, ChevronRight } from 'lucide-svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import Photo from '$lib/components/ui/Photo.svelte';
	import Video from '$lib/components/ui/Video.svelte';
	import { videos, type Video as Clip } from '$lib/data/records';
	import type { GalleryItem } from '$lib/server/db';
	import { lines, prefersStill, unveil } from '$lib/motion';
	import { ALL_CATEGORIES } from '$lib/utils/text';
	import { widen } from '$lib/utils/wall';

	type Item = { key: string; alt: string; category: string; span: string; src?: string; clip?: Clip };
	let { items, limit, mark = '' }: { items: GalleryItem[]; limit?: number; mark?: string } = $props();

	const CLIPS = 'Video';
	const all: Item[] = $derived([
		...items.map((item) => ({ key: `foto-${item.id}`, src: item.src, alt: item.alt, category: item.category, span: item.span })),
		...Object.values(videos).map((clip) => ({ key: clip.id, clip, alt: clip.title, category: CLIPS, span: 'col-span-2 row-span-1' }))
	]);
	const categories = $derived([ALL_CATEGORIES, ...new Set(all.map((item) => item.category))]);

	let category = $state(ALL_CATEGORIES);
	const shown = $derived(category === ALL_CATEGORIES ? all.slice(0, limit) : all.filter((item) => item.category === category));

	let open = $state(false);
	let index = $state(0);
	let strip: HTMLDivElement | undefined = $state();
	const thumbs: Record<string, HTMLElement> = $state({});

	/** Morphs between two DOM states where the browser can, and simply applies the change where it cannot. */
	function morph(change: () => unknown) {
		if (!document.startViewTransition || prefersStill()) return void change();
		document.startViewTransition(async () => void (await change()));
	}

	// Tiles open one by one on the first visit. After a filter they are already moving to their new places.
	let filtered = false;
	const arrive = (node: HTMLElement) => (filtered ? undefined : unveil(node));

	function filter(next: string) {
		filtered = true;
		morph(() => flushSync(() => (category = next)));
	}

	async function show(i: number) {
		const thumb = thumbs[shown[i].key];
		thumb.style.viewTransitionName = 'buka-foto';
		morph(async () => {
			thumb.style.viewTransitionName = '';
			index = i;
			open = true;
			await tick();
			strip?.scrollTo({ left: i * strip.clientWidth, behavior: 'instant' });
		});
	}

	function step(by: number) {
		if (!strip) return;
		const next = Math.min(shown.length - 1, Math.max(0, index + by));
		strip.scrollTo({ left: next * strip.clientWidth, behavior: prefersStill() ? 'instant' : 'smooth' });
	}

	function onkeydown(event: KeyboardEvent) {
		const move = { ArrowRight: 1, ArrowLeft: -1, Home: -shown.length, End: shown.length }[event.key];
		if (!move) return;
		event.preventDefault();
		step(move);
	}

	const shape = (span: string) => (span.includes('col-span-2') ? (span.includes('row-span-2') ? 'main' : 'wide') : span.includes('row-span-2') ? 'tall' : 'unit');
	const widened = $derived(widen(shown.map((item) => shape(item.span))));
</script>

<section id="galeri" class="chapter" data-tone="forest" aria-labelledby="galeri-judul">
	<div class="wrap">
		<header>
			{#if mark}<p class="meta">{mark}</p>{/if}
			<h2 id="galeri-judul" class="giant" use:lines>Hidup di alam</h2>
			<div class="tabs" role="group" aria-label="Saring galeri">
				{#each categories as name}
					<button type="button" aria-pressed={category === name} onclick={() => filter(name)}>{name}</button>
				{/each}
			</div>
		</header>

		{#if shown.length}
			<ul class="wall">
				{#each shown as item, i (item.key)}
					<li class={shape(item.span)} class:widened={widened.includes(i)} style:view-transition-name={open ? undefined : `g-${item.key}`}>
						<button type="button" use:arrive bind:this={thumbs[item.key]} onclick={() => show(i)} aria-label={item.clip ? `Putar video ${item.alt} ${item.clip.duration}` : `Perbesar foto: ${item.alt}`}>
							{#if item.clip}
								<img src="https://i.ytimg.com/vi/{item.clip.id}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" referrerpolicy="no-referrer" />
								<span class="label"><strong>{item.alt}</strong> <span class="meta">{item.clip.duration}</span></span>
							{:else}
								<!-- Named by the button and shown in the caption, so a third reading would only repeat it. -->
								<Photo src={item.src ?? ''} alt="" sizes="(min-width: 900px) 50vw, 100vw" />
								<span class="label caption">{item.alt}</span>
							{/if}
						</button>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="lead empty">Belum ada dokumentasi di kategori ini. Foto terbaru biasanya lebih dulu tampil di Instagram.</p>
		{/if}
		{#if limit && category === ALL_CATEGORIES && all.length > limit}
			<a class="btn btn-line more" href="/kegiatan#galeri">Buka seluruh arsip, {all.length} dokumentasi</a>
		{/if}
	</div>
</section>

<Modal bind:open label="Galeri" full {onkeydown}>
	<div class="box">
		<div class="strip" bind:this={strip} onscroll={(event) => (index = Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}>
			{#each shown as item, i (item.key)}
				<figure inert={i !== index}>
					{#if item.clip}
						<div class="screen">{#if i === index}<Video video={item.clip} />{/if}</div>
					{:else if Math.abs(i - index) < 3}
						<div class="print" style:view-transition-name={i === index ? 'buka-foto' : undefined}><Photo src={item.src ?? ''} alt={item.alt} /></div>
					{/if}
				</figure>
			{/each}
		</div>
		<div class="bar">
			<p aria-live="polite">{shown[index]?.alt}{#if shown[index]?.clip}. <span class="quiet">{shown[index].clip?.caption}</span>{/if}</p>
			<span class="meta">{index + 1}/{shown.length}</span>
			<button type="button" onclick={() => step(-1)} disabled={index === 0} aria-label="Sebelumnya"><ChevronLeft aria-hidden="true" /></button>
			<button type="button" onclick={() => step(1)} disabled={index === shown.length - 1} aria-label="Berikutnya"><ChevronRight aria-hidden="true" /></button>
		</div>
	</div>
</Modal>

<style>
	header {
		display: grid;
		gap: 1.5rem;
	}
	.wall {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		grid-auto-flow: dense;
		gap: 0.6rem;
		margin-top: 2.5rem;
	}
	li {
		aspect-ratio: 1;
	}
	.main,
	.wide {
		grid-column: span 2;
		aspect-ratio: 1080 / 889;
	}
	.wide {
		aspect-ratio: 16 / 10;
	}
	.tall {
		grid-row: span 2;
		aspect-ratio: auto;
	}
	@media (max-width: 899px) {
		.widened {
			grid-column: span 2;
			grid-row: auto;
			aspect-ratio: 16 / 10;
		}
	}
	li button {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		overflow: clip;
	}
	li button:focus-visible {
		outline-offset: 2px;
	}
	li :global(img) {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: scale 0.9s var(--ease-out);
	}
	li button:hover :global(img) {
		scale: 1.045;
	}
	.label {
		position: absolute;
		inset: auto 0 0;
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding: 3rem 1rem 0.8rem;
		background: linear-gradient(transparent, rgb(16 24 18 / 0.9));
		text-align: left;
		line-height: 1.3;
	}
	.label .meta {
		color: var(--cream);
	}
	.caption {
		display: none;
	}
	.empty {
		margin-top: 3rem;
		max-width: 36ch;
	}
	.more {
		margin-top: 2.5rem;
	}

	@media (min-width: 900px) {
		.wall {
			grid-template-columns: repeat(12, 1fr);
			grid-auto-rows: clamp(3.5rem, 5.4vw, 7rem);
			gap: 0.75rem;
		}
		li {
			grid-area: span 4 / span 4;
			aspect-ratio: auto;
		}
		.main {
			grid-area: span 7 / span 7;
		}
		.tall {
			grid-area: span 7 / span 5;
		}
		.wide {
			grid-area: span 4 / span 8;
		}
	}
	@media (hover: hover) {
		.caption {
			display: flex;
			opacity: 0;
			transform: translateY(0.5rem);
			transition:
				opacity 0.3s,
				transform 0.5s var(--ease-out);
		}
		li button:hover .caption,
		li button:focus-visible .caption {
			opacity: 1;
			transform: none;
		}
	}

	.box {
		display: grid;
		grid-template-rows: 1fr auto;
		height: 100%;
	}
	.strip {
		display: flex;
		min-height: 0;
		overflow-x: auto;
		overscroll-behavior: contain;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	figure {
		display: grid;
		flex: 0 0 100%;
		min-width: 0;
		padding: 4rem clamp(0rem, 5vw, 5rem) 0.5rem;
		place-items: center;
		scroll-snap-align: center;
		scroll-snap-stop: always;
	}
	.print {
		width: 100%;
		height: 100%;
		min-height: 0;
	}
	.print :global(img) {
		object-fit: contain;
		background: none !important;
	}
	.screen {
		width: min(100%, 130svh);
		aspect-ratio: 16 / 9;
		background: #000;
	}
	.bar {
		display: grid;
		grid-template-columns: 1fr auto auto auto;
		align-items: center;
		gap: 0.75rem;
		min-height: 5rem;
		padding: 0.75rem var(--gutter) max(0.75rem, env(safe-area-inset-bottom));
	}
	.bar p {
		line-height: 1.35;
	}
	.bar button {
		display: grid;
		width: 2.75rem;
		height: 2.75rem;
		place-items: center;
		border-radius: 2px;
		box-shadow: inset 0 0 0 1px var(--field);
	}
	.bar button:hover:not(:disabled) {
		background: var(--fg);
		color: var(--bg);
	}
	.bar button:disabled {
		opacity: 0.35;
	}
</style>
