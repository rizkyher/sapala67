<script lang="ts">
	import type { PlateKind } from '$lib/data/activities';
	import { siteData } from '$lib/data/site';
	import { motion, onSight } from '$lib/motion';
	import { yearsSince } from '$lib/utils/dates';

	/** Line drawings taken from each discipline's own notation, for activities without a photo yet. */
	let { kind, note = '' }: { kind: PlateKind; note?: string } = $props();

	const range = (n: number) => Array.from({ length: n }, (_, i) => i);
	const point = (x: number, y: number) => `${Math.round(x)} ${Math.round(y)}`;

	// Streamlines bending around boulders (flow past cylinders, summed).
	const rocks = [
		[250, 210, 58],
		[520, 420, 86],
		[610, 150, 44],
		[330, 610, 66]
	];
	const river = () =>
		range(19).map((i) => {
		const base = 20 + i * 42;
		const line = range(54).map((s) => {
			const x = s * 15.2;
			const y = rocks.reduce((sum, [cx, cy, r]) => {
				const [dx, dy] = [x - cx, base - cy];
				return sum + (r * r * dy * 1.15) / (dx * dx + dy * dy + r * r * 0.28);
			}, base);
			return point(x, y);
		});
		return `M${line.join('L')}`;
	});

	// Expanding square search: each pair of legs is one track spacing longer than the last.
	const search = () => {
		let [x, y] = [400, 400];
		const path = [`M${x} ${y}`];
		const turns = [
			[0, -1],
			[1, 0],
			[0, 1],
			[-1, 0]
		];
		for (let leg = 0; leg < 13; leg++) {
			const length = (Math.floor(leg / 2) + 1) * 54;
			x += turns[leg % 4][0] * length;
			y += turns[leg % 4][1] * length;
			path.push(`L${x} ${y}`);
		}
		return path.join('');
	};

	// One growth ring for every year since 2004.
	const rings = () =>
		range(yearsSince(siteData.foundedOn)).map((i) => {
		const r = 16 + i * 16.5 + Math.sin(i * 2.3) * 4;
		const ring = range(28).map((s) => {
			const a = (s / 28) * Math.PI * 2;
			const wobble = 1 + 0.035 * Math.sin(a * 3 + i * 0.35) + 0.02 * Math.sin(a * 5 - i * 0.2);
			return point(400 + Math.cos(a) * r * wobble * 1.04, 400 + Math.sin(a) * r * wobble);
		});
		return `M${ring.join('L')}z`;
	});

	const holds = [
		[240, 730, 30],
		[330, 650, 22],
		[270, 560, 26],
		[390, 500, 34],
		[350, 400, 20],
		[470, 350, 28],
		[430, 250, 22],
		[540, 190, 30],
		[520, 90, 18]
	];
	const spare = [
		[120, 640, 18],
		[180, 420, 26],
		[600, 600, 32],
		[660, 420, 20],
		[220, 210, 24],
		[690, 260, 26],
		[560, 730, 20],
		[90, 130, 16],
		[330, 110, 20]
	];
	const hold = ([x, y, r]: number[], i: number) =>
		`M${range(6)
			.map((s) => {
				const a = (s / 6) * Math.PI * 2 + i;
				const k = r * (0.75 + 0.35 * Math.abs(Math.sin(i * 3.1 + s * 1.7)));
				return point(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.8);
			})
			.join('L')}z`;

	const homes = [
		[430, 250],
		[500, 210],
		[560, 290],
		[480, 330],
		[610, 220],
		[640, 330],
		[550, 380]
	];

	const draw = (node: HTMLElement) =>
		motion(node, ({ gsap }) => {
			// The contour sheet is hundreds of short lines, so it settles into place instead of being drawn.
			const tween =
				kind === 'contour'
					? gsap.from(node.querySelector('use'), { scale: 1.35, opacity: 0, transformOrigin: '50% 50%', duration: 1.6, ease: 'expo.out', paused: true })
					: gsap.from(node.querySelectorAll('[data-draw]'), { strokeDashoffset: 1, autoRound: false, duration: 1.8, ease: 'power2.out', stagger: { amount: 0.5 }, paused: true });
			return onSight(node, () => tween.play(), { threshold: 0.12 });
		});
</script>

<figure use:draw>
	<svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
		{#if kind === 'contour'}
			<use href="/terrain/ciremai.svg#kontur" width="800" height="800" />
		{:else if kind === 'river'}
			{#each river() as d}<path data-draw {d} pathLength="1" stroke-dasharray="1" />{/each}
			{#each rocks as [cx, cy, r]}<circle class="solid" {cx} {cy} r={r * 0.62} />{/each}
		{:else if kind === 'route'}
			{#each spare as h, i}<path d={hold(h, i + 11)} />{/each}
			<path data-draw class="key" d="M{holds.map(([x, y]) => `${x} ${y}`).join('L')}" pathLength="1" stroke-dasharray="1" />
			{#each holds as h, i}<path class="solid" d={hold(h, i)} />{/each}
		{:else if kind === 'search'}
			<path data-draw class="key" d={search()} pathLength="1" stroke-dasharray="1" />
			<circle class="solid" cx="400" cy="400" r="9" />
			<circle cx="400" cy="400" r="26" />
		{:else if kind === 'rings'}
			{#each rings() as d}<path data-draw {d} pathLength="1" stroke-dasharray="1" />{/each}
			<circle class="solid" cx="400" cy="400" r="5" />
		{:else}
			<path data-draw class="key" d="M-20 760C140 700 90 560 220 520S330 420 400 380 470 300 520 285" pathLength="1" stroke-dasharray="1" />
			<path d="M220 520C320 560 420 500 550 400M400 380C390 300 410 270 430 250M520 285C560 260 580 240 610 220M520 285C570 320 600 330 640 330M640 330C720 350 760 330 820 300" />
			<path d="M-20 620C80 600 160 640 240 610S420 640 520 580 700 560 820 600" stroke-dasharray="2 12" />
			{#each homes as [x, y]}<path class="solid" d="M{x - 15} {y + 11}V{y - 5}L{x} {y - 19}L{x + 15} {y - 5}V{y + 11}z" />{/each}
		{/if}
	</svg>
	{#if note}<figcaption class="meta">{note}</figcaption>{/if}
</figure>

<style>
	figure {
		position: relative;
		container-type: inline-size;
		width: 100%;
		height: 100%;
		overflow: clip;
		background: var(--plate, var(--forest));
		color: var(--sand);
	}
	svg {
		width: 100%;
		height: 100%;
		content-visibility: auto;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
	}
	.solid {
		fill: currentColor;
		stroke: none;
	}
	.key {
		stroke: var(--signal);
		stroke-width: 3;
	}
	/* Strokes scale down with the drawing, so small plates start from a heavier line. */
	@container (max-width: 30rem) {
		svg {
			stroke-width: 2.6;
		}
		.key {
			stroke-width: 5;
		}
	}
	@container (max-width: 12rem) {
		svg {
			stroke-width: 6;
		}
		.key {
			stroke-width: 14;
		}
	}
	figcaption {
		position: absolute;
		inset: auto 0 0;
		padding: 2.5rem 1rem 0.85rem;
		background: linear-gradient(transparent, var(--plate, var(--forest)) 55%);
		color: var(--cream);
	}
</style>
