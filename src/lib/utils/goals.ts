export const goalCategories = [
	{ name: 'Petualangan', example: 'Jalan kaki 5 km tiap Ahad pagi' },
	{ name: 'Konservasi', example: 'Bawa kantong sampah saat mendaki' },
	{ name: 'Keterampilan', example: 'Hafal lima simpul dasar' },
	{ name: 'Pengabdian', example: 'Ikut kerja bakti di pesantren' }
] as const;

export type GoalCategory = (typeof goalCategories)[number]['name'];
export type Goal = { id: string; title: string; category: GoalCategory; done: boolean };

const isGoal = (value: unknown): value is Goal => {
	const goal = value as Goal | null;
	return (
		typeof goal?.id === 'string' &&
		typeof goal.title === 'string' &&
		typeof goal.done === 'boolean' &&
		goalCategories.some((category) => category.name === goal.category)
	);
};

/** Reads the visitor's stored steps, skipping whatever is damaged or edited by hand. */
export function parseGoals(json: string | null): Goal[] {
	try {
		const stored: unknown = JSON.parse(json ?? '[]');
		return Array.isArray(stored) ? stored.filter(isGoal) : [];
	} catch {
		return [];
	}
}
