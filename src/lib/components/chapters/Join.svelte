<script lang="ts">
	import { enhance } from '$app/forms';
	import Photo from '$lib/components/ui/Photo.svelte';
	import { photoSrc } from '$lib/data/photos';
	import { siteData } from '$lib/data/site';
	import { drift, lines } from '$lib/motion';

	type Result = { values?: { name: string; email: string; message: string }; errors?: { name?: string; email?: string; message?: string }; success?: boolean };
	let { result }: { result?: Result } = $props();
	let sending = $state(false);
	let failed = $state(false);

	const fields = [
		{ name: 'name', label: 'Nama', type: 'text', autocomplete: 'name' },
		{ name: 'email', label: 'Email', type: 'email', autocomplete: 'email' }
	] as const;
	const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${siteData.basecamp} Tasikmalaya`)}`;
</script>

<section id="kontak" data-tone="forest" aria-labelledby="kontak-judul">
	<div class="scene grain">
		<div class="photo" use:drift={7}><Photo src={photoSrc('pd24-flare')} alt="Suar merah menyala di depan bendera SAPALA 67, di tengah hutan" sizes="max(100vw, 140vh)" /></div>
		<div class="wrap">
			<p class="meta">08 Ikut Melangkah</p>
			<h2 id="kontak-judul" class="giant" use:lines>Puncak berikutnya milikmu.</h2>
		</div>
	</div>

	<div class="wrap talk">
		<div class="reach">
			<p class="lead">Calon anggota, orang tua, alumni, atau mitra kegiatan: tulis saja. Pesanmu langsung masuk ke kotak pengurus.</p>
			<ul>
				<li><a class="title" href={siteData.social.instagram} target="_blank" rel="noreferrer">Instagram</a> <span class="quiet">Kabar kegiatan terbaru</span></li>
				<li><a class="title" href={siteData.social.youtube} target="_blank" rel="noreferrer">YouTube</a> <span class="quiet">Trailer dan wawancara</span></li>
				<li><a class="title" href={map} target="_blank" rel="noreferrer">Basecamp</a> <span class="quiet">{siteData.address}</span></li>
			</ul>
		</div>

		{#if result?.success}
			<div class="sent" role="status">
				<h3 class="statement">Pesanmu sampai.</h3>
				<p class="lead">Terima kasih. Balasan pengurus dikirim ke email yang kamu tulis.</p>
			</div>
		{:else}
			<form
				method="POST"
				action="/?/contact"
				novalidate
				use:enhance={() => {
					sending = true;
					failed = false;
					return async ({ result, update }) => {
						failed = result.type === 'error';
						if (!failed) await update({ reset: false });
						sending = false;
					};
				}}
			>
				{#each fields as field}
					<label for="kontak-{field.name}">{field.label}</label>
					<input
						id="kontak-{field.name}"
						class="field"
						name={field.name}
						type={field.type}
						autocomplete={field.autocomplete}
						value={result?.values?.[field.name] ?? ''}
						required
						aria-invalid={!!result?.errors?.[field.name]}
						aria-describedby="galat-{field.name}"
					/>
					<p class="error" id="galat-{field.name}">{result?.errors?.[field.name] ?? ''}</p>
				{/each}
				<label for="kontak-message">Pesan</label>
				<textarea id="kontak-message" class="field" name="message" rows="4" maxlength="4000" required aria-invalid={!!result?.errors?.message} aria-describedby="galat-message">{result?.values?.message ?? ''}</textarea>
				<p class="error" id="galat-message">{result?.errors?.message ?? ''}</p>
				<button class="btn" disabled={sending}>{sending ? 'Mengirim' : 'Kirim pesan'}</button>
				<p class="error" role="alert">{failed ? 'Pesan belum terkirim. Periksa koneksi, lalu kirim ulang. Tulisanmu masih tersimpan di atas.' : ''}</p>
			</form>
		{/if}
	</div>
</section>

<style>
	.scene {
		position: relative;
		display: flex;
		min-height: 100svh;
		align-items: flex-end;
		overflow: clip;
		/* On fractional heights the last row of pixels blends with the photo and shows as a hairline. */
		clip-path: inset(0 0 1px);
		isolation: isolate;
	}
	.photo {
		position: absolute;
		inset: -8% 0;
		z-index: -1;
	}
	/* The photo stays bright where the flare burns and falls to forest where the words sit. */
	.scene::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 0;
		background: linear-gradient(rgb(16 24 18 / 0.3) 0%, rgb(16 24 18 / 0.12) 22%, rgb(16 24 18 / 0.66) 48%, rgb(16 24 18 / 0.86) 78%, var(--forest) 100%);
	}
	.scene .wrap {
		position: relative;
		z-index: 2;
		padding-bottom: 2rem;
	}
	.scene .meta {
		color: var(--cream);
	}
	h2 {
		margin-top: 1rem;
		max-width: 11ch;
		font-size: clamp(4.5rem, 1.5rem + 13.5vw, 16rem);
	}
	.talk {
		display: grid;
		gap: 3.5rem;
		padding-block: clamp(3rem, 6vw, 6rem) var(--space-chapter);
	}
	.reach ul {
		margin-top: 2.5rem;
		border-top: 1px solid var(--line);
	}
	.reach li {
		display: grid;
		padding-block: 0.9rem;
		border-bottom: 1px solid var(--line);
	}
	.reach li a {
		justify-self: start;
		min-height: 2.75rem;
		align-content: center;
		transition: color 0.2s;
	}
	.reach li a:hover {
		color: var(--signal);
	}
	form {
		display: grid;
		align-content: start;
	}
	label {
		font-weight: 650;
	}
	textarea {
		resize: vertical;
	}
	.error {
		min-height: 1.75rem;
		color: #f0a878;
		font-size: 1rem;
	}
	form .btn {
		justify-self: start;
		margin-top: 0.75rem;
	}
	.sent {
		display: grid;
		gap: 1rem;
		align-content: center;
	}
	@media (min-width: 1024px) {
		.talk {
			grid-template-columns: 5fr 6fr;
			gap: clamp(4rem, 9vw, 10rem);
		}
	}
</style>
