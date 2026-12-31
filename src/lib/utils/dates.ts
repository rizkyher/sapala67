export type EventStatus = 'berlangsung' | 'mendatang' | 'selesai';
type Dated = { start_date: string; end_date: string };

const ISO = /^\d{4}-\d{2}-\d{2}$/;
// Written out because building a locale formatter for every date held up the first paint on phones.
const MONTHS = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
const ORDER: Record<EventStatus, number> = { berlangsung: 0, mendatang: 1, selesai: 2 };

/** Calendar date in Tasikmalaya. The Worker clock is UTC, seven hours behind. */
export function jakartaToday(now = new Date()): string {
	return new Date(now.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);
}

/** ISO dates compare correctly as strings. */
export function eventStatus(event: Dated, today = jakartaToday()): EventStatus {
	const end = event.end_date > event.start_date ? event.end_date : event.start_date;
	if (today < event.start_date) return 'mendatang';
	return today > end ? 'selesai' : 'berlangsung';
}

export function sortEvents<T extends Dated>(events: T[], today = jakartaToday()): T[] {
	return [...events].sort((a, b) => {
		const [sa, sb] = [eventStatus(a, today), eventStatus(b, today)];
		if (sa !== sb) return ORDER[sa] - ORDER[sb];
		return sa === 'selesai' ? b.start_date.localeCompare(a.start_date) : a.start_date.localeCompare(b.start_date);
	});
}

function parts(iso: string) {
	const [year, month, day] = iso.split('-').map(Number);
	return { day, month: MONTHS[month - 1] ?? '', year };
}

export function formatDate(iso: string): string {
	if (!ISO.test(iso)) return iso;
	const { day, month, year } = parts(iso);
	return `${day} ${month} ${year}`;
}

export function formatRange(start: string, end: string): string {
	if (!ISO.test(start) || !ISO.test(end) || end <= start) return formatDate(start);
	const [a, b] = [parts(start), parts(end)];
	if (a.year !== b.year) return `${formatDate(start)} – ${formatDate(end)}`;
	if (a.month !== b.month) return `${a.day} ${a.month} – ${formatDate(end)}`;
	return `${a.day}–${formatDate(end)}`;
}

export function yearsSince(iso: string, today = jakartaToday()): number {
	const years = Number(today.slice(0, 4)) - Number(iso.slice(0, 4));
	return today.slice(5) < iso.slice(5) ? years - 1 : years;
}
