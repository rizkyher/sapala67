<script lang="ts">
	import Cover from '$lib/components/ui/Cover.svelte';
	import Seo from '$lib/components/ui/Seo.svelte';
	import Share from '$lib/components/ui/Share.svelte';
	import { resolvePhoto } from '$lib/data/photos';
	import { siteData } from '$lib/data/site';
	import { formatDate } from '$lib/utils/dates';
	import { paragraphs, readingTime } from '$lib/utils/text';

	let { data } = $props();
	const article = $derived(data.article);
	const body = $derived(paragraphs(article.content));
	const url = $derived(`${siteData.url}/artikel/${article.slug}`);
	const image = $derived(resolvePhoto(article.image)?.full ?? (article.image || undefined));
</script>

<Seo
	title="{article.title} | {siteData.name}"
	description={article.excerpt}
	{image}
	type="article"
	schema={{
		'@type': 'Article',
		headline: article.title,
		description: article.excerpt,
		datePublished: article.date,
		articleSection: article.category,
		author: { '@type': 'Organization', name: article.author },
		publisher: { '@type': 'Organization', name: siteData.fullName, url: siteData.url },
		mainEntityOfPage: url
	}}
/>

<article data-tone="cream">
	<header class="wrap">
		<a class="link" href="/artikel">Semua catatan</a>
		<h1 class="statement">{article.title}</h1>
	</header>
	<div class="cover" style:view-transition-name="artikel-{article.slug}">
		<Cover image={article.image} category={article.category} alt="" sizes="100vw" eager />
	</div>
	<div class="wrap body">
		<dl class="meta">
			<div><dt>Terbit</dt><dd><time datetime={article.date}>{formatDate(article.date)}</time></dd></div>
			<div><dt>Penulis</dt><dd>{article.author}</dd></div>
			<div><dt>Kategori</dt><dd><a href="/artikel?kategori={encodeURIComponent(article.category)}">{article.category}</a></dd></div>
			<div><dt>Panjang</dt><dd>{readingTime(article.content)}</dd></div>
		</dl>
		<div class="text">
			{#each body as paragraph, i}<p class:lead={i === 0}>{paragraph}</p>{/each}
			<Share title={article.title} {url} />
		</div>
	</div>
</article>

{#if data.related.length}
	<section class="related" data-tone="sand" aria-labelledby="lanjut">
		<div class="wrap">
			<h2 id="lanjut" class="title">Lanjut membaca</h2>
			<ul>
				{#each data.related as item (item.id)}
					<li>
						<a href="/artikel/{item.slug}">
							<span class="title">{item.title}</span>
							<span class="meta">{item.category}, {readingTime(item.content)}</span>
						</a>
					</li>
				{/each}
			</ul>
		</div>
	</section>
{/if}

<style>
	header {
		display: grid;
		gap: 1rem;
		justify-items: start;
		padding-top: calc(var(--nav-h) + clamp(2rem, 5vw, 5rem));
	}
	h1 {
		max-width: 16ch;
	}
	.cover {
		height: clamp(16rem, 60vw, 82svh);
		margin-top: clamp(2rem, 5vw, 4.5rem);
		overflow: clip;
	}
	.body {
		display: grid;
		gap: 2.5rem;
		padding-block: clamp(2.5rem, 6vw, 6rem) var(--space-chapter);
	}
	dl {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.25rem;
		align-content: start;
	}
	dt {
		color: var(--fg-2);
	}
	dd {
		color: var(--fg);
		font-size: 1rem;
	}
	dd a {
		text-decoration: underline;
		text-underline-offset: 0.3em;
	}
	.text {
		display: grid;
		gap: 1.6rem;
		max-width: 38rem;
		font-size: clamp(1.125rem, 1.05rem + 0.35vw, 1.3125rem);
		line-height: 1.65;
	}
	.text .lead {
		font-size: clamp(1.5rem, 1.2rem + 1.2vw, 2.125rem);
		line-height: 1.3;
	}
	.text :global(.share) {
		margin-top: 1.5rem;
		padding-top: 1.25rem;
		border-top: 1px solid var(--line);
		font-size: var(--text-body);
	}
	.related {
		padding-block: clamp(3.5rem, 7vw, 7rem);
	}
	.related h2 {
		margin-bottom: 1.5rem;
	}
	.related li {
		border-top: 1px solid var(--line);
	}
	.related li a {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.25rem 2rem;
		padding-block: 1.1rem;
	}
	.related li .title {
		font-size: clamp(1.75rem, 1.2rem + 2.4vw, 3.5rem);
		font-weight: 650;
		transition: translate 0.45s var(--ease-out);
	}
	.related li a:hover .title {
		translate: 1rem 0;
	}
	@media (min-width: 1024px) {
		.body {
			grid-template-columns: 4fr 8fr;
		}
		dl {
			position: sticky;
			top: calc(var(--nav-h) + 2rem);
			align-self: start;
			grid-template-columns: 1fr;
		}
	}
</style>
