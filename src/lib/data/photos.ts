import manifest from './photos.json';

export type PhotoId = keyof typeof manifest;
export type PhotoMeta = { w: number; h: number; widths: number[]; tone: string };

const PREFIX = '/images/arsip/';
const photos = manifest as Record<string, PhotoMeta>;

/** Stored form of an archive photo, e.g. "/images/arsip/pd24-flare". The database uses the same string. */
export const photoSrc = (id: PhotoId) => PREFIX + id;

export function resolvePhoto(src: string) {
	const id = src.startsWith(PREFIX) ? src.slice(PREFIX.length) : '';
	const meta = photos[id];
	if (!meta) return null;
	const set = (ext: string) => meta.widths.map((w) => `${src}-${w}.${ext} ${w}w`).join(', ');
	return { ...meta, avif: set('avif'), webp: set('webp'), fallback: `${src}-${Math.min(...meta.widths)}.webp`, full: `${src}-${meta.w}.webp` };
}
