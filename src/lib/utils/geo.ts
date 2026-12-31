/** north, south, west, east */
export type Bounds = [number, number, number, number];

const mercator = (lat: number) => Math.asinh(Math.tan((lat * Math.PI) / 180));

/** Position inside bounds as fractions from the north-west corner, matching the baked height tiles. */
export function project(lat: number, lon: number, [n, s, w, e]: Bounds): [number, number] {
	return [(lon - w) / (e - w), (mercator(n) - mercator(lat)) / (mercator(n) - mercator(s))];
}

export function formatCoord(lat: number, lon: number): string {
	const dm = (v: number) => {
		const total = Math.round(Math.abs(v) * 60);
		return `${Math.floor(total / 60)}°${String(total % 60).padStart(2, '0')}′`;
	};
	return `${dm(lat)}${lat < 0 ? 'LS' : 'LU'} ${dm(lon)}BT`;
}
