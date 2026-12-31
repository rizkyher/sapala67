<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { Volume2, VolumeX } from 'lucide-svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import { navLinks, siteData } from '$lib/data/site';
	import { ambient, toggleAmbient } from '$lib/motion/ambient.svelte';
	import { elevation, trackClimb, watchTone } from '$lib/motion/shell.svelte';
	import { formatCoord } from '$lib/utils/geo';

	const inline = navLinks.filter((link) => !link.href.includes('#'));

	let open = $state(false);
	let hidden = $state(false);
	let top = $state(true);
	// The tone each page opens with, so the server already draws the bar in readable colours.
	const opening: Record<string, string> = { artikel: 'cream', kegiatan: 'sand', goal: 'pine' };
	let tone = $state(opening[page.url.pathname.split('/')[1]] ?? 'forest');
	let last = 0;

	// Reading down hides the bar, turning back up returns it.
	function onscroll() {
		const y = Math.max(0, scrollY);
		if (Math.abs(y - last) > 6) hidden = y > last && y > 160;
		top = y < 24;
		last = y;
	}

	onMount(() => trackClimb(document.getElementById('isi')!));

	// The bar borrows the tone of whichever section sits beneath it.
	afterNavigate(() => {
		open = false;
		hidden = false;
		unwatch?.();
		unwatch = watchTone(4, (next) => (tone = next));
	});
	let unwatch: (() => void) | undefined;

	const current = (href: string) => (page.url.pathname === href || (href !== '/' && page.url.pathname.startsWith(`${href}/`)) ? 'page' : undefined);
</script>

<svelte:window {onscroll} />

<header class:hidden={hidden} class:top data-tone={tone}>
	<div class="wrap bar">
		<a href="/" class="brand" aria-label="SAPALA 67, beranda">
			<img src="/images/emblem-96.webp" alt="" width="48" height="48" />
			<span>SAPALA 67</span>
		</a>
		<nav aria-label="Utama">
			{#each inline as link}
				<a href={link.href} aria-current={current(link.href)}>{link.label}</a>
			{/each}
		</nav>
		<span class="meta altitude" aria-hidden="true">{elevation().toLocaleString('id-ID')} mdpl</span>
		<button type="button" class="menu" onclick={() => (open = true)} aria-haspopup="dialog" aria-expanded={open}>Menu</button>
	</div>
</header>

<Modal bind:open label="Menu" full>
	<div class="panel">
		<svg class="lines" aria-hidden="true"><use href="/terrain/ciremai.svg#kontur" /></svg>
		<nav aria-label="Menu lengkap">
			<ul>
				{#each navLinks as link, i}
					<li style:--i={i}><a class="giant" href={link.href} aria-current={current(link.href)} onclick={() => (open = false)}>{link.label}</a></li>
				{/each}
			</ul>
		</nav>
		<div class="side">
			<p class="lead">{siteData.motto}.</p>
			<div class="row">
				<a class="link" href={siteData.social.instagram} target="_blank" rel="noreferrer">Instagram</a>
				<a class="link" href={siteData.social.youtube} target="_blank" rel="noreferrer">YouTube</a>
			</div>
			<button type="button" class="link sound" onclick={toggleAmbient} aria-pressed={ambient.on}>
				{#if ambient.on}<Volume2 size={18} aria-hidden="true" /> Matikan suara angin{:else}<VolumeX size={18} aria-hidden="true" /> Nyalakan suara angin{/if}
			</button>
			<p class="meta">{siteData.basecamp}<br />{formatCoord(-7.3145, 108.2236)}</p>
		</div>
	</div>
</Modal>

<style>
	header {
		position: fixed;
		inset: 0 0 auto;
		z-index: 50;
		border-bottom: 1px solid var(--line);
		transition:
			transform 0.45s var(--ease-out),
			background-color 0.3s,
			color 0.3s;
	}
	header.top {
		background: transparent;
		border-color: transparent;
	}
	header.hidden:not(:focus-within) {
		transform: translateY(-101%);
	}
	.bar {
		display: flex;
		height: var(--nav-h);
		align-items: center;
		gap: clamp(1rem, 2.4vw, 2.25rem);
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-right: auto;
		font-family: var(--font-display);
		font-size: 1.625rem;
		font-weight: 800;
		line-height: 1;
		white-space: nowrap;
	}
	.brand img {
		width: 3rem;
		height: 3rem;
	}
	.bar nav {
		display: none;
		gap: clamp(1rem, 2vw, 2rem);
	}
	.bar nav a {
		display: grid;
		min-height: 2.75rem;
		align-items: center;
		font-size: 1rem;
		font-weight: 600;
		background: linear-gradient(currentColor, currentColor) 0 80% / 0 2px no-repeat;
		transition: background-size 0.35s var(--ease-out);
	}
	.bar nav a:hover,
	.bar nav a[aria-current] {
		background-size: 100% 2px;
	}
	/* The planner shows its own altitude, and two readings would argue. */
	:global(body:has(.book)) .altitude {
		visibility: hidden;
	}
	.altitude {
		min-width: 6.2rem;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	@media (min-width: 1280px) and (min-height: 640px) {
		:global(body:has(.rail)) .altitude {
			display: none;
		}
	}
	.menu {
		min-height: 2.75rem;
		padding-inline: 1rem;
		border-radius: 2px;
		box-shadow: inset 0 0 0 1px var(--field);
		font-size: 1rem;
		font-weight: 700;
		transition:
			background-color 0.2s,
			color 0.2s;
	}
	.menu:hover {
		background: var(--fg);
		color: var(--bg);
	}
	@media (min-width: 1024px) {
		.bar nav {
			display: flex;
		}
	}

	.panel {
		position: relative;
		display: grid;
		min-height: 100%;
		gap: 3rem;
		align-content: space-between;
		padding: 5rem var(--gutter) max(2.5rem, env(safe-area-inset-bottom));
	}
	.lines {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		fill: none;
		stroke: var(--moss);
		stroke-width: 1;
		opacity: 0.16;
	}
	.panel nav,
	.side {
		position: relative;
	}
	li a {
		display: inline-block;
		padding-block: 0.12em;
		font-size: clamp(3rem, min(11vw, 10.5vh), 7.5rem);
		line-height: 0.88;
		transition:
			translate 0.4s var(--ease-out),
			color 0.2s;
	}
	li a:hover,
	li a:focus-visible,
	li a[aria-current] {
		color: var(--signal);
	}
	li a:hover {
		translate: 0.35rem 0;
	}
	li {
		overflow: clip;
		overflow-clip-margin: 6px;
	}
	li a {
		animation: rise 0.7s var(--ease-out) calc(var(--i) * 45ms + 80ms) backwards;
	}
	@keyframes rise {
		from {
			transform: translateY(105%);
		}
	}
	.side {
		display: grid;
		gap: 0.75rem;
		justify-items: start;
	}
	.row {
		display: flex;
		gap: 1.5rem;
	}
	@media (min-width: 900px) {
		.panel {
			grid-template-columns: 1fr minmax(16rem, 24rem);
			align-items: end;
			align-content: end;
		}
	}
</style>
