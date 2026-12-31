<script lang="ts">
	import Photo from '$lib/components/ui/Photo.svelte';
	import Seo from '$lib/components/ui/Seo.svelte';
	import { photoSrc } from '$lib/data/photos';
	import { people } from '$lib/data/records';
	import { logoPhilosophy, siteData } from '$lib/data/site';
	import { lines, unveil } from '$lib/motion';

	let mark = $state(0);
</script>

<Seo title="Tentang SAPALA 67" description="Sejarah, lambang, visi, misi, dan orang-orang di balik SAPALA 67, Santri Pecinta Alam Pesantren Persatuan Islam 67 Benda Tasikmalaya." />

<section class="opening" data-tone="forest" aria-labelledby="tentang-judul">
	<svg aria-hidden="true"><use href="/terrain/ciremai.svg#kontur" /></svg>
	<div class="wrap">
		<h1 id="tentang-judul" class="giant" use:lines>Santri di jalur gunung</h1>
		<p class="lead">{siteData.aboutIntro}</p>
	</div>
</section>

<section class="emblem chapter" data-tone="cream" aria-labelledby="lambang">
	<div class="wrap">
		<div class="art">
			<img src="/images/emblem-480.webp" srcset="/images/emblem-192.webp 192w, /images/emblem-480.webp 480w" sizes="(min-width: 1024px) 34rem, 85vw" alt="Lambang SAPALA 67" width="480" height="480" />
			{#each logoPhilosophy as part, i}
				<button type="button" style:left="{part.x}%" style:top="{part.y}%" class:on={mark === i} aria-pressed={mark === i} aria-label="Arti {part.title}" onclick={() => (mark = i)} onpointerenter={() => (mark = i)}></button>
			{/each}
		</div>
		<div>
			<h2 id="lambang" class="statement" use:lines>Lima tanda dalam satu lambang.</h2>
			<dl>
				{#each logoPhilosophy as part, i}
					<div class:on={mark === i}>
						<dt class="title">{part.title}</dt>
						<dd>{part.description}</dd>
					</div>
				{/each}
			</dl>
		</div>
	</div>
</section>

<section class="oath" data-tone="pine" aria-labelledby="ikatan">
	<div class="photo" use:unveil><Photo src={photoSrc('pd24-apel')} alt="Apel siswa Pendidikan Dasar XXIV di tengah hutan" sizes="(min-width: 1024px) 50vw, 100vw" /></div>
	<div class="words">
		<h2 id="ikatan" class="statement" use:lines>Sekali masuk, seumur hidup.</h2>
		<p class="lead">{siteData.aboutStory}</p>
		<p>{siteData.aboutMembership}</p>
		<a class="link" href="/#jejak">Telusuri jejak sejak 2004</a>
	</div>
</section>

<section class="aims chapter" data-tone="sand" aria-labelledby="visi">
	<div class="wrap">
		<h2 id="visi">Visi</h2>
		<p class="statement vision">{siteData.vision}</p>
		<div class="lists">
			<div class="mission">
				<h2>Misi</h2>
				<ol>
					{#each siteData.mission as item}<li class="title">{item}</li>{/each}
				</ol>
			</div>
			<div class="small">
				<h2>Tujuan</h2>
				<ul>{#each siteData.goals as item}<li>{item}</li>{/each}</ul>
				<h2>Bentuk kegiatan</h2>
				<ul>{#each siteData.activityForms as item}<li>{item}</li>{/each}</ul>
			</div>
		</div>
	</div>
</section>

<section class="people chapter" data-tone="forest" aria-labelledby="orang">
	<div class="wrap">
		<h2 id="orang" class="giant" use:lines>Yang menjaga api</h2>
		<ul>
			{#each people as person}
				<li>
					<span class="quiet">{person.role}</span>
					<h3 class="statement">{person.name}</h3>
					<p>{person.note}</p>
				</li>
			{/each}
		</ul>
		<a class="btn" href="/#kontak">Hubungi pengurus</a>
	</div>
</section>

<style>
	.opening {
		position: relative;
		display: grid;
		min-height: 100svh;
		align-items: end;
		overflow: clip;
	}
	.opening svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		fill: none;
		stroke: var(--pine);
		stroke-width: 1.2;
	}
	.opening .wrap {
		position: relative;
		display: grid;
		gap: clamp(2rem, 4vw, 4rem);
		padding-block: calc(var(--nav-h) + 4rem) clamp(3rem, 6vw, 6rem);
	}
	.opening h1 {
		max-width: 9ch;
	}
	.opening .lead {
		max-width: 38ch;
		justify-self: end;
	}

	.emblem .wrap {
		display: grid;
		gap: 3rem;
	}
	.art {
		position: relative;
		width: min(100%, 26rem);
		margin-inline: auto;
		align-self: start;
	}
	.art img {
		width: 100%;
		height: auto;
	}
	.art button {
		position: absolute;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 50%;
		transform: translate(-50%, -50%);
	}
	.art button::before {
		content: '';
		position: absolute;
		inset: 0.7rem;
		border: 3px solid var(--forest);
		border-radius: 50%;
		background: var(--cream);
		transition:
			inset 0.35s var(--ease-out),
			background-color 0.2s;
	}
	.art button.on::before {
		inset: 0.35rem;
		background: var(--signal);
	}
	dl {
		margin-top: 2rem;
	}
	dl > div {
		padding-block: 1rem;
		border-top: 1px solid var(--line);
	}
	dt {
		transition:
			color 0.2s,
			translate 0.45s var(--ease-out);
	}
	dl .on dt {
		color: var(--accent);
		translate: 0.75rem 0;
	}
	dd {
		max-width: 52ch;
		margin-top: 0.35rem;
		color: var(--fg-2);
	}

	.oath {
		display: grid;
	}
	.oath .photo {
		min-height: 60svh;
	}
	.oath .photo :global(img) {
		position: absolute;
		inset: 0;
	}
	.oath .photo {
		position: relative;
	}
	.words {
		display: grid;
		gap: 1.5rem;
		align-content: center;
		justify-items: start;
		padding: clamp(3rem, 7vw, 8rem) var(--gutter);
	}
	.words p {
		max-width: 46ch;
	}

	.aims h2 {
		margin-bottom: 0.75rem;
		font-weight: 700;
	}
	.vision {
		max-width: 20ch;
		text-wrap: balance;
	}
	.lists {
		display: grid;
		gap: 3rem;
		margin-top: clamp(3.5rem, 8vw, 8rem);
	}
	.mission li {
		padding-block: 0.9rem;
		border-top: 1px solid var(--line);
		font-size: clamp(1.75rem, 1.3rem + 1.5vw, 2.75rem);
		font-weight: 650;
	}
	.small li {
		padding-block: 0.6rem;
		border-top: 1px solid var(--line);
	}
	.small ul + h2 {
		margin-top: 2.5rem;
	}

	.people ul {
		margin-block: clamp(2.5rem, 6vw, 6rem) 3rem;
	}
	.people li {
		display: grid;
		gap: 0.25rem 2rem;
		padding-block: 1.5rem;
		border-top: 1px solid var(--line);
	}
	.people h3 {
		font-size: clamp(2.5rem, 1.5rem + 4vw, 5.5rem);
	}
	.people li:first-child h3 {
		color: var(--sand);
	}

	@media (min-width: 1024px) {
		.emblem .wrap {
			grid-template-columns: 5fr 6fr;
			gap: clamp(3rem, 8vw, 9rem);
		}
		.art {
			position: sticky;
			top: calc(var(--nav-h) + 2rem);
			width: 100%;
			max-width: 34rem;
		}
		.oath {
			grid-template-columns: 1fr 1fr;
			min-height: 100svh;
		}
		.lists {
			grid-template-columns: 7fr 4fr;
			gap: clamp(3rem, 8vw, 9rem);
		}
		.people li {
			grid-template-columns: 10rem 1.4fr 1fr;
			align-items: baseline;
		}
	}
</style>
