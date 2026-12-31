import { siteData } from '$lib/data/site';

/** How far up the page the visitor has climbed, from 0 to 1, and how many pixels the whole climb takes. */
export const climb = $state({ progress: 0, range: 0 });

export const elevation = () =>
	Math.round(siteData.basecampElevation + climb.progress * (siteData.summitElevation - siteData.basecampElevation));

/** Tracks the climb through one element. Its bottom edge is the summit, so whatever follows lies beyond it. */
export function trackClimb(main: HTMLElement) {
	let queued = 0;
	const read = () => {
		queued = 0;
		climb.progress = climb.range > 0 ? Math.min(1, Math.max(0, scrollY / climb.range)) : 0;
	};
	const queue = () => (queued ||= requestAnimationFrame(read));
	// Measuring here instead of on scroll never forces a layout: the observer reports after one has happened.
	const observer = new ResizeObserver(() => {
		climb.range = main.offsetTop + main.offsetHeight - innerHeight;
		queue();
	});
	observer.observe(main);
	observer.observe(document.documentElement);
	addEventListener('scroll', queue, { passive: true });
	return () => {
		cancelAnimationFrame(queued);
		observer.disconnect();
		removeEventListener('scroll', queue);
	};
}

/** Reports the tone of the section crossing a horizontal line, given as a share of the viewport height. */
export function watchTone(line: number, report: (tone: string) => void) {
	const observer = new IntersectionObserver(
		(entries) => {
			const under = entries.findLast((entry) => entry.isIntersecting);
			if (under) report((under.target as HTMLElement).dataset.tone ?? 'forest');
		},
		{ rootMargin: `-${line}% 0px -${99 - line}% 0px` }
	);
	for (const section of document.querySelectorAll('main [data-tone], footer[data-tone]')) observer.observe(section);
	return () => observer.disconnect();
}

let settle: () => void;
/** Resolves once the opening sequence has left the screen, or at once when it is skipped. */
export const introDone = new Promise<void>((resolve) => (settle = resolve));
export const finishIntro = () => settle();

let mark: () => void;
export const sceneReady = new Promise<void>((resolve) => (mark = resolve));
export const markSceneReady = () => mark();
