<script lang="ts">
	import { Volume2, VolumeX } from 'lucide-svelte';
	import terrain from '$lib/data/terrain.json';
	import { navLinks, siteData } from '$lib/data/site';
	import { ambient, toggleAmbient } from '$lib/motion/ambient.svelte';
	import { formatCoord } from '$lib/utils/geo';

	const year = new Date().getFullYear();
	const ridge = (i: number) => `${terrain.ciremai.ridges[i]}L1600 400L0 400z`;
</script>

<footer data-tone="forest">
	<div class="wrap top">
		<p class="statement">{siteData.pledge}.</p>
		<nav aria-label="Kaki halaman">
			<ul>
				{#each navLinks as link}<li><a class="link" href={link.href}>{link.label}</a></li>{/each}
			</ul>
		</nav>
		<address class="quiet">
			{siteData.basecamp}<br />{siteData.address}
			<span class="row">
				<a class="link" href={siteData.social.instagram} target="_blank" rel="noreferrer">Instagram</a>
				<a class="link" href={siteData.social.youtube} target="_blank" rel="noreferrer">YouTube</a>
			</span>
		</address>
	</div>

	<!-- The wordmark sits behind the actual ridge line of Ciremai. -->
	<div class="horizon" aria-hidden="true">
		<span class="giant">SAPALA&nbsp;67</span>
		<svg viewBox="0 0 1600 400" preserveAspectRatio="none">
			<path d={ridge(1)} fill="#26352a" />
			<path d={ridge(2)} fill="#1a251d" />
		</svg>
	</div>

	<div class="base">
		<div class="wrap meta">
			<span>© {year} {siteData.fullName}</span>
			<span>Puncak Ciremai {formatCoord(-6.892, 108.408)}</span>
			<button type="button" onclick={toggleAmbient} aria-pressed={ambient.on}>
				{#if ambient.on}<Volume2 size={16} aria-hidden="true" /> Suara angin menyala{:else}<VolumeX size={16} aria-hidden="true" /> Suara angin mati{/if}
			</button>
			<a href="#isi">Turun ke basecamp<span class="sr-only">, awal halaman</span></a>
		</div>
	</div>
</footer>

<style>
	footer {
		position: relative;
		/* Slides over the altimeter, whose climb is finished by now. */
		z-index: 41;
		overflow: clip;
	}
	.top {
		display: grid;
		gap: 3rem;
		padding-top: clamp(4rem, 9vw, 9rem);
	}
	.top .statement {
		max-width: 7ch;
	}
	ul {
		columns: 2;
		column-gap: 2rem;
	}
	address {
		max-width: 24rem;
		font-style: normal;
	}
	.row {
		display: flex;
		gap: 1.5rem;
		margin-top: 0.75rem;
		color: var(--fg);
	}
	.horizon {
		position: relative;
		margin-top: clamp(2rem, 5vw, 5rem);
		height: clamp(11rem, 33vw, 38rem);
	}
	.horizon .giant {
		position: absolute;
		inset: 0 0 auto;
		text-align: center;
		font-size: 28vw;
		font-weight: 900;
		color: var(--sand);
		white-space: nowrap;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.base {
		position: relative;
		background: #1a251d;
	}
	.base .wrap {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0 2rem;
		padding-block: 0.75rem max(1.25rem, env(safe-area-inset-bottom));
	}
	.base button,
	.base a {
		display: inline-flex;
		min-height: 2.75rem;
		align-items: center;
		gap: 0.5rem;
	}
	.base button:hover,
	.base a:hover {
		color: var(--fg);
		text-decoration: underline;
		text-underline-offset: 0.3em;
	}
	@media (min-width: 900px) {
		.top {
			grid-template-columns: 1.4fr 1fr 1fr;
		}
	}
</style>
