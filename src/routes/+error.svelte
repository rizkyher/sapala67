<script lang="ts">
	import { page } from '$app/state';

	const lost = $derived(page.status === 404);
</script>

<svelte:head><title>{lost ? 'Halaman tidak ditemukan' : 'Terjadi gangguan'} | SAPALA 67</title></svelte:head>

<section data-tone="forest">
	<svg aria-hidden="true"><use href="/terrain/ciremai.svg#kontur" /></svg>
	<div class="wrap">
		<p class="meta">Kode {page.status}</p>
		<h1 class="giant">{lost ? 'Salah jalur' : 'Cuaca buruk'}</h1>
		<p class="lead">
			{lost ? 'Halaman ini tidak ada di peta kami. Mungkin alamatnya berubah atau salah ketik.' : 'Ada gangguan di sisi kami. Muat ulang halaman ini beberapa saat lagi.'}
		</p>
		<div class="ways">
			<a class="btn" href="/">Kembali ke basecamp</a>
			<a class="btn btn-line" href="/artikel">Cari di jurnal</a>
		</div>
	</div>
</section>

<style>
	section {
		position: relative;
		display: grid;
		min-height: 100svh;
		align-items: end;
		overflow: clip;
	}
	svg {
		position: absolute;
		top: 50%;
		right: -10%;
		width: max(70vw, 40rem);
		aspect-ratio: 1;
		transform: translateY(-50%);
		fill: none;
		stroke: var(--pine);
		stroke-width: 1.5;
	}
	.wrap {
		position: relative;
		display: grid;
		gap: 1.5rem;
		padding-block: calc(var(--nav-h) + 2rem) clamp(3rem, 8vw, 7rem);
	}
	.lead {
		max-width: 34ch;
	}
	.ways {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin-top: 0.75rem;
	}
</style>
