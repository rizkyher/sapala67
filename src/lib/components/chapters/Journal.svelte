<script lang="ts">
	import Cover from '$lib/components/ui/Cover.svelte';
	import type { Article } from '$lib/server/db';
	import { formatDate } from '$lib/utils/dates';
	import { ALL_CATEGORIES, matchArticle, readingTime } from '$lib/utils/text';

	type Props = {
		items: Article[];
		mark?: string;
		heading?: 'h1' | 'h2';
		query?: string;
		category?: string;
		onchange?: (query: string, category: string) => void;
	};
	let { items, mark = '', heading = 'h2', query = $bindable(''), category = $bindable(ALL_CATEGORIES), onchange }: Props = $props();

	const categories = $derived([ALL_CATEGORIES, ...new Set(items.map((item) => item.category))]);
	const found = $derived(items.filter((item) => matchArticle(item, query, category)));
	const lead = $derived(found[0]);
	const rest = $derived(found.slice(1));

	function reset() {
		query = '';
		category = ALL_CATEGORIES;
		onchange?.(query, category);
	}
</script>

<section id="artikel" class="chapter" data-tone="cream" aria-labelledby="jurnal-judul">
	<div class="wrap">
		<header>
			<div>
				{#if mark}<p class="meta">{mark}</p>{/if}
				<svelte:element this={heading} id="jurnal-judul" class="giant">Jurnal</svelte:element>
			</div>
			<form role="search" onsubmit={(event) => event.preventDefault()}>
				<label for="cari-jurnal">Cari catatan</label>
				<input id="cari-jurnal" class="field" type="search" placeholder="kompas, carrier, P3K" bind:value={query} oninput={() => onchange?.(query, category)} />
				<div class="tabs" role="group" aria-label="Saring kategori">
					{#each categories as name}
						<button type="button" aria-pressed={category === name} onclick={() => ((category = name), onchange?.(query, category))}>{name}</button>
					{/each}
				</div>
			</form>
		</header>
		<p class="sr-only" aria-live="polite">{found.length} catatan ditemukan</p>

		{#if lead}
			<a class="lead-story" href="/artikel/{lead.slug}">
				<span class="cover" style:view-transition-name="artikel-{lead.slug}"><Cover image={lead.image} category={lead.category} sizes="(min-width: 1024px) 62vw, 100vw" /></span>
				<span class="words">
					<span class="meta">{lead.category}, {readingTime(lead.content)}</span>
					<span class="statement">{lead.title}</span>
					<span>{lead.excerpt}</span>
				</span>
			</a>
			<ul>
				{#each rest as item (item.id)}
					<li>
						<a href="/artikel/{item.slug}">
							<span class="cover" style:view-transition-name="artikel-{item.slug}"><Cover image={item.image} category={item.category} sizes="(min-width: 700px) 20rem, 40vw" /></span>
							<span class="title">{item.title}</span>
							<span class="meta">{item.category}, {readingTime(item.content)}<br /><time datetime={item.date}>{formatDate(item.date)}</time></span>
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			<div class="empty">
				<p class="title">{items.length ? 'Tidak ada catatan yang cocok.' : 'Catatan lapangan belum diterbitkan.'}</p>
				{#if items.length}<button type="button" class="link" onclick={reset}>Tampilkan semua catatan</button>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	section {
		padding-top: clamp(3rem, 6vw, 7rem);
	}
	header {
		display: grid;
		gap: 2rem;
		align-items: end;
	}
	header .meta {
		margin-bottom: 1rem;
	}
	form label {
		font-weight: 650;
	}
	form .tabs {
		margin-top: 0.5rem;
	}
	.cover {
		display: block;
		overflow: clip;
	}
	.cover :global(img),
	.cover :global(svg) {
		transition: scale 0.9s var(--ease-out);
	}
	a:hover .cover :global(img),
	a:hover .cover :global(svg) {
		scale: 1.04;
	}
	.lead-story {
		display: grid;
		margin-top: clamp(2rem, 4vw, 4rem);
	}
	.lead-story .cover {
		aspect-ratio: 1080 / 760;
	}
	.words {
		display: grid;
		gap: 1rem;
		align-content: end;
		padding: clamp(1.5rem, 3vw, 3rem);
		background: var(--sand);
	}
	.words .meta {
		color: var(--forest);
	}
	.words .statement {
		font-size: clamp(2.5rem, 1.8rem + 3vw, 5rem);
	}
	ul {
		display: grid;
		gap: 2rem clamp(1rem, 2.4vw, 2.5rem);
		margin-top: clamp(2.5rem, 5vw, 5rem);
	}
	li a {
		display: grid;
		grid-template-columns: 38% 1fr;
		gap: 0.35rem 1.1rem;
		align-content: start;
	}
	li .cover {
		grid-row: 1 / 3;
		aspect-ratio: 1;
	}
	li .title {
		align-self: end;
		font-size: clamp(1.6rem, 1.3rem + 1vw, 2.25rem);
	}
	li a:hover .title,
	.lead-story:hover .statement {
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.12em;
	}
	.empty {
		padding-block: 5rem 3rem;
	}
	@media (min-width: 700px) {
		ul {
			grid-template-columns: repeat(6, 1fr);
		}
		li {
			grid-column: span 3;
		}
	}
	@media (min-width: 1024px) {
		header {
			grid-template-columns: 7fr 5fr;
		}
		.lead-story {
			grid-template-columns: 8fr 4fr;
		}
		/* Five notes under the lead sit as two and three, not as a row of equals. */
		li {
			grid-column: span 2;
		}
		li:nth-child(5n + 1),
		li:nth-child(5n + 2) {
			grid-column: span 3;
		}
		li a {
			grid-template-columns: 9.5rem 1fr;
		}
	}
</style>
