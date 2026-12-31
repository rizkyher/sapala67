import type { gsap as Gsap } from 'gsap';
import type { ScrollTrigger as ST } from 'gsap/ScrollTrigger';
import type { SplitText as Split } from 'gsap/SplitText';

export type Motion = { gsap: typeof Gsap; ScrollTrigger: typeof ST; SplitText: typeof Split };

export const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let loading: Promise<Motion> | undefined;

/** GSAP arrives after hydration, so the page is readable before any of it loads. */
export function loadMotion(): Promise<Motion> {
	loading ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('gsap/SplitText'), document.fonts.ready]).then(
		([{ gsap }, { ScrollTrigger }, { SplitText }]) => {
			gsap.registerPlugin(ScrollTrigger, SplitText);
			ScrollTrigger.config({ ignoreMobileResize: true });
			return { gsap, ScrollTrigger, SplitText };
		}
	);
	return loading;
}

type Setup = (motion: Motion, node: HTMLElement) => void | (() => void);

/**
 * Runs a GSAP setup scoped to a node and reverts everything it created when the node goes away.
 * The setup waits until the node is within a screen of the viewport, so arrival pays only for what is near.
 */
export function motion(node: HTMLElement, setup: Setup) {
	if (prefersStill()) return;
	let context: ReturnType<typeof Gsap.context> | undefined;
	let gone = false;
	const near = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return;
			near.disconnect();
			loadMotion()
				.then((m) => {
					if (!gone) context = m.gsap.context(() => setup(m, node), node);
				})
				.catch((error) => console.error('Motion unavailable, showing the static page.', error));
		},
		{ rootMargin: '100% 0px' }
	);
	near.observe(node);
	return {
		destroy() {
			gone = true;
			near.disconnect();
			context?.revert();
		}
	};
}

/** Headline lines rise out of their own mask once, on entry. */
export const lines = (node: HTMLElement) =>
	motion(node, ({ gsap, SplitText }) => {
		SplitText.create(node, {
			type: 'lines',
			mask: 'lines',
			autoSplit: true,
			onSplit: (self) => {
				// A mask is only as tall as the tight line box, which would cut the tails of g, p, and y.
				gsap.set(self.masks, { paddingBottom: '0.18em', marginBottom: '-0.18em' });
				return gsap.from(self.lines, {
					yPercent: 130,
					duration: 1.1,
					ease: 'expo.out',
					stagger: 0.09,
					scrollTrigger: { trigger: node, start: 'top 88%', once: true }
				});
			}
		});
	});

/** Plays an animation once its node is really on screen, wherever later layout changes have moved it. */
export function onSight(node: HTMLElement, play: () => void, options: IntersectionObserverInit) {
	const observer = new IntersectionObserver(([entry]) => {
		// A quick scroll can pass a node before its animation exists, so anything already above counts as seen.
		if (!entry.isIntersecting && entry.boundingClientRect.bottom >= 0) return;
		observer.disconnect();
		play();
	}, options);
	observer.observe(node);
	return () => observer.disconnect();
}

/** Photograph opens from its lower edge while settling back to true size. */
export const unveil = (node: HTMLElement) =>
	motion(node, ({ gsap }) => {
		// A phone shows one or two photos at a time, so a slow opening there would leave the screen empty.
		const phone = innerWidth < 768;
		// Without this the enlarged photo widens the page until its reveal runs.
		gsap.set(node, { overflow: 'clip' });
		const opening = gsap.timeline({ paused: true }).from(node, { clipPath: 'inset(100% 0% 0% 0%)', duration: phone ? 0.9 : 1.3, ease: phone ? 'power3.out' : 'expo.inOut', clearProps: 'clipPath' });
		const img = node.querySelector('img');
		if (img) opening.from(img, { scale: 1.25, duration: phone ? 1.2 : 1.7, ease: 'expo.out' }, 0);
		return onSight(node, () => opening.play(), { rootMargin: phone ? '0px 0px -3% 0px' : '0px 0px -15% 0px' });
	});

/** Slow drift against the scroll. The value is the travel as a percentage of the element's height. */
export const drift = (node: HTMLElement, amount = 12) =>
	motion(node, ({ gsap }) => {
		gsap.fromTo(
			node,
			{ yPercent: amount },
			{ yPercent: -amount, ease: 'none', scrollTrigger: { trigger: node.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }
		);
	});

/** The primary action leans a few pixels toward a mouse. Touch and keyboard are unaffected. */
export function magnetic(node: HTMLElement) {
	if (!matchMedia('(pointer: fine)').matches) return;
	const listeners = new AbortController();
	const handle = motion(node, ({ gsap }) => {
		const x = gsap.quickTo(node, 'x', { duration: 0.5, ease: 'power3' });
		const y = gsap.quickTo(node, 'y', { duration: 0.5, ease: 'power3' });
		node.addEventListener(
			'pointermove',
			(event) => {
				const box = node.getBoundingClientRect();
				x((event.clientX - box.left - box.width / 2) * 0.2);
				y((event.clientY - box.top - box.height / 2) * 0.3);
			},
			{ signal: listeners.signal }
		);
		node.addEventListener('pointerleave', () => (x(0), y(0)), { signal: listeners.signal });
	});
	return {
		destroy() {
			listeners.abort();
			handle?.destroy();
		}
	};
}
