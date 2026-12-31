<script lang="ts">
	import Photo from '$lib/components/ui/Photo.svelte';
	import { siteData } from '$lib/data/site';
	import type { EventItem } from '$lib/server/db';
	import { lines } from '$lib/motion';
	import { eventStatus, formatRange, jakartaToday, sortEvents } from '$lib/utils/dates';

	let { items, limit, mark = '' }: { items: EventItem[]; limit?: number; mark?: string } = $props();

	const today = jakartaToday();
	const sorted = $derived(sortEvents(items, today).map((event) => ({ ...event, status: eventStatus(event, today) })));
	const ahead = $derived(sorted.filter((event) => event.status !== 'selesai'));
	const done = $derived(sorted.filter((event) => event.status === 'selesai').slice(0, limit));
	const label = { berlangsung: 'Sedang berlangsung', mendatang: 'Akan datang' };
</script>

<section id="agenda" class="chapter" data-tone="cream" aria-labelledby="agenda-judul">
	<div class="wrap layout">
		<header>
			{#if mark}<p class="meta">{mark}</p>{/if}
			<h2 id="agenda-judul" class="statement" use:lines>Agenda ekspedisi</h2>
		</header>

		<div class="ahead">
			{#each ahead as event (event.id)}
				<a href="/event/{event.slug}" class="next">
					<span class="status">{label[event.status as 'berlangsung' | 'mendatang']}</span>
					<span class="statement">{event.title}</span>
					<span class="meta">{formatRange(event.start_date, event.end_date)}<br />{event.location}</span>
				</a>
			{:else}
				<div class="none">
					<h3 class="title">Belum ada jadwal baru yang dibuka.</h3>
					<p>Tanggal berikutnya diumumkan lebih dulu di Instagram. Setelah dipastikan, jadwalnya muncul di sini.</p>
					<a class="btn" href={siteData.social.instagram} target="_blank" rel="noreferrer">Pantau di Instagram</a>
				</div>
			{/each}
		</div>

		{#if done.length}
			<div class="done">
				<h3>Sudah dijalani</h3>
				<ol>
					{#each done as event (event.id)}
						<li>
							<a href="/event/{event.slug}">
								<time class="meta" datetime={event.start_date}>{formatRange(event.start_date, event.end_date)}</time>
								<span class="title">{event.title}</span>
								<span class="quiet">{event.location}</span>
								<span class="thumb" style:view-transition-name="agenda-{event.slug}"><Photo src={event.image} alt="" sizes="12rem" /></span>
							</a>
						</li>
					{/each}
				</ol>
				{#if limit && sorted.length - ahead.length > limit}<a class="link" href="/kegiatan#agenda">Lihat semua agenda</a>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.layout {
		display: grid;
		gap: clamp(2rem, 5vw, 4rem);
	}
	header {
		display: grid;
		gap: 1.5rem;
	}
	.next,
	.none {
		display: grid;
		gap: 1.25rem;
		justify-items: start;
		padding: clamp(1.5rem, 4vw, 3.5rem);
		background: var(--forest);
		color: var(--cream);
	}
	.next + .next {
		margin-top: 0.75rem;
	}
	.next .meta {
		color: #b3b9a3;
	}
	.next .statement {
		transition: translate 0.5s var(--ease-out);
	}
	.next:hover .statement {
		translate: 0.75rem 0;
	}
	.status {
		color: var(--signal);
		font-weight: 700;
	}
	.none p {
		max-width: 40ch;
	}
	.none .btn {
		margin-top: 0.75rem;
	}
	.none .btn:hover {
		background: var(--cream) !important;
		color: var(--forest) !important;
	}
	.done h3 {
		margin-bottom: 0.75rem;
		font-weight: 700;
	}
	ol {
		border-top: 1px solid var(--fg);
	}
	li {
		border-bottom: 1px solid var(--line);
	}
	li a {
		display: grid;
		grid-template-columns: 1fr 6.5rem;
		column-gap: 1rem;
		align-items: center;
		padding-block: 1.1rem;
	}
	li a > :not(.thumb) {
		grid-column: 1;
	}
	li .title {
		font-size: clamp(1.75rem, 1.3rem + 1.6vw, 2.75rem);
		transition: translate 0.45s var(--ease-out);
	}
	li a:hover .title {
		translate: 0.75rem 0;
	}
	.thumb {
		grid-area: 1 / 2 / 4 / 3;
		width: 100%;
		aspect-ratio: 4 / 3;
		overflow: clip;
	}
	.thumb :global(img) {
		transition: scale 0.7s var(--ease-out);
	}
	li a:hover .thumb :global(img) {
		scale: 1.08;
	}
	@media (min-width: 1024px) {
		.layout {
			grid-template-columns: 5fr 7fr;
			column-gap: clamp(3rem, 6vw, 7rem);
		}
		header {
			grid-column: 1;
		}
		.ahead {
			grid-column: 1;
			align-self: start;
			position: sticky;
			top: 6rem;
		}
		.done {
			grid-area: 1 / 2 / 3 / 3;
		}
	}
	@media (min-width: 1280px) {
		li a {
			grid-template-columns: 11.5rem 1fr 10rem;
			padding-block: 1.4rem;
		}
		li a > :not(.thumb, time) {
			grid-column: 2;
		}
		li a > time {
			grid-area: 1 / 1 / 3 / 2;
			align-self: start;
			padding-top: 0.6rem;
		}
		.thumb {
			grid-area: 1 / 3 / 3 / 4;
		}
	}
</style>
