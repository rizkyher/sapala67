<script lang="ts">
	import Photo from '$lib/components/ui/Photo.svelte';
	import Seo from '$lib/components/ui/Seo.svelte';
	import Share from '$lib/components/ui/Share.svelte';
	import { resolvePhoto } from '$lib/data/photos';
	import { siteData } from '$lib/data/site';
	import { eventStatus, formatRange } from '$lib/utils/dates';
	import { paragraphs } from '$lib/utils/text';

	let { data } = $props();
	const event = $derived(data.event);
	const status = $derived(eventStatus(event));
	const url = $derived(`${siteData.url}/event/${event.slug}`);
	const label = { berlangsung: 'Sedang berlangsung', mendatang: 'Akan datang', selesai: 'Sudah dijalani' };
	const image = $derived(resolvePhoto(event.image)?.full ?? (event.image || undefined));
</script>

<Seo
	title="{event.title} | {siteData.name}"
	description={event.description}
	{image}
	type="article"
	schema={{
		'@type': 'Event',
		name: event.title,
		description: event.description,
		startDate: event.start_date,
		...(event.end_date && { endDate: event.end_date }),
		location: { '@type': 'Place', name: event.location, address: event.location },
		organizer: { '@type': 'Organization', name: siteData.fullName, url: siteData.url }
	}}
/>

<article data-tone="forest">
	<div class="sheet">
		<div class="photo" style:view-transition-name="agenda-{event.slug}"><Photo src={event.image} alt="" sizes="(min-width: 1024px) 50vw, 100vw" eager /></div>
		<div class="log">
			<a class="link" href="/kegiatan#agenda">Semua agenda</a>
			<h1 class="statement">{event.title}</h1>
			<dl>
				<div><dt>Status</dt><dd class:open={status !== 'selesai'}>{label[status]}</dd></div>
				<div><dt>Tanggal</dt><dd><time datetime={event.start_date}>{formatRange(event.start_date, event.end_date)}</time></dd></div>
				{#if event.location}<div><dt>Lokasi</dt><dd>{event.location}</dd></div>{/if}
				<div><dt>Jenis</dt><dd>{event.category}</dd></div>
			</dl>
			<p class="lead">{event.description}</p>
			{#each paragraphs(event.content) as paragraph}<p>{paragraph}</p>{/each}
			<a class="btn" href="/#kontak">{status === 'selesai' ? 'Tanya soal kegiatan berikutnya' : 'Tanya soal pendaftaran'}</a>
			<Share title={event.title} {url} />
		</div>
	</div>
</article>

<style>
	.sheet {
		display: grid;
	}
	.photo {
		position: relative;
		height: 58svh;
		overflow: clip;
	}
	/* Shades the top of the photo, where the navigation sits. */
	.photo::after {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		height: calc(var(--nav-h) * 2);
		background: linear-gradient(rgb(16 24 18 / 0.82) 45%, transparent);
	}
	.log {
		display: grid;
		gap: 1.5rem;
		align-content: center;
		justify-items: start;
		padding: 2rem var(--gutter) var(--space-chapter);
	}
	dl {
		width: 100%;
		border-bottom: 1px solid var(--line);
	}
	dl div {
		display: grid;
		grid-template-columns: 7rem 1fr;
		padding-block: 0.75rem;
		border-top: 1px solid var(--line);
	}
	dt {
		color: var(--fg-2);
	}
	dd {
		font-weight: 650;
	}
	dd.open {
		color: var(--accent);
	}
	.log > p {
		max-width: 56ch;
	}
	@media (min-width: 1024px) {
		.sheet {
			grid-template-columns: 1fr 1fr;
		}
		.photo {
			position: sticky;
			top: 0;
			height: 100svh;
		}
		.log {
			min-height: 100svh;
			padding: calc(var(--nav-h) + 3rem) var(--gutter) 5rem clamp(2.5rem, 5vw, 6rem);
		}
	}
</style>
