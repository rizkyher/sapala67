<script lang="ts">
	import Modal from '$lib/components/ui/Modal.svelte';
	import Photo from '$lib/components/ui/Photo.svelte';
	import Video from '$lib/components/ui/Video.svelte';
	import { photoSrc } from '$lib/data/photos';
	import { videos } from '$lib/data/records';
	import { coreValues, siteData } from '$lib/data/site';
	import { drift, lines, motion, unveil } from '$lib/motion';
	import { yearsSince } from '$lib/utils/dates';

	let interview = $state(false);

	// The sentence darkens word by word at reading pace, tied to the scroll.
	const read = (node: HTMLElement) =>
		motion(node, ({ gsap, SplitText }) => {
			SplitText.create(node, {
				type: 'words',
				autoSplit: true,
				onSplit: (self) =>
					gsap.from(self.words, {
						opacity: 0.16,
						stagger: 0.1,
						ease: 'none',
						scrollTrigger: { trigger: node, start: 'top 82%', end: 'bottom 55%', scrub: true }
					})
			});
		});

	const count = (node: HTMLElement) =>
		motion(node, ({ gsap }) => {
			gsap.from(node, { textContent: 0, duration: 1.6, ease: 'power3.out', snap: { textContent: 1 }, scrollTrigger: { trigger: node, start: 'top 85%', once: true } });
		});
</script>

<section id="tentang" class="chapter" data-tone="cream" aria-labelledby="asal-mula">
	<div class="wrap grid">
		<p class="meta mark">01 Asal Mula</p>
		<h2 id="asal-mula" class="statement" use:read>Pada 12 November 2004, angkatan pertama dilantik di puncak Gunung Ciremai.</h2>

		<figure class="portrait" use:unveil>
			<div use:drift={6}><Photo src={photoSrc('pd24-siswa')} alt="Siswa Pendidikan Dasar mendengarkan arahan di hutan pinus" sizes="(min-width: 1024px) 42vw, 100vw" /></div>
		</figure>
		<div class="story">
			<p class="lead">{siteData.aboutIntro}</p>
			<p>{siteData.aboutStory}</p>
			<a class="link" href="/tentang">Baca sejarah dan nilai kami</a>
		</div>

		<p class="tally">
			<b use:count>{yearsSince(siteData.foundedOn)}</b> tahun berjalan. Angkatan <span class="pair">ke-<b use:count>{siteData.latestAngkatan}</b></span> baru masuk
			medan. Keanggotaannya berlaku <strong>seumur hidup.</strong>
		</p>

		<ol class="values" aria-label="Nilai dasar">
			{#each coreValues as value}
				<li>
					<h3 class="statement" use:lines>{value.title}</h3>
					<p>{value.description}</p>
				</li>
			{/each}
		</ol>

		<button type="button" class="interview" onclick={() => (interview = true)}>
			<img src="https://i.ytimg.com/vi/{videos.interview.id}/maxresdefault.jpg" alt="" width="1280" height="720" loading="lazy" referrerpolicy="no-referrer" />
			<span class="caption">
				<span class="title">Dengarkan dari perintisnya.</span>
				<span>{videos.interview.caption}</span>
				<span class="meta">Putar wawancara, {videos.interview.duration}</span>
			</span>
		</button>
	</div>
</section>

<Modal bind:open={interview} label={videos.interview.title}>
	<Video video={videos.interview} autoplay />
	<p class="p-5">{videos.interview.title}. <span class="quiet">{videos.interview.caption}</span></p>
</Modal>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(12, 1fr);
		column-gap: clamp(1rem, 2vw, 2rem);
	}
	.grid > * {
		grid-column: 1 / -1;
	}
	.mark {
		margin-bottom: 1.5rem;
	}
	h2 {
		max-width: 19ch;
	}
	.portrait {
		margin: clamp(2.5rem, 7vw, 6rem) calc(var(--gutter) * -1) 0 20%;
		min-width: 0;
		/* Without an explicit stretch, the height cap also narrows the photo and it leaves the right edge. */
		justify-self: stretch;
		max-height: 90svh;
		aspect-ratio: 1080 / 889;
		overflow: clip;
	}
	.portrait > div {
		height: 112%;
		margin-top: -6%;
	}
	.story {
		display: grid;
		gap: 1.25rem;
		justify-items: start;
		margin-top: 2.5rem;
	}
	.tally {
		margin-top: clamp(5rem, 11vw, 11rem);
		font-family: var(--font-display);
		font-size: clamp(2.25rem, 1.2rem + 4.2vw, 5.5rem);
		font-weight: 650;
		line-height: 1;
		text-wrap: wrap;
	}
	.tally b {
		font-size: clamp(7rem, 21vw, 21rem);
		font-weight: 900;
		line-height: 0.74;
		letter-spacing: -0.02em;
		font-variant-numeric: tabular-nums;
	}
	.tally .pair {
		white-space: nowrap;
	}
	.tally strong {
		color: var(--accent);
		font-weight: 850;
	}
	.values {
		margin-top: clamp(4rem, 10vw, 9rem);
		border-top: 1px solid var(--line);
	}
	.values li {
		display: grid;
		gap: 0.5rem 2rem;
		padding-block: 1.25rem;
		border-bottom: 1px solid var(--line);
	}
	.values h3 {
		font-size: clamp(2.75rem, 1.5rem + 4.5vw, 6rem);
		transition: translate 0.5s var(--ease-out);
	}
	.values li:hover h3 {
		translate: 1.25rem 0;
	}
	.values p {
		max-width: 42ch;
		color: var(--fg-2);
	}
	.interview {
		position: relative;
		margin-top: clamp(4rem, 9vw, 8rem);
		text-align: left;
	}
	.interview img {
		width: 100%;
		height: auto;
		background: var(--pine);
		transition: filter 0.4s;
	}
	.interview:hover img {
		filter: brightness(1.12);
	}
	.caption {
		display: grid;
		gap: 0.35rem;
		padding: 1.5rem;
		background: var(--forest);
		color: var(--cream);
	}
	.caption .meta {
		margin-top: 0.75rem;
		color: var(--signal);
	}
	@media (min-width: 1024px) {
		.mark {
			grid-area: 1 / 1 / 2 / 3;
			padding-top: 1rem;
		}
		.grid h2 {
			grid-area: 1 / 3 / 2 / -1;
		}
		.portrait {
			grid-column: 8 / -1;
			grid-row: 2;
			margin-left: 0;
		}
		.story {
			grid-column: 3 / 7;
			grid-row: 2;
			align-self: end;
			margin-top: 8rem;
		}
		.tally {
			grid-column: 1 / -1;
		}
		.values {
			grid-column: 3 / -1;
		}
		.values li {
			grid-template-columns: 1.3fr 1fr;
			align-items: center;
		}
		.interview {
			grid-column: 1 / 11;
		}
		.caption {
			position: absolute;
			right: -12%;
			bottom: 2.5rem;
			width: min(24rem, 40%);
			padding: 2rem;
		}
	}
	/* Beside the altimeter the photo stops at the text margin. */
	@media (min-width: 1280px) {
		.portrait {
			margin-right: 0;
		}
	}
</style>
