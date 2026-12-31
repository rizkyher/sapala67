<script lang="ts">
	import Photo from './Photo.svelte';
	import Plate from './Plate.svelte';
	import type { Activity } from '$lib/data/activities';
	import { photoSrc } from '$lib/data/photos';
	import { atlas } from '$lib/data/records';

	let { activity, onleave }: { activity: Activity; onleave?: () => void } = $props();
	const places = $derived(atlas.filter((place) => activity.records?.includes(place.id)));
</script>

<div class="detail">
	<div class="media">
		{#if activity.photo}
			<Photo src={photoSrc(activity.photo)} alt="Dokumentasi {activity.title}" sizes="(min-width: 800px) 28rem, 100vw" />
		{:else if activity.plate}
			<Plate kind={activity.plate} note={activity.plateNote} />
		{/if}
	</div>
	<div class="text">
		<p class="meta">{activity.category}</p>
		<h2 class="statement">{activity.title}</h2>
		<p class="lead">{activity.description}</p>
		{#if places.length || activity.facts}
			<h3>Catatan</h3>
			<ul>
				{#each activity.facts ?? [] as fact}<li>{fact}</li>{/each}
				{#each places as place}
					{#each place.operations as operation}
						<li>
							{operation.title}, {place.name}
							<span class="meta">{operation.date}</span>
						</li>
					{/each}
				{/each}
			</ul>
		{:else}
			<p class="quiet">Catatan kegiatan ini belum terkumpul di situs. Dokumentasinya ada di Instagram resmi.</p>
		{/if}
		<div class="actions">
			{#if places.length}<a class="link" href="/#atlas" onclick={onleave}>Lihat di atlas</a>{/if}
			{#if activity.article}<a class="link" href="/artikel/{activity.article}" onclick={onleave}>Baca panduannya</a>{/if}
			<a class="link" href="/#kontak" onclick={onleave}>Tanya pengurus</a>
		</div>
	</div>
</div>

<style>
	.detail {
		display: grid;
	}
	.media {
		--plate: var(--pine);
		height: 15rem;
	}
	.text {
		display: grid;
		gap: 1rem;
		align-content: start;
		padding: clamp(1.5rem, 4vw, 3rem);
	}
	.text .statement {
		font-size: clamp(2.5rem, 6vw, 4.25rem);
	}
	h3 {
		margin-top: 0.75rem;
		font-weight: 700;
	}
	li {
		display: grid;
		padding-block: 0.7rem;
		border-top: 1px solid var(--line);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.5rem;
	}
	@media (min-width: 800px) {
		.detail {
			grid-template-columns: 0.8fr 1fr;
			min-height: 34rem;
		}
		.media {
			height: 100%;
		}
	}
</style>
