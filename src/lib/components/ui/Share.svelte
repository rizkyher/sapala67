<script lang="ts">
	let { title, url }: { title: string; url: string } = $props();
	let notice = $state('');

	const targets = $derived([
		{ label: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}` },
		{ label: 'X', href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}` },
		{ label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` }
	]);

	async function copy() {
		try {
			await navigator.clipboard.writeText(url);
			notice = 'Tautan tersalin.';
		} catch {
			notice = `Salin manual: ${url}`;
		}
	}
</script>

<div class="share">
	<p>Bagikan</p>
	{#each targets as target}
		<a class="link" href={target.href} target="_blank" rel="noreferrer" aria-label="Bagikan ke {target.label}">{target.label}</a>
	{/each}
	<button type="button" class="link" onclick={copy}>Salin tautan</button>
	<p class="quiet" role="status">{notice}</p>
</div>

<style>
	.share {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 1.25rem;
	}
	p:first-child {
		font-weight: 700;
	}
	p:last-child {
		overflow-wrap: anywhere;
	}
</style>
