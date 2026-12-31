<script lang="ts">
	import { onMount } from 'svelte';
	import { X } from 'lucide-svelte';
	import Seo from '$lib/components/ui/Seo.svelte';
	import { siteData } from '$lib/data/site';
	import terrain from '$lib/data/terrain.json';
	import { goalCategories, parseGoals, type Goal, type GoalCategory } from '$lib/utils/goals';

	const STORAGE_KEY = 'sapala67-goals';

	let goals = $state<Goal[]>([]);
	let title = $state('');
	let category = $state<GoalCategory>('Petualangan');
	let notice = $state('');
	let input: HTMLInputElement;

	onMount(() => {
		goals = parseGoals(localStorage.getItem(STORAGE_KEY));
	});

	function save(next: Goal[], message: string) {
		goals = next;
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
			notice = message;
		} catch {
			notice = 'Peramban ini menolak menyimpan. Daftar akan hilang saat halaman ditutup.';
		}
	}

	function add(event: SubmitEvent) {
		event.preventDefault();
		const value = title.trim();
		if (!value) {
			notice = 'Tulis satu langkah dulu.';
			input.focus();
			return;
		}
		save([{ id: crypto.randomUUID(), title: value, category, done: false }, ...goals], 'Langkah tersimpan.');
		title = '';
	}

	const toggle = (id: string) => save(goals.map((goal) => (goal.id === id ? { ...goal, done: !goal.done } : goal)), '');
	function remove(goal: Goal) {
		save(goals.filter((item) => item.id !== goal.id), `"${goal.title}" dihapus.`);
		input.focus();
	}

	const done = $derived(goals.filter((goal) => goal.done).length);
	const share = $derived(goals.length ? done / goals.length : 0);

	// The west flank of Ciremai, foot to summit. Finished steps move the marker up the real slope.
	const summit = terrain.ciremai.profile.indexOf(Math.max(...terrain.ciremai.profile));
	const slope = terrain.ciremai.profile.slice(0, summit + 1);
	const [low, high] = [slope[0], slope[summit]];
	// The first step stands clear of the edge, so the marker is whole before anything is finished.
	const x = (i: number) => 24 + (i / summit) * 576;
	const y = (h: number) => 300 - ((h - low) / (high - low)) * 260;
	const ridge = slope.map((h, i) => `${x(i)} ${y(h)}`).join('L');
	const at = $derived(Math.round(share * summit));
	const altitude = $derived(share === 1 ? siteData.summitElevation : Math.round(slope[at]));
	const example = $derived(goalCategories.find((item) => item.name === category)?.example);
</script>

<Seo title="Buku Langkah | SAPALA 67" description="Catat langkah kecilmu untuk alam dan sesama, lalu daki lereng Ciremai setiap kali satu langkah selesai. Tersimpan hanya di perangkatmu." />

<div class="book" data-tone="pine">
	<section class="climb" aria-labelledby="buku">
		<h1 id="buku" class="giant">Buku Langkah</h1>
		<p class="lead">Tulis langkah yang benar-benar akan kamu jalani. Setiap yang selesai menaikkanmu di lereng barat Ciremai.</p>
		<p class="tally" role="status"><b class="statement">{altitude.toLocaleString('id-ID')}</b> mdpl. {goals.length ? `${done} dari ${goals.length} langkah selesai.` : 'Belum ada langkah.'}</p>
		<svg viewBox="0 0 640 300" aria-hidden="true">
			<path class="ground" d="M0 300L{ridge}L640 {y(high) + 36}L640 300z" />
			<path class="route" d="M{ridge}" pathLength="1" style:stroke-dashoffset={1 - share} />
			<circle r="9" style:transform="translate({x(at)}px, {y(slope[at])}px)" />
		</svg>
	</section>

	<section class="steps" data-tone="cream" aria-label="Langkahmu">
		<form onsubmit={add}>
			<fieldset>
				<legend>Bidang</legend>
				{#each goalCategories as item}
					<label><input type="radio" name="bidang" value={item.name} bind:group={category} /><span>{item.name}</span></label>
				{/each}
			</fieldset>
			<label for="langkah">Langkah yang akan kamu lakukan</label>
			<input id="langkah" class="field" bind:this={input} bind:value={title} maxlength="100" placeholder={example} autocomplete="off" />
			<button class="btn">Catat langkah</button>
			<p class="quiet" role="status">{notice}</p>
		</form>

		{#if goals.length}
			<ul>
				{#each goals as goal (goal.id)}
					<li>
						<label class:done={goal.done}>
							<input type="checkbox" checked={goal.done} onchange={() => toggle(goal.id)} />
							<span>{goal.title}<small class="quiet">{goal.category}</small></span>
						</label>
						<button type="button" onclick={() => remove(goal)} aria-label="Hapus {goal.title}"><X size={20} aria-hidden="true" /></button>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="title empty">Halaman pertama masih kosong. Mulai dari yang bisa selesai minggu ini.</p>
		{/if}
		<p class="quiet">Daftar ini hanya tersimpan di peramban yang kamu pakai sekarang.</p>
	</section>
</div>

<style>
	.climb {
		position: relative;
		display: grid;
		gap: 1.25rem;
		align-content: start;
		padding: calc(var(--nav-h) + 2.5rem) var(--gutter) 0;
		overflow: clip;
	}
	h1 {
		font-size: clamp(4.5rem, 2rem + 8vw, 10rem);
	}
	.lead {
		max-width: 30ch;
	}
	.tally b {
		display: inline-block;
		margin-right: 0.15em;
		color: var(--sand);
		font-variant-numeric: tabular-nums;
	}
	svg {
		display: block;
		width: calc(100% + var(--gutter) * 2);
		margin-left: calc(var(--gutter) * -1);
		overflow: visible;
	}
	.ground {
		fill: var(--forest);
	}
	.route {
		fill: none;
		stroke: var(--signal);
		stroke-width: 5;
		stroke-dasharray: 1;
		transition: stroke-dashoffset 1s var(--ease-out);
	}
	circle {
		fill: var(--cream);
		stroke: var(--signal);
		stroke-width: 5;
		transition: transform 1s var(--ease-out);
	}
	.steps {
		padding: clamp(2.5rem, 6vw, 6rem) var(--gutter) var(--space-chapter);
	}
	form {
		display: grid;
		justify-items: start;
	}
	fieldset {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.5rem;
		margin-bottom: 1.5rem;
	}
	legend,
	form > label {
		font-weight: 650;
	}
	fieldset label {
		position: relative;
		display: grid;
		min-height: 2.75rem;
		align-items: center;
		border-bottom: 2px solid transparent;
		color: var(--fg-2);
		font-weight: 600;
		cursor: pointer;
	}
	fieldset input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}
	fieldset label:has(:checked) {
		border-color: var(--accent);
		color: var(--fg);
	}
	fieldset label:has(:focus-visible) {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	form .btn {
		margin-top: 1.25rem;
	}
	form .quiet {
		min-height: 1.75rem;
		margin-top: 0.5rem;
	}
	ul {
		margin-block: 2rem;
		border-top: 1px solid var(--fg);
	}
	li {
		display: grid;
		grid-template-columns: 1fr 2.75rem;
		align-items: center;
		border-bottom: 1px solid var(--line);
	}
	li label {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 1rem;
		align-items: center;
		padding-block: 1rem;
		font-size: 1.25rem;
		line-height: 1.3;
		cursor: pointer;
		overflow-wrap: anywhere;
	}
	li input {
		width: 1.5rem;
		height: 1.5rem;
		accent-color: var(--pine);
	}
	li small {
		display: block;
		font-size: 1rem;
	}
	.done > span {
		text-decoration: line-through;
		text-decoration-color: var(--accent);
	}
	li button {
		display: grid;
		height: 2.75rem;
		place-items: center;
	}
	li button:hover {
		color: var(--accent);
	}
	.empty {
		max-width: 22ch;
		margin-block: 3rem;
	}
	@media (min-width: 1024px) {
		.book {
			display: grid;
			grid-template-columns: 1fr 1fr;
			min-height: 100svh;
		}
		/* The cream page starts below the bar, so the bar keeps one readable tone. */
		.steps {
			margin-top: var(--nav-h);
		}
		.climb {
			grid-template-rows: auto auto auto 1fr;
		}
		/* The slope stands on the lower edge of the screen, so the climb is in view while steps are ticked. */
		.climb {
			height: 100svh;
			position: sticky;
			top: 0;
		}
		svg {
			position: absolute;
			bottom: 0;
			left: var(--gutter);
			z-index: 0;
		}
		.climb > :not(svg) {
			position: relative;
			z-index: 1;
		}
		.steps {
			padding-top: 3.5rem;
			padding-left: clamp(2.5rem, 5vw, 6rem);
		}
	}
</style>
