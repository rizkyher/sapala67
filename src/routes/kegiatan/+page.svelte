<script lang="ts">
	import Agenda from '$lib/components/chapters/Agenda.svelte';
	import Wild from '$lib/components/chapters/Wild.svelte';
	import ActivityDetail from '$lib/components/ui/ActivityDetail.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import Photo from '$lib/components/ui/Photo.svelte';
	import Plate from '$lib/components/ui/Plate.svelte';
	import Seo from '$lib/components/ui/Seo.svelte';
	import { activities, type Activity } from '$lib/data/activities';
	import { photoSrc } from '$lib/data/photos';
	import { ALL_CATEGORIES } from '$lib/utils/text';

	let { data } = $props();
	let open = $state(false);
	let selected = $state<Activity>(activities[0]);
	let shown = $state(activities[0].slug);
	let category = $state(ALL_CATEGORIES);

	const categories = [ALL_CATEGORIES, ...new Set(activities.map((activity) => activity.category))];
	const listed = $derived(activities.filter((activity) => category === ALL_CATEGORIES || activity.category === category));

	function filter(name: string) {
		category = name;
		shown = listed[0].slug;
	}

	function show(activity: Activity) {
		selected = activity;
		open = true;
	}
</script>

<Seo title="Kegiatan dan agenda SAPALA 67" description="Pendidikan dasar, masa bimbingan, pendakian, arung jeram, panjat, SAR, penghijauan, dan bakti sosial SAPALA 67, beserta agenda dan galeri." />

<section class="index" data-tone="sand" aria-labelledby="kegiatan-judul">
	<div class="wrap">
		<header>
			<h1 id="kegiatan-judul" class="giant">Kegiatan</h1>
			<p class="lead">Delapan bidang latihan dan pengabdian. Pilih satu untuk membuka catatannya.</p>
			<div class="tabs" role="group" aria-label="Saring bidang">
				{#each categories as name}
					<button type="button" aria-pressed={category === name} onclick={() => filter(name)}>{name}</button>
				{/each}
			</div>
		</header>
		<div class="board">
			<ul>
				{#each listed as activity (activity.slug)}
					<li>
						<button type="button" onclick={() => show(activity)} onpointerenter={() => (shown = activity.slug)} onfocus={() => (shown = activity.slug)}>
							<span class="statement">{activity.title}</span>
							<span class="kind">{activity.category}</span>
						</button>
					</li>
				{/each}
			</ul>
			<div class="preview" aria-hidden="true">
				{#each activities as activity (activity.slug)}
					<div class:on={shown === activity.slug}>
						{#if activity.photo}<Photo src={photoSrc(activity.photo)} alt="" sizes="30vw" />{:else if activity.plate}<Plate kind={activity.plate} />{/if}
					</div>
				{/each}
			</div>
		</div>
	</div>
</section>

<Agenda items={data.events} />
<Wild items={data.gallery} />

<Modal bind:open label={selected.title} tone="cream">
	<ActivityDetail activity={selected} onleave={() => (open = false)} />
</Modal>

<style>
	.index {
		padding-block: calc(var(--nav-h) + clamp(3rem, 6vw, 6rem)) var(--space-chapter);
	}
	header {
		display: grid;
		gap: 1.5rem;
	}
	header .lead {
		max-width: 28ch;
	}
	.board {
		margin-top: clamp(2.5rem, 6vw, 6rem);
	}
	ul {
		border-top: 2px solid var(--fg);
	}
	li {
		border-bottom: 1px solid var(--line);
	}
	li button {
		display: flex;
		width: 100%;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.25rem 1.5rem;
		padding-block: 0.9rem 0.75rem;
		text-align: left;
	}
	li .statement {
		font-size: clamp(2.25rem, 1.2rem + 4vw, 5.25rem);
		transition: translate 0.5s var(--ease-out);
	}
	li button:hover .statement,
	li button:focus-visible .statement {
		translate: 1.25rem 0;
	}
	.kind {
		color: var(--fg-2);
	}
	.preview {
		display: none;
	}
	@media (min-width: 1024px) {
		header {
			grid-template-columns: 1fr auto;
			align-items: end;
		}
		.tabs {
			grid-column: 1 / -1;
		}
		.board {
			display: grid;
			grid-template-columns: 1fr 27rem;
			gap: clamp(3rem, 6vw, 7rem);
		}
		/* One frame that follows the pointer down the list. */
		.preview {
			position: sticky;
			top: calc(var(--nav-h) + 2rem);
			display: block;
			align-self: start;
			aspect-ratio: 4 / 5;
			overflow: clip;
			background: var(--forest);
		}
		.preview > div {
			position: absolute;
			inset: 0;
			clip-path: inset(100% 0 0);
			transition: clip-path 0.6s var(--ease-out);
		}
		.preview > .on {
			z-index: 1;
			clip-path: inset(0);
		}
	}
</style>
