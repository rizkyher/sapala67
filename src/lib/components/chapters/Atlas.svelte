<script lang="ts">
	import { onMount } from 'svelte';
	import Photo from '$lib/components/ui/Photo.svelte';
	import terrain from '$lib/data/terrain.json';
	import { photoSrc } from '$lib/data/photos';
	import { atlas } from '$lib/data/records';
	import { lines, prefersStill } from '$lib/motion';
	import { formatCoord, project, type Bounds } from '$lib/utils/geo';

	const bounds = terrain.atlas.bounds as Bounds;
	const HOME: [number, number, number] = [3, 2, 4];

	let selected = $state(0);
	let live = $state(false);
	let stage: HTMLDivElement;
	let canvas: HTMLCanvasElement;
	const pins: HTMLElement[] = $state([]);
	const place = $derived(atlas[selected]);

	/** Orbit around the chosen place. The visitor's drag adds to yaw and pitch. */
	const REST = { yaw: 0.35, pitch: 0.62 };
	const view = { ...REST };
	let focus = -1;

	function choose(index: number) {
		selected = index;
		focus = index;
	}

	function overview() {
		focus = -1;
		Object.assign(view, REST);
	}

	function drag(event: PointerEvent) {
		if (!live || !event.isPrimary) return;
		let { clientX: x, clientY: y } = event;
		canvas.setPointerCapture(event.pointerId);
		const move = (e: PointerEvent) => {
			view.yaw = Math.max(-0.9, Math.min(1.3, view.yaw - (e.clientX - x) * 0.004));
			view.pitch = Math.max(0.36, Math.min(1.15, view.pitch + (e.clientY - y) * 0.003));
			[x, y] = [e.clientX, e.clientY];
		};
		const end = () => {
			canvas.removeEventListener('pointermove', move);
			canvas.removeEventListener('pointerup', end);
			canvas.removeEventListener('pointercancel', end);
		};
		canvas.addEventListener('pointermove', move);
		canvas.addEventListener('pointerup', end);
		canvas.addEventListener('pointercancel', end);
	}

	onMount(() => {
		if (prefersStill()) return;
		let stop: (() => void) | undefined;
		let gone = false;

		async function run() {
			const { createTerrain, whileVisible } = await import('$lib/scenes/terrain');
			const { Vec3 } = await import('ogl');
			const scene = await createTerrain({
				canvas,
				src: '/terrain/atlas.png',
				bounds,
				lift: 4,
				step: innerWidth < 768 ? 2 : 1,
				fov: 32,
				interval: 200,
				haze: [0.063, 0.094, 0.071],
				fog: [135, 250],
				near: [0, 1],
				edge: 0.05
			});
			if (gone) return scene.destroy();

			const places = atlas.map((p) => scene.place(p.lat, p.lon));
			const fit = () => scene.resize(stage.clientWidth, stage.clientHeight, stage.clientWidth < stage.clientHeight ? 46 : 32);
			const resizer = new ResizeObserver(fit);
			resizer.observe(stage);
			fit();

			const target = new Vec3(4, 2, 4);
			const eased = { yaw: 0.9, pitch: 0.9, distance: 190 };
			const goal = new Vec3();
			const spot = new Vec3();
			const release = whileVisible(stage, (time) => {
				const close = focus >= 0;
				goal.set(...HOME);
				// Lean toward the chosen place, never all the way: every other flag has to stay within reach.
				const roomy = stage.clientWidth >= 1280;
				if (close) goal.lerp(places[focus], roomy ? 0.3 : 0.12);
				target.lerp(goal, 0.05);
				eased.yaw += (view.yaw + Math.sin(time * 0.12) * 0.03 - eased.yaw) * 0.06;
				eased.pitch += (view.pitch - eased.pitch) * 0.06;
				eased.distance += ((close ? (roomy ? 112 : 121) : 128) - eased.distance) * 0.045;
				const flat = Math.cos(eased.pitch) * eased.distance;
				const wide = stage.clientWidth >= 1024 ? eased.distance * 0.07 : 0;
				// Wide screens look right of the target and above it, which seats the map between heading and card.
				// Narrow ones look below it, which lifts the map up to the heading.
				const side: [number, number] = [Math.cos(eased.yaw) * wide, -Math.sin(eased.yaw) * wide];
				scene.camera.position.set(target.x + side[0] + Math.sin(eased.yaw) * flat, target.y + Math.sin(eased.pitch) * eased.distance, target.z + side[1] + Math.cos(eased.yaw) * flat);
				scene.camera.lookAt([target.x + side[0], target.y + eased.distance * (wide ? 0.06 : -0.035), target.z + side[1]]);
				scene.uniforms.uSweep.value = -100;
				scene.render();
				places.forEach((p, i) => {
					scene.camera.project(spot.copy(p));
					const x = (spot.x * 0.5 + 0.5) * stage.clientWidth;
					const y = (0.5 - spot.y * 0.5) * stage.clientHeight;
					// Low flags on wide screens also have to clear the story card.
					const room = stage.clientWidth >= 1024 && y > stage.clientHeight * 0.4 ? stage.clientWidth - 630 : stage.clientWidth * 0.6;
					pins[i].dataset.flip = String(x > room);
					pins[i].style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
				});
				live = true;
			});
			stop = () => {
				release();
				resizer.disconnect();
				scene.destroy();
			};
		}

		// The scene is built only when the chapter is about to be seen.
		const near = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				near.disconnect();
				run().catch((error) => console.warn('3D atlas unavailable, keeping the contour map.', error));
			},
			{ rootMargin: '60% 0px' }
		);
		near.observe(stage);
		return () => {
			gone = true;
			near.disconnect();
			stop?.();
		};
	});
</script>

<section id="atlas" data-tone="forest" aria-labelledby="atlas-judul">
	<div class="stage" class:live bind:this={stage}>
		<div class="flat"><svg aria-hidden="true"><use href="/terrain/atlas.svg#kontur" /></svg></div>
		<canvas bind:this={canvas} onpointerdown={drag} aria-hidden="true"></canvas>
		<div class="pins">
			{#each atlas as item, i (item.id)}
				{@const [x, y] = project(item.lat, item.lon, bounds)}
				<div class="pin" bind:this={pins[i]} data-flip={x > 0.6} style:--staff="{item.staff ?? 4.75}rem" style:left={live ? 0 : `${x * 100}%`} style:top={live ? 0 : `${y * 100}%`}>
					<button type="button" class:area={item.precision === 'area'} aria-pressed={selected === i} aria-controls="catatan-lokasi" onclick={() => choose(i)}>
						<span>{item.name}</span>
					</button>
				</div>
			{/each}
		</div>
	</div>

	<div class="wrap over">
		<header>
			<p class="meta">03 Atlas Ekspedisi</p>
			<h2 id="atlas-judul" class="statement" use:lines>Tempat yang pernah kami tapaki.</h2>
		</header>
		<div class="aside">
			<p class="quiet">Hanya lokasi yang tercatat di kanal resmi. Relief dari data elevasi asli, tinggi diperbesar empat kali.</p>
			<button type="button" class="link" hidden={!live} onclick={overview}>Lihat seluruh peta</button>
		</div>

		<article id="catatan-lokasi" aria-live="polite">
			{#key place.id}
				<div class="record">
					<h3 class="title">{place.name}</h3>
					<p class="meta">{place.region}<br />{place.precision === 'area' ? 'Sekitar ' : ''}{formatCoord(place.lat, place.lon)}</p>
					<p>{place.story}</p>
					<ul>
						{#each place.operations as operation}
							<li>
								<strong>{operation.title}</strong>
								<span class="meta">{operation.date}</span>
								<span class="quiet">{operation.note}</span>
								{#if operation.source}<a class="link" href={operation.source} target="_blank" rel="noreferrer">Lihat unggahan<span class="sr-only"> {operation.title} di Instagram</span></a>{/if}
							</li>
						{/each}
					</ul>
					{#if place.photos.length}
						<div class="strip">
							{#each place.photos as id}<div><Photo src={photoSrc(id)} alt="Dokumentasi {place.name}" sizes="12rem" /></div>{/each}
						</div>
					{/if}
					{#if place.precision === 'area'}<p class="note">Penanda menunjukkan wilayah, bukan titik persis.</p>{/if}
				</div>
			{/key}
		</article>
	</div>
</section>

<style>
	section {
		position: relative;
		overflow: clip;
	}
	.stage {
		position: relative;
		height: 72svh;
		min-height: 30rem;
		overflow: clip;
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		cursor: grab;
		touch-action: pan-y;
		transition: opacity 0.8s;
	}
	canvas:active {
		cursor: grabbing;
	}
	.live canvas {
		opacity: 1;
	}
	/* The contour map carries the chapter when WebGL or motion is off the table. */
	.flat,
	.pins {
		position: absolute;
		top: 50%;
		left: 50%;
		height: 100%;
		aspect-ratio: 1000 / 1172;
		transform: translate(-50%, -50%);
	}
	.flat svg {
		width: 100%;
		height: 100%;
		fill: none;
		stroke: var(--moss);
		stroke-width: 1.4;
	}
	.flat {
		opacity: 0.7;
		transition: opacity 0.6s;
	}
	.live .flat {
		opacity: 0;
	}
	.pins {
		pointer-events: none;
	}
	.live .pins {
		inset: 0;
		width: 100%;
		height: 100%;
		aspect-ratio: auto;
		transform: none;
	}
	.pin {
		position: absolute;
		z-index: 1;
		width: 0;
		height: 0;
	}
	/* The pesantren is listed last and stands between the others, so its staff passes behind their names. */
	.pin:last-child {
		z-index: 0;
	}
	/* The button is only as big as its flag plus thumb room above it, so neighbours stay reachable. */
	.pin button {
		position: absolute;
		bottom: calc(var(--staff) - 1.75rem);
		left: -1px;
		display: flex;
		height: 2.75rem;
		align-items: flex-end;
		pointer-events: auto;
		white-space: nowrap;
	}
	/* A staff planted in the ground, flag side holding the name. */
	.pin button::before {
		content: '';
		position: absolute;
		top: 1rem;
		left: 0;
		width: 2px;
		height: var(--staff);
		background: currentColor;
	}
	.pin button::after {
		content: '';
		position: absolute;
		top: calc(1rem + var(--staff) - 6px);
		left: -4px;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: currentColor;
	}
	.pin button.area::after {
		background: var(--forest);
		box-shadow: inset 0 0 0 2px currentColor;
	}
	/* Near the right edge the flag turns inward so its name stays on the map. */
	.pin[data-flip='true'] button,
	.pin[data-flip='true'] button::before {
		right: 0;
		left: auto;
	}
	.pin[data-flip='true'] button::after {
		right: -4px;
		left: auto;
	}
	.pin span {
		padding: 0 0.6rem;
		background: var(--cream);
		color: var(--forest);
		font-size: 0.9375rem;
		font-weight: 700;
		line-height: 1.75rem;
		transition: background-color 0.2s;
	}
	.pin button:hover span,
	.pin button[aria-pressed='true'] span {
		background: var(--signal);
	}
	.pin button[aria-pressed='true'] {
		z-index: 1;
		color: var(--signal);
	}
	.pin:has(button[aria-pressed='true'], button:hover, button:focus-visible) {
		z-index: 2;
	}

	header {
		display: grid;
		gap: 1rem;
		justify-items: start;
	}
	header h2 {
		max-width: 15ch;
	}
	.aside {
		max-width: 36ch;
		line-height: 1.45;
	}
	article {
		background: var(--forest-raised);
		padding: clamp(1.25rem, 2.4vw, 2rem);
	}
	.record {
		display: grid;
		gap: 0.9rem;
		animation: arrive 0.5s var(--ease-out);
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateY(1rem);
		}
	}
	li {
		display: grid;
		padding-block: 0.8rem;
		border-top: 1px solid var(--line);
		line-height: 1.4;
	}
	.strip {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 1fr;
		gap: 0.35rem;
		height: 6rem;
	}
	.strip > div {
		min-width: 0;
		overflow: clip;
	}
	.note {
		font-size: 0.9375rem;
		color: var(--fg-2);
	}
	.over {
		display: grid;
		gap: 2rem;
		padding-block: 0 var(--space-chapter);
	}

	@media (max-width: 1023px) {
		section {
			display: flex;
			flex-direction: column;
			padding-top: var(--space-chapter);
		}
		.over {
			display: contents;
		}
		header,
		.aside,
		article {
			margin-inline: var(--gutter);
		}
		.stage {
			min-height: 26rem;
		}
		.pin span {
			padding-inline: 0.5rem;
			font-size: 0.875rem;
			line-height: 1.6rem;
		}
		/* The card rises over the empty foot of the map, so a tapped flag and its story share the screen. */
		article {
			position: relative;
			z-index: 3;
			margin-top: -6.5rem;
		}
		header {
			order: -1;
		}
		.aside {
			order: 2;
			margin-block: 1.5rem var(--space-chapter);
		}
	}
	@media (min-width: 1024px) {
		.stage {
			height: max(100svh, 48rem);
		}
		.over {
			position: absolute;
			inset: 0;
			grid-template: auto 1fr / 1fr 25rem;
			align-items: end;
			padding-block: calc(var(--nav-h) + 1.5rem) 3rem;
			pointer-events: none;
		}
		.aside {
			margin-left: -1.25rem;
			padding: 0.9rem 1.25rem 0.4rem;
			background: rgb(16 24 18 / 0.82);
		}
		article {
			grid-area: 1 / 2 / 3 / 3;
		}
		.over :global(a),
		.over button,
		article {
			pointer-events: auto;
		}
		article {
			max-height: 100%;
			overflow: auto;
		}
	}
</style>
