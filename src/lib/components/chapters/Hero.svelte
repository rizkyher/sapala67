<script lang="ts">
	import Modal from '$lib/components/ui/Modal.svelte';
	import Photo from '$lib/components/ui/Photo.svelte';
	import Video from '$lib/components/ui/Video.svelte';
	import terrain from '$lib/data/terrain.json';
	import { photoSrc } from '$lib/data/photos';
	import { videos } from '$lib/data/records';
	import { siteData } from '$lib/data/site';
	import HeroScene from '$lib/scenes/HeroScene.svelte';
	import { magnetic, motion } from '$lib/motion';
	import { introDone } from '$lib/motion/shell.svelte';
	import { formatCoord } from '$lib/utils/geo';

	const scroll = { progress: 0 };
	let trailer = $state(false);
	let ring: SVGPathElement;

	// Centre of the 2,300 m contour in its own drawing space.
	const CENTRE = [508, 510];

	const choreography = (node: HTMLElement) =>
		motion(node, ({ gsap }) => {
			const words = gsap.utils.toArray<HTMLElement>('h1 span', node);
			// First visit only: the words rise from behind the mountain once the intro lifts.
			if (!document.documentElement.classList.contains('skip-intro')) {
				gsap.set(words, { yPercent: 120 });
				gsap.set('.enter', { autoAlpha: 0, y: 24 });
				introDone.then(() => {
					gsap.to(words, { yPercent: 0, duration: 1.7, ease: 'expo.out', stagger: 0.12, delay: 0.35 });
					gsap.to('.enter', { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.12, delay: 1.1 });
				});
			}

			const window = { size: 0 };
			const cut = () => {
				const { clientWidth: w, clientHeight: h } = node.firstElementChild as HTMLElement;
				ring.setAttribute('transform', `translate(${w / 2} ${h * 0.46}) scale(${window.size}) translate(${-CENTRE[0]} ${-CENTRE[1]})`);
			};
			cut();
			const cover = () => Math.hypot(innerWidth, innerHeight) / 150;
			gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: node, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } })
				.to(scroll, { progress: 1, duration: 1 }, 0)
				.to('h1', { yPercent: -34, duration: 0.7 }, 0)
				.to('.foreground', { opacity: 0, y: -60, duration: 0.3 }, 0.02)
				.to(window, { size: cover, duration: 0.5, ease: 'power2.in', onUpdate: cut }, 0.42)
				.from('.window img', { scale: 1.35, duration: 0.58 }, 0.42)
				.from('.window p', { opacity: 0, y: 30, duration: 0.1 }, 0.88);
		});
</script>

<section class="hero" data-tone="forest" aria-label="Pembuka" use:choreography>
	<div class="stage grain">
		<div class="sky"></div>
		<h1 class="giant" lang="en"><span>Beyond</span> <span>the</span> <span>Summit.</span></h1>
		<HeroScene state={scroll} />

		<div class="foreground wrap">
			<div class="call enter">
				<p class="lead">{siteData.motto}.</p>
				<div class="actions">
					<a class="btn" href="#tentang" use:magnetic>Mulai pendakian</a>
					<button type="button" class="link" onclick={() => (trailer = true)}>Tonton trailer, {videos.trailer.duration}</button>
				</div>
			</div>
			<dl class="meta enter">
				<div><dt>Gunung Ciremai</dt><dd>{siteData.summitElevation.toLocaleString('id-ID')} mdpl</dd></div>
				<div><dt>Posisi puncak</dt><dd>{formatCoord(-6.892, 108.408)}</dd></div>
				<div><dt>Pelantikan pertama</dt><dd>12 November 2004</dd></div>
			</dl>
			<p class="hint meta enter"><span>Gulir untuk mendaki</span></p>
		</div>

		<svg class="clip" aria-hidden="true"><clipPath id="ring"><path bind:this={ring} d={terrain.ciremai.ring} transform="scale(0)" /></clipPath></svg>
		<div class="window">
			<Photo src={photoSrc('pd24-hutan')} alt="Siswa Pendidikan Dasar bergerak di balik semak hutan pinus Golkar" />
			<p class="wrap"><span class="title">Semua berawal dari satu langkah masuk ke hutan.</span></p>
		</div>
	</div>
</section>

<Modal bind:open={trailer} label={videos.trailer.title}>
	<Video video={videos.trailer} autoplay />
	<p class="p-5">{videos.trailer.title}. <span class="quiet">{videos.trailer.caption}.</span></p>
</Modal>

<style>
	.stage {
		position: relative;
		height: 100svh;
		min-height: 34rem;
		overflow: clip;
		isolation: isolate;
	}
	/* First light behind the peak: dark overhead, warm where the ridge meets the sky. */
	.sky {
		position: absolute;
		inset: 0;
		background: linear-gradient(#101812 0%, #26352c 26%, #5b6350 46%, #a98f66 62%, #c98a55 72%);
	}
	h1 {
		position: absolute;
		inset: clamp(5.5rem, 13svh, 9rem) 0 auto;
		display: flex;
		justify-content: center;
		gap: 0.2em;
		overflow: clip;
		overflow-clip-margin: 0.1em;
		font-size: min(12.8vw, 40svh);
		font-weight: 900;
		line-height: 0.78;
		white-space: nowrap;
	}
	h1 span {
		display: block;
	}
	.foreground {
		position: absolute;
		inset: auto 0 0;
		z-index: 2;
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 1.5rem 3rem;
		align-items: end;
		padding-bottom: max(2rem, env(safe-area-inset-bottom));
	}
	.call .lead {
		max-width: 20ch;
		font-weight: 600;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1.75rem;
		margin-top: 1.25rem;
	}
	dl {
		display: grid;
		gap: 0.4rem;
	}
	dl div {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 2rem;
	}
	dd {
		color: var(--fg);
		text-align: right;
	}
	.hint {
		grid-column: 1 / -1;
		display: flex;
		align-items: center;
		gap: 1rem;
	}
	.hint::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--line);
	}
	.clip {
		position: absolute;
		width: 0;
		height: 0;
	}
	.window {
		position: absolute;
		inset: 0;
		z-index: 3;
		display: none;
		clip-path: url(#ring);
	}
	.window::after {
		content: '';
		position: absolute;
		inset: 40% 0 0;
		background: linear-gradient(transparent, rgb(16 24 18 / 0.85));
	}
	.window p {
		position: absolute;
		inset: auto 0 clamp(2rem, 7vh, 5rem);
		z-index: 1;
	}
	.window p span {
		display: block;
		max-width: 14ch;
		font-size: var(--text-statement);
	}

	/* The scrubbed push-in exists only where motion is welcome. Everyone else gets one still screen. */
	@media (prefers-reduced-motion: no-preference) {
		:global(html.js) .hero {
			height: 230svh;
		}
		:global(html.js) .stage {
			position: sticky;
			top: 0;
		}
		:global(html.js) .window {
			display: block;
		}
	}

	@media (max-aspect-ratio: 1/1) {
		h1 {
			flex-direction: column;
			gap: 0;
			padding-inline: var(--gutter);
			font-size: min(32vw, 15.5svh);
			line-height: 0.82;
		}
	}
	@media (max-width: 767px) {
		.foreground {
			grid-template-columns: 1fr;
		}
		dl {
			border-top: 1px solid var(--line);
			padding-top: 0.75rem;
			gap: 0.15rem;
		}
		.hint {
			display: none;
		}
	}
	/* On small phones the actions wrap, and the readings would push the motto into the title. */
	@media (max-width: 767px) and (max-height: 640px), (max-width: 379px) and (max-height: 780px) {
		dl {
			display: none;
		}
	}
	/* A phone held sideways: only the title, the motto, and the actions fit, so only they stay. */
	@media (max-height: 539px) and (orientation: landscape) {
		.stage {
			min-height: 0;
		}
		h1 {
			top: calc(var(--nav-h) + 0.5rem);
			font-size: min(12.8vw, 32svh);
		}
		.foreground {
			grid-template-columns: 1fr;
			padding-bottom: max(1rem, env(safe-area-inset-bottom));
		}
		.call {
			display: flex;
			align-items: end;
			justify-content: space-between;
			gap: 1.5rem;
		}
		.actions {
			margin: 0;
		}
		dl,
		.hint {
			display: none;
		}
	}
</style>
