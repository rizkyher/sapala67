const WORDS_PER_MINUTE = 200;

export function paragraphs(content: string): string[] {
	return content
		.split(/\n{2,}/)
		.map((p) => p.trim())
		.filter(Boolean);
}

export function readingTime(content: string): string {
	const words = content.trim().split(/\s+/).length;
	return `${Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))} menit baca`;
}

export const ALL_CATEGORIES = 'Semua';

export function matchArticle(
	article: { title: string; excerpt: string; category: string },
	query: string,
	category: string
): boolean {
	if (category !== ALL_CATEGORIES && article.category !== category) return false;
	const q = query.trim().toLowerCase();
	return !q || `${article.title} ${article.excerpt} ${article.category}`.toLowerCase().includes(q);
}
