<script lang="ts">
	import ActivityDetail from '$lib/components/ui/ActivityDetail.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import Photo from '$lib/components/ui/Photo.svelte';
	import Plate from '$lib/components/ui/Plate.svelte';
	import { activities, type Activity } from '$lib/data/activities';
	import { photoSrc } from '$lib/data/photos';
	import terrain from '$lib/data/terrain.json';
	import { lines, motion } from '$lib/motion';

	let selected = $state<Activity | null>(null);
	let open = $state(false);
	/** Set when enlarged text leaves too little room for the picture. The sheets then become an ordinary list. */
	let plain = $state(false);
	let marker: HTMLElement;
	let readout: HTMLElement;

	// Panel widths in vw. Uneven on purpose: no two neighbours share a silhouette.
	const intro = 58;
	const widths = [47, 41, 55, 44, 35, 47, 42, 53];
	const track = intro + widths.reduce((sum, w) => sum + w, 0) + 8;

	// The ground under the track is the true west to east section through Ciremai's summit.
	const { profile } = terrain.ciremai;
	const top = Math.max(...profile);
	const ground = profile.map((h, i) => `${(i / (profile.length - 1)) * 1000} ${100 - (h / top) * 96}`).join('L');
	const heightAt = (t: number) => {
		const x = Math.min(0.9999, Math.max(0, t)) * (profile.length - 1);
		const i = Math.floor(x);
		return profile[i] + (profile[i + 1] - profile[i]) * (x - i);
	};

	const show = (activity: Activity) => {
		selected = activity;
		open = true;
	};

	const travel = (node: HTMLElement) =>
		motion(node, ({ gsap, ScrollTrigger }) => {
			gsap.matchMedia().add('(min-width: 1024px) and (min-height: 600px)', () => {
				const strip = node.querySelector<HTMLElement>('.track')!;
				const pin = node.querySelector<HTMLElement>('.pin')!;
				const hills = node.querySelector<HTMLElement>('.ground')!;
				const distance = () => strip.scrollWidth - pin.clientWidth;
				const place = () => {
					const shift = -Number(gsap.getProperty(strip, 'x'));
					const h = heightAt((shift + pin.clientWidth / 2) / strip.scrollWidth);
					marker.style.transform = `translateY(${-(h / top) * 0.96 * hills.clientHeight}px)`;
					readout.textContent = `${Math.round(h).toLocaleString('id-ID')} mdpl`;
				};
				const tween = gsap.to(strip, {
					x: () => -distance(),
					ease: 'none',
					scrollTrigger: { trigger: node, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true, onUpdate: place, onRefresh: place }
				});
				for (const media of node.querySelectorAll('.media')) {
					gsap.fromTo(media.firstElementChild, { xPercent: -5 }, { xPercent: 5, ease: 'none', scrollTrigger: { trigger: media, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
				}
				// Tabbing to a panel that is off to the side scrolls the page to where that panel is centred.
				const follow = (event: FocusEvent) => {
					const panel = (event.target as HTMLElement).closest<HTMLElement>('article');
					if (!panel || !(event.target as HTMLElement).matches(':focus-visible')) return;
					pin.scrollLeft = 0;
					const st = tween.scrollTrigger!;
					const share = Math.min(1, Math.max(0, (panel.offsetLeft - (pin.clientWidth - panel.offsetWidth) / 2) / distance()));
					scrollTo({ top: st.start + share * (st.end - st.start) });
				};
				strip.addEventListener('focusin', follow);
				ScrollTrigger.refresh();
				return () => strip.removeEventListener('focusin', follow);
			});

			gsap.matchMedia().add('(max-width: 1023px) and (min-height: 540px)', () => {
				const sheets = gsap.utils.toArray<HTMLElement>('article', node);
				if (sheets.some((sheet) => sheet.querySelector<HTMLElement>('.media')!.offsetHeight < 140)) {
					plain = true;
					return;
				}
				const heading = node.querySelector('header')!;
				// Measured from the heading, because a stuck sheet reports where it is stuck instead of where it belongs.
				const top = (i: number) => heading.getBoundingClientRect().bottom + scrollY + i * sheets[i].offsetHeight;
				sheets.forEach((sheet, i) => {
					const arrival = { start: () => top(i) - innerHeight, end: () => top(i), scrub: true, invalidateOnRefresh: true };
					gsap.fromTo(sheet.querySelector('.media > div'), { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: arrival });
					if (i) gsap.fromTo(sheets[i - 1], { '--shade': 0 }, { '--shade': 0.7, ease: 'none', scrollTrigger: { ...arrival } });
				});
				// A sheet reached by keyboard may lie under later ones, so the page scrolls to where it is on top.
				const uncover = (event: FocusEvent) => {
					const i = sheets.findIndex((sheet) => sheet.contains(event.target as Node));
					if (i >= 0 && (event.target as HTMLElement).matches(':focus-visible')) scrollTo({ top: top(i) });
				};
				node.addEventListener('focusin', uncover);
				return () => node.removeEventListener('focusin', uncover);
			});
		});
</script>

<section id="kegiatan" class="journey" class:plain data-tone="sand" aria-labelledby="perjalanan" style:--track="{track}vw" use:travel>
	<div class="pin">
		<div class="track">
			<header style:--w="{intro}vw">
				<p class="meta">02 Perjalanan</p>
				<h2 id="perjalanan" class="statement" use:lines>Delapan cara belajar membaca alam.</h2>
				<p class="lead">Dari meja peta sampai lorong gua. Setiap latihan dirancang agar anggota siap di medan dan berguna saat pulang.</p>
			</header>
			{#each activities as activity, i (activity.slug)}
				<article style:--w="{widths[i]}vw">
					<div class="media">
						<div>
							{#if activity.photo}
								<Photo src={photoSrc(activity.photo)} alt="Dokumentasi {activity.title}" sizes="(min-width: 1024px) 48vw, 100vw" />
							{:else if activity.plate}
								<Plate kind={activity.plate} />
							{/if}
						</div>
						{#if activity.plateNote}<p class="meta note">{activity.plateNote}</p>{/if}
					</div>
					<h3 class="statement" class:long={activity.title.length > 20}>{activity.title}</h3>
					<p>{activity.description}</p>
					<button type="button" class="link" onclick={() => show(activity)}>Buka catatan<span class="sr-only"> {activity.title}</span></button>
				</article>
			{/each}
			<svg class="ground" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="M{ground}L1000 100L0 100z" /></svg>
		</div>
		<div class="walker" aria-hidden="true" bind:this={marker}><span class="meta" bind:this={readout}></span></div>
	</div>
</section>

<Modal bind:open label={selected?.title ?? 'Kegiatan'} tone="cream">
	{#if selected}<ActivityDetail activity={selected} onleave={() => (open = false)} />{/if}
</Modal>

<style>
	.journey {
		overflow-x: clip;
	}
	.track {
		display: grid;
		gap: clamp(4.5rem, 14vw, 7rem);
		padding: var(--space-chapter) var(--gutter);
	}
	header {
		display: grid;
		gap: 1.5rem;
	}
	header .lead {
		max-width: 34ch;
	}
	article {
		display: grid;
		justify-items: start;
	}
	.media {
		position: relative;
		width: 100%;
		aspect-ratio: 4 / 3.6;
		overflow: clip;
	}
	.media > div {
		width: 110%;
		height: 100%;
		margin-left: -5%;
	}
	article:nth-of-type(even) .media {
		width: 82%;
		margin-left: 18%;
		aspect-ratio: 1;
	}
	.note {
		position: absolute;
		inset: auto 0 0;
		max-width: none;
		margin: 0;
		padding: 2.5rem 1.25rem 0.9rem;
		background: linear-gradient(transparent, var(--plate, var(--forest)) 60%);
		color: var(--cream);
	}
	h3 {
		margin-top: 0.22em;
		font-size: clamp(3rem, 1.8rem + 5vw, 5.75rem);
	}
	article > p {
		margin-top: 0.85rem;
		max-width: 38ch;
	}
	.ground,
	.walker {
		display: none;
	}

	/* Phones and tablets with motion: every activity is a full sheet, and the next one slides over it. */
	@media (max-width: 1023px) and (min-height: 540px) and (prefers-reduced-motion: no-preference) {
		:global(html.js) .journey:not(.plain) .track {
			display: block;
			padding: var(--space-chapter) 0 0;
		}
		:global(html.js) .journey:not(.plain) header {
			padding: 0 var(--gutter) 3.5rem;
		}
		:global(html.js) .journey:not(.plain) article {
			position: sticky;
			top: 0;
			height: 100svh;
			/* The picture gives up height first, so larger text never runs out of its sheet. */
			grid-template-rows: minmax(0, 1fr);
			grid-auto-rows: auto;
			padding: 0 var(--gutter) max(1.5rem, env(safe-area-inset-bottom));
			overflow: clip;
			background: var(--bg);
		}
		/* Neighbouring drawings alternate their ground, so the edge between two sheets stays visible. */
		:global(html.js) .journey:not(.plain) article:nth-of-type(even) {
			--plate: var(--pine);
		}
		:global(html.js) .journey:not(.plain) article::after {
			content: '';
			position: absolute;
			inset: 0;
			background: var(--forest);
			opacity: var(--shade, 0);
			pointer-events: none;
		}
		:global(html.js) .journey:not(.plain) article .media,
		:global(html.js) .journey:not(.plain) article:nth-of-type(even) .media {
			width: calc(100% + var(--gutter) * 2);
			height: 100%;
			margin-inline: calc(var(--gutter) * -1);
			aspect-ratio: auto;
		}
		:global(html.js) .journey:not(.plain) .media > div {
			width: 100%;
			margin: 0;
		}
		:global(html.js) .journey:not(.plain) article h3 {
			margin-top: 0.35em;
			font-size: clamp(3.25rem, 15vw, 6.5rem);
		}
		:global(html.js) .journey:not(.plain) article h3.long {
			font-size: clamp(2.75rem, 12vw, 6rem);
		}
	}

	/* A phone held sideways: picture and text share the row, so neither is taller than the screen. */
	@media (max-width: 1023px) and (max-height: 539px) and (orientation: landscape) {
		article,
		article:nth-of-type(even) {
			grid-template-columns: 5fr 6fr;
			column-gap: 2rem;
			align-content: center;
		}
		article .media,
		article:nth-of-type(even) .media {
			grid-row: 1 / 4;
			width: 100%;
			height: min(76svh, 20rem);
			margin: 0;
			aspect-ratio: auto;
		}
		article > :not(.media) {
			grid-column: 2;
		}
	}

	/* Wide screens with motion: the section is as tall as the walk is long. */
	@media (min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference) {
		:global(html.js) .journey {
			height: calc(var(--track) - 100vw + 100svh);
			overflow: visible;
		}
		:global(html.js) .pin {
			position: sticky;
			top: 0;
			height: 100svh;
			overflow: clip;
		}
		:global(html.js) .track {
			position: relative;
			display: flex;
			gap: 0;
			width: var(--track);
			height: 100%;
			padding: 0;
			will-change: transform;
		}
		:global(html.js) header,
		:global(html.js) article {
			position: relative;
			z-index: 1;
			width: var(--w);
			flex: none;
			align-content: start;
			padding: 11svh 5vw 0 var(--gutter);
		}
		:global(html.js) header {
			align-content: center;
			padding-block: 0 20svh;
		}
		:global(html.js) .media {
			height: 45svh;
			aspect-ratio: auto;
		}
		:global(html.js) article:nth-of-type(even) {
			padding-top: 15svh;
		}
		:global(html.js) article:nth-of-type(even) .media {
			width: 100%;
			height: 40svh;
			margin-left: 0;
			aspect-ratio: auto;
		}
		:global(html.js) article:nth-of-type(3n) .media {
			height: 48svh;
		}
		:global(html.js) article h3 {
			font-size: min(5.6vw, 11.5svh);
		}
		:global(html.js) article h3.long {
			font-size: min(4.1vw, 9svh);
		}
		:global(html.js) article > p {
			margin-top: 0.5rem;
		}
		/* Every third panel leads with its name, so the line of images never settles into a row. */
		:global(html.js) article:nth-of-type(3n + 2) h3 {
			order: -1;
			margin: 0 0 0.22em;
		}
		:global(html.js) .ground {
			position: absolute;
			inset: auto 0 0;
			display: block;
			width: 100%;
			height: 19svh;
			fill: rgb(16 24 18 / 0.16);
		}
		:global(html.js) .walker {
			position: absolute;
			left: 50%;
			bottom: 0;
			display: block;
			width: 0.75rem;
			height: 0.75rem;
			margin: 0 0 -0.375rem -0.375rem;
			border-radius: 50%;
			background: var(--forest);
		}
		:global(html.js) .walker span {
			position: absolute;
			top: 1.1rem;
			left: 0;
			padding: 0.1rem 0.5rem;
			white-space: nowrap;
			background: var(--forest);
			color: var(--cream);
		}
	}
</style>
