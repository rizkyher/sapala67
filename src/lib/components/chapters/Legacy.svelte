<script lang="ts">
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';
	import Photo from '$lib/components/ui/Photo.svelte';
	import { photoSrc } from '$lib/data/photos';
	import { milestones } from '$lib/data/records';
	import { lines, motion, prefersStill, unveil } from '$lib/motion';

	let active = $state(0);
	let duration = $state(0);
	const entries: HTMLElement[] = $state([]);

	/** The trail is drawn down to the reading line, the height at which an entry becomes current. */
	const trail = (node: HTMLElement) =>
		motion(node, ({ gsap }) => {
			gsap.fromTo(node, { '--trail': 0 }, { '--trail': 1, ease: 'none', scrollTrigger: { trigger: node, start: 'top 46%', end: 'bottom 46%', scrub: true } });
		});

	onMount(() => {
		if (!prefersStill()) duration = 520;
		const observer = new IntersectionObserver(
			() => (active = Math.max(0, entries.findLastIndex((entry) => entry.getBoundingClientRect().top < innerHeight * 0.46))),
			// Reaches far above the screen so a jump to the end still counts every entry it skipped.
			{ rootMargin: '100000px 0px -54% 0px' }
		);
		for (const entry of entries) observer.observe(entry);
		return () => observer.disconnect();
	});
</script>

<section id="jejak" class="chapter" data-tone="pine" aria-labelledby="jejak-judul">
	<div class="wrap">
		<header>
			<p class="meta">04 Jejak</p>
			<h2 id="jejak-judul" class="statement" use:lines>Dua dekade, ditulis oleh yang berjalan.</h2>
		</header>
		<div class="walk">
			<div class="year" aria-hidden="true">
				{#key active}
					<span class="giant" class:span={milestones[active].gap} in:fly={{ y: '60%', duration }} out:fly={{ y: '-60%', duration }}>{milestones[active].year}</span>
				{/key}
			</div>
			<ol use:trail>
				{#each milestones as item, i}
					<li bind:this={entries[i]} class:gap={item.gap} class:on={active === i} class:passed={i <= active}>
						<p class="small meta">{item.year}</p>
						<h3 class="title">{item.title}</h3>
						<p>{item.body}</p>
						{#if item.photo}<div class="photo" use:unveil><Photo src={photoSrc(item.photo)} alt="Bendera SAPALA 67 di antara pohon pinus" sizes="(min-width: 1024px) 40vw, 100vw" /></div>{/if}
						{#if item.link}
							<a class="link" href={item.link.href} target={item.link.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{item.link.label}</a>
						{/if}
					</li>
				{/each}
			</ol>
		</div>
	</div>
</section>

<style>
	header {
		display: grid;
		gap: 1.5rem;
	}
	h2 {
		max-width: 13ch;
	}
	.year {
		display: none;
	}
	ol {
		margin-top: 3.5rem;
	}
	li {
		position: relative;
		display: grid;
		gap: 0.75rem;
		justify-items: start;
		padding: 0 0 3.5rem 1.75rem;
		border-left: 1px solid var(--field);
	}
	li::before {
		content: '';
		position: absolute;
		top: 0.35rem;
		left: -6px;
		width: 11px;
		height: 11px;
		border-radius: 50%;
		background: var(--cream);
	}
	li.gap {
		border-left-style: dashed;
	}
	li.gap::before {
		background: var(--pine);
		box-shadow: inset 0 0 0 2px var(--cream);
	}
	li p {
		max-width: 46ch;
	}
	.photo {
		width: 100%;
		margin-top: 0.75rem;
		aspect-ratio: 1080 / 545;
	}

	/* On phones the years stand in the text itself and light up as the trail reaches them. */
	@media (max-width: 1023px) {
		ol {
			position: relative;
		}
		ol::before {
			content: '';
			position: absolute;
			inset: 0.35rem auto 0 0;
			z-index: 1;
			width: 3px;
			margin-left: -1px;
			background: var(--signal);
			transform: scaleY(var(--trail, 1));
			transform-origin: top;
		}
		li::before {
			z-index: 2;
			transition: background-color 0.3s;
		}
		li.passed::before {
			background: var(--signal);
		}
		li .small {
			color: var(--fg-2);
			font-family: var(--font-display);
			font-size: clamp(3.5rem, 17vw, 6.5rem);
			font-weight: 900;
			line-height: 0.8;
			transition:
				color 0.5s,
				translate 0.7s var(--ease-out);
		}
		li:not(.passed) .small {
			translate: 1rem 0;
		}
		li.passed .small {
			color: var(--sand);
		}
	}

	@media (min-width: 1024px) {
		.walk {
			display: grid;
			grid-template-columns: 1.15fr 1fr;
			gap: 4rem;
		}
		.year {
			position: sticky;
			top: 0;
			display: grid;
			height: 100svh;
			align-items: center;
			overflow: clip;
		}
		.year span {
			grid-area: 1 / 1;
			font-size: clamp(12rem, 26vw, 28rem);
			color: var(--sand);
			letter-spacing: -0.03em;
			white-space: nowrap;
		}
		.year .span {
			font-size: clamp(7rem, 13.5vw, 15rem);
		}
		ol {
			margin: 0;
			padding-block: 34svh 30svh;
		}
		li {
			min-height: 56svh;
			align-content: start;
			opacity: 0.7;
			transition: opacity 0.4s;
		}
		li:last-child {
			min-height: 0;
			padding-bottom: 0;
		}
		li.on,
		li:focus-within {
			opacity: 1;
		}
		li .small {
			position: absolute;
			overflow: hidden;
			width: 1px;
			height: 1px;
			clip-path: inset(50%);
		}
	}
</style>
