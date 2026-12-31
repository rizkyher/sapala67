<script lang="ts">
	import { onMount } from 'svelte';
	import terrain from '$lib/data/terrain.json';
	import { prefersStill } from '$lib/motion';
	import { markSceneReady } from '$lib/motion/shell.svelte';
	import type { Bounds } from '$lib/utils/geo';

	/** Scroll through the hero, 0 to 1. A plain object so GSAP can write to it every frame. */
	let { state: scroll }: { state: { progress: number } } = $props();

	let holder: HTMLDivElement;
	let canvas: HTMLCanvasElement;
	let live = $state(false);

	const mix = (a: number, b: number, t: number) => a + (b - a) * t;

	onMount(() => {
		const { saveData } = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection ?? {};
		if (prefersStill() || saveData) return markSceneReady();

		let stop: (() => void) | undefined;
		let gone = false;
		const pointer = { x: 0, y: 0 };
		const eased = { x: 0, y: 0 };
		const onpointer = (event: PointerEvent) => {
			if (event.pointerType !== 'mouse') return;
			pointer.x = event.clientX / innerWidth - 0.5;
			pointer.y = event.clientY / innerHeight - 0.5;
		};

		async function run() {
			const { createTerrain, whileVisible } = await import('./terrain');
			const small = innerWidth < 768;
			const scene = await createTerrain({
				canvas,
				src: '/terrain/ciremai.png',
				bounds: terrain.ciremai.bounds as Bounds,
				lift: 1.55,
				step: small ? 2 : 1,
				fov: 34,
				interval: 100,
				haze: [0.44, 0.4, 0.31],
				fog: [10.5, 21],
				near: [1.5, 8],
				edge: 0.04
			});
			if (gone) return scene.destroy();

			let tall = 0;
			let low = 0;
			const fit = () => {
				const { clientWidth: w, clientHeight: h } = holder;
				// A tall screen widens the lens and tilts up, which seats the peak under the stacked headline.
				// Every screen of 3:4 or narrower gets the same camera, so one still image can match them all.
				tall = Math.min(1, Math.max(0, (1.25 - w / h) / 0.5));
				// A phone held sideways keeps the title just under the bar, so the peak moves down to clear it.
				low = h < 540 && w > h ? 0.75 : 0;
				scene.resize(w, h, Math.min(62, 34 * Math.max(1, 1.37 / (w / h))));
			};
			const resizer = new ResizeObserver(fit);
			resizer.observe(holder);
			fit();

			let born = 0;
			const release = whileVisible(holder, (time) => {
				born ||= time;
				const p = scroll.progress;
				const age = Math.min(1, (time - born) / 4.5);
				eased.x += (pointer.x - eased.x) * 0.04;
				eased.y += (pointer.y - eased.y) * 0.04;
				const angle = 0.32 + Math.sin(time * 0.09) * 0.035 + eased.x * 0.12 - p * 0.5;
				const distance = mix(10.4, 6.4, p);
				scene.camera.position.set(Math.sin(angle) * distance, mix(2.5, 7.4, p) - eased.y * 0.5, Math.cos(angle) * distance);
				scene.camera.lookAt([0, mix(3.3 + tall * 1.05 + low, 3.6, p), 0]);
				// The orange line is the climb: it rises to the shoulder on arrival, then follows the scroll to the crater.
				scene.uniforms.uSweep.value = mix(300, 2300, 1 - (1 - age) ** 3) + p * 720;
				scene.render();
				if (!live) {
					live = true;
					markSceneReady();
				}
			});
			stop = () => {
				release();
				resizer.disconnect();
				scene.destroy();
			};
		}

		addEventListener('pointermove', onpointer, { passive: true });
		run().catch((error) => {
			console.warn('3D terrain unavailable, keeping the still image.', error);
			markSceneReady();
		});
		return () => {
			gone = true;
			removeEventListener('pointermove', onpointer);
			stop?.();
		};
	});
</script>

<div class="scene" class:live bind:this={holder} aria-hidden="true">
	<picture>
		<source media="(max-aspect-ratio: 1/1)" type="image/avif" srcset="/images/ciremai-tall.avif" />
		<source media="(max-aspect-ratio: 1/1)" srcset="/images/ciremai-tall.webp" />
		<source type="image/avif" srcset="/images/ciremai-wide.avif" />
		<img src="/images/ciremai-wide.webp" alt="" width="2376" height="1080" fetchpriority="high" />
	</picture>
	<canvas bind:this={canvas}></canvas>
</div>

<style>
	.scene,
	.scene > * {
		position: absolute;
		inset: 0;
	}
	img,
	canvas {
		width: 100%;
		height: 100%;
	}
	/* Both stills are wider than any screen they serve, so they always fit by height, exactly like the camera. */
	img {
		object-fit: cover;
		object-position: 50% 100%;
		transition: opacity 0.6s 0.2s;
	}
	@media (max-height: 539px) and (orientation: landscape) {
		img {
			transform: translateY(11.7%);
		}
	}
	canvas {
		opacity: 0;
		transition: opacity 0.6s;
	}
	.live canvas {
		opacity: 1;
	}
	.live img {
		opacity: 0;
	}
</style>
