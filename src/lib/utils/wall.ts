/**
 * On a two-column wall, a tile without a neighbour leaves a hole beside it.
 * Returns the indexes that should take the full width instead.
 */
export function widen(shapes: string[]): number[] {
	const at = (shape: string) => shapes.flatMap((s, i) => (s === shape ? [i] : []));
	const units = at('unit');
	const talls = at('tall');
	const odd = units.length % 2 ? units.slice(-1) : [];
	// A tall tile fills its row with another tall one, or with two units stacked beside it.
	const alone = talls.length % 2 === 1 && units.length - odd.length === 0;
	return alone ? [...odd, ...talls.slice(-1)] : odd;
}
