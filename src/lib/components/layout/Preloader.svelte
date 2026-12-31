<script lang="ts">
	import { onMount } from 'svelte';
	import terrain from '$lib/data/terrain.json';
	import { siteData } from '$lib/data/site';
	import { finishIntro, sceneReady } from '$lib/motion/shell.svelte';

	const SHORTEST = 1300;
	const LONGEST = 3200;
	const EXIT = 1100;

	let elevation = $state(0);
	let phase = $state<'climb' | 'leave' | 'gone'>('climb');

	// A forest-coloured sheet with the real 2,300 m contour cut out of it. Scaling it up opens the page.
	const sheet = `M-60000 -60000H60000V60000H-60000z${terrain.ciremai.ring}`;

	onMount(() => {
		if (document.documentElement.classList.contains('skip-intro')) {
			phase = 'gone';
			finishIntro();
			return;
		}
		let loaded = 0;
		const parts = [document.fonts.ready, sceneReady, new Promise((r) => (document.readyState === 'complete' ? r(0) : addEventListener('load', r, { once: true })))];
		for (const part of parts) part.then(() => loaded++);

		const started = performance.now();
		let shown = 0;
		let id = requestAnimationFrame(function step(now) {
			const spent = now - started;
			const actual = spent > LONGEST ? 1 : (loaded + 0.4) / (parts.length + 0.4);
			shown += (Math.min(actual, spent / SHORTEST) - shown) * 0.14;
			elevation = Math.round(Math.min(1, shown * 1.01) * siteData.summitElevation);
			if (shown < 0.99) {
				id = requestAnimationFrame(step);
				return;
			}
			leave();
		});
		let timer: ReturnType<typeof setTimeout>;
		function leave() {
			phase = 'leave';
			try {
				localStorage.setItem('sapala67-intro', '1');
			} catch {
				// Private mode: the intro simply plays again next time.
			}
			finishIntro();
			timer = setTimeout(() => {
				phase = 'gone';
				document.documentElement.classList.add('skip-intro');
			}, EXIT);
		}
		return () => {
			cancelAnimationFrame(id);
			clearTimeout(timer);
			finishIntro();
		};
	});
</script>

{#if phase !== 'gone'}
	<div class="intro" class:leave={phase === 'leave'} aria-hidden="true">
		<svg class="sheet" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice"><path fill-rule="evenodd" d={sheet} /></svg>
		<svg class="lines"><use href="/terrain/ciremai.svg#kontur" /></svg>
		<img src="/images/emblem-192.webp" alt="" width="192" height="192" />
		<p class="meta"><span>{elevation.toLocaleString('id-ID')}</span> mdpl</p>
	</div>
{/if}

<style>
	.intro {
		position: fixed;
		inset: 0;
		z-index: 100;
		display: none;
		place-items: center;
		background: var(--forest);
		color: var(--cream);
	}
	:global(html.js:not(.skip-intro)) .intro {
		display: grid;
	}
	:global(html:has(.intro:not(.leave))):not(.skip-intro) {
		overflow: hidden;
	}
	.intro > * {
		grid-area: 1 / 1;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.sheet {
		visibility: hidden;
		fill: var(--forest);
	}
	.sheet path {
		transform: scale(0.02);
		transform-origin: 508px 510px;
	}
	.lines {
		fill: none;
		stroke: var(--moss);
		stroke-width: 1;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		opacity: 0.55;
		animation: draw 2.2s var(--ease-in-out) forwards;
	}
	.lines use {
		vector-effect: non-scaling-stroke;
	}
	img {
		position: relative;
		width: clamp(6.5rem, 12vw, 9rem);
		height: auto;
		animation: arrive 1s var(--ease-out) 0.25s both;
	}
	p {
		position: absolute;
		bottom: max(2rem, env(safe-area-inset-bottom));
		font-variant-numeric: tabular-nums;
	}
	p span {
		color: var(--cream);
	}

	.leave {
		background: none;
		pointer-events: none;
	}
	.leave .sheet {
		visibility: visible;
	}
	.leave .sheet path {
		transform: scale(16);
		transition: transform 1.1s cubic-bezier(0.7, 0, 0.3, 1);
	}
	.leave .lines {
		opacity: 0;
		transform: scale(1.5);
		transition:
			opacity 0.45s,
			transform 0.7s var(--ease-in-out);
	}
	.leave img,
	.leave p {
		opacity: 0;
		animation: none;
		transition: opacity 0.25s;
	}
	@keyframes draw {
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes arrive {
		from {
			opacity: 0;
			clip-path: circle(0%);
		}
		to {
			opacity: 1;
			clip-path: circle(75%);
		}
	}
</style>
