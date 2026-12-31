<script lang="ts">
	import { afterNavigate, onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import displayFont from '@fontsource-variable/sofia-sans-extra-condensed/files/sofia-sans-extra-condensed-latin-wght-normal.woff2?url';
	import bodyFont from '@fontsource-variable/sofia-sans/files/sofia-sans-latin-wght-normal.woff2?url';
	import Footer from '$lib/components/layout/Footer.svelte';
	import Nav from '$lib/components/layout/Nav.svelte';
	import { loadMotion, prefersStill } from '$lib/motion';
	import 'lenis/dist/lenis.css';
	import '../styles/app.css';

	let { children } = $props();
	const isAdmin = $derived(page.url.pathname.startsWith('/admin'));

	// Wheel smoothing for a mouse only. Touch, keyboard, reduced motion, and the admin panel scroll natively.
	$effect(() => {
		if (isAdmin || prefersStill() || !matchMedia('(pointer: fine)').matches) return;
		let stop: (() => void) | undefined;
		let gone = false;
		Promise.all([import('lenis'), loadMotion()])
			.then(([{ default: Lenis }, { ScrollTrigger }]) => {
				if (gone) return;
				const lenis = new Lenis({ autoRaf: true, lerp: 0.13, anchors: true, stopInertiaOnNavigate: true });
				lenis.on('scroll', ScrollTrigger.update);
				stop = () => lenis.destroy();
			})
			.catch((error) => console.error('Smooth scrolling unavailable.', error));
		return () => {
			gone = true;
			stop?.();
		};
	});

	onNavigate((navigation) => {
		if (!document.startViewTransition || prefersStill() || navigation.from?.url.pathname === navigation.to?.url.pathname) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});

	// The intro belongs to arrival, never to moving around inside the site.
	afterNavigate(({ type }) => {
		if (type !== 'enter') document.documentElement.classList.add('skip-intro');
	});
</script>

<svelte:head>
	<link rel="preload" as="font" type="font/woff2" href={displayFont} crossorigin="anonymous" />
	<link rel="preload" as="font" type="font/woff2" href={bodyFont} crossorigin="anonymous" />
</svelte:head>

{#if isAdmin}
	{@render children()}
{:else}
	<a class="skip" href="#isi">Langsung ke isi</a>
	<Nav />
	<main id="isi" tabindex="-1">{@render children()}</main>
	<Footer />
{/if}

<style>
	.skip {
		position: fixed;
		top: 0.75rem;
		left: 0.75rem;
		z-index: 60;
		padding: 0.75rem 1.25rem;
		background: var(--signal);
		color: var(--forest);
		font-weight: 700;
		transform: translateY(-200%);
	}
	.skip:focus {
		transform: none;
	}
	main:focus {
		outline: none;
	}
</style>
