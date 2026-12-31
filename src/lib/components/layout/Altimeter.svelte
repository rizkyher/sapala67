<script lang="ts">
	import { onMount } from 'svelte';
	import { chapters, siteData } from '$lib/data/site';
	import { climb, elevation, watchTone } from '$lib/motion/shell.svelte';

	type Mark = { id: string; label: string; at: number };
	let marks = $state<Mark[]>([]);
	let tone = $state('forest');
	let list: HTMLOListElement;
	const active = $derived(marks.findLast((mark) => climb.progress >= mark.at - 0.005)?.id);

	onMount(() => watchTone(50, (next) => (tone = next)));

	// Tick positions follow the real page, whatever its length turns out to be.
	$effect(() => {
		const { range } = climb;
		// Short chapters would stack their ticks, so each keeps a finger's width from the one below it.
		const gap = 26 / (list.clientHeight || 1);
		let floor = 0;
		marks = chapters.flatMap(({ id, label }) => {
			const node = document.getElementById(id);
			if (!node || range <= 0) return [];
			const at = Math.min(1, Math.max(floor, (node.getBoundingClientRect().top + scrollY) / range));
			floor = at + gap;
			return [{ id, label, at }];
		});
	});
</script>

<!-- The page is a climb: base camp at the bottom, the summit of Ciremai at the top. -->
<nav class="rail" data-tone={tone} aria-label="Bab" style:--p={climb.progress}>
	<span class="meta end">{siteData.summitElevation.toLocaleString('id-ID')}</span>
	<ol bind:this={list}>
		{#each marks as mark (mark.id)}
			<li style:--at={mark.at}>
				<a href="#{mark.id}" aria-current={active === mark.id ? 'location' : undefined}><span>{mark.label}</span></a>
			</li>
		{/each}
	</ol>
	<span class="now meta" aria-hidden="true">{elevation().toLocaleString('id-ID')}</span>
	<span class="meta end">{siteData.basecampElevation}</span>
</nav>

<style>
	.rail {
		position: fixed;
		inset: 50% 1.1rem auto auto;
		z-index: 40;
		display: none;
		height: min(58vh, 34rem);
		flex-direction: column;
		align-items: flex-end;
		transform: translateY(-50%);
		background: none;
		transition:
			color 0.3s,
			opacity 0.3s,
			visibility 0.3s;
	}
	@media (min-width: 1280px) and (min-height: 640px) {
		.rail {
			display: flex;
		}
	}
	.rail .meta {
		color: inherit;
		font-size: 0.75rem;
	}
	ol {
		position: relative;
		flex: 1;
		width: 1.5rem;
		margin-block: 0.5rem;
		border-right: 1px solid currentColor;
	}
	li {
		position: absolute;
		right: 0;
		bottom: calc(var(--at) * 100%);
	}
	li a {
		position: relative;
		display: grid;
		width: 1.5rem;
		height: 1.5rem;
		place-items: center end;
		transform: translateY(50%);
	}
	li a::after {
		content: '';
		width: 0.5rem;
		height: 1px;
		background: currentColor;
		transition: width 0.3s var(--ease-out);
	}
	li a:hover::after,
	li a[aria-current]::after {
		width: 1.25rem;
	}
	li span {
		position: absolute;
		right: 2rem;
		white-space: nowrap;
		font-size: 0.875rem;
		font-weight: 600;
		opacity: 0;
		transform: translateX(0.5rem);
		transition:
			opacity 0.2s,
			transform 0.3s var(--ease-out);
	}
	li a:hover span,
	li a:focus-visible span {
		opacity: 1;
		transform: none;
	}
	.now {
		position: absolute;
		right: 2rem;
		bottom: calc(1.6rem + var(--p) * (100% - 3.2rem));
		transform: translateY(50%);
		font-variant-numeric: tabular-nums;
		pointer-events: none;
	}
	.now::after {
		content: '';
		position: absolute;
		top: 50%;
		right: -2rem;
		width: 1.6rem;
		height: 3px;
		margin-top: -1px;
		background: currentColor;
	}
	/* The Journey carries its own altitude marker along the ridge. */
	.rail[data-tone='sand'] {
		visibility: hidden;
		opacity: 0;
	}
	/* The readout steps aside while a chapter name is showing. */
	.rail:has(li a:hover, li a:focus-visible) .now {
		opacity: 0;
	}
</style>
