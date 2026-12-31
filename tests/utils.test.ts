import assert from 'node:assert/strict';
import { test } from 'node:test';
import { eventStatus, formatRange, jakartaToday, sortEvents, yearsSince } from '../src/lib/utils/dates.ts';
import { project } from '../src/lib/utils/geo.ts';
import { matchArticle, paragraphs, readingTime } from '../src/lib/utils/text.ts';
import { parseGoals } from '../src/lib/utils/goals.ts';
import { widen } from '../src/lib/utils/wall.ts';
import { needsLogin } from '../src/lib/utils/access.ts';

test('jakartaToday rolls over at midnight in Tasikmalaya, not UTC', () => {
	assert.equal(jakartaToday(new Date('2026-12-30T16:59:00Z')), '2026-12-30');
	assert.equal(jakartaToday(new Date('2026-12-30T17:01:00Z')), '2026-12-31');
});

test('eventStatus covers before, first day, last day and after', () => {
	const e = { start_date: '2026-06-15', end_date: '2026-06-17' };
	assert.equal(eventStatus(e, '2026-06-14'), 'mendatang');
	assert.equal(eventStatus(e, '2026-06-15'), 'berlangsung');
	assert.equal(eventStatus(e, '2026-06-17'), 'berlangsung');
	assert.equal(eventStatus(e, '2026-06-18'), 'selesai');
});

test('eventStatus treats a missing or reversed end date as a one-day event', () => {
	assert.equal(eventStatus({ start_date: '2026-11-06', end_date: '' }, '2026-11-06'), 'berlangsung');
	assert.equal(eventStatus({ start_date: '2026-11-06', end_date: '' }, '2026-11-07'), 'selesai');
	assert.equal(eventStatus({ start_date: '2026-11-06', end_date: '2026-11-01' }, '2026-11-07'), 'selesai');
});

test('sortEvents puts ongoing first, then nearest upcoming, then latest finished', () => {
	const mk = (slug: string, start_date: string, end_date = '') => ({ slug, start_date, end_date });
	const list = [mk('lama', '2026-01-01'), mk('jauh', '2027-05-01'), mk('kini', '2026-12-30', '2027-01-02'), mk('dekat', '2027-01-10'), mk('baru', '2026-12-21')];
	assert.deepEqual(sortEvents(list, '2026-12-31').map((e) => e.slug), ['kini', 'dekat', 'jauh', 'baru', 'lama']);
	assert.equal(list[0].slug, 'lama', 'input order is untouched');
});

test('formatRange collapses shared months and years', () => {
	assert.equal(formatRange('2026-06-15', '2026-06-17'), '15–17 Juni 2026');
	assert.equal(formatRange('2026-06-30', '2026-07-02'), '30 Juni – 2 Juli 2026');
	assert.equal(formatRange('2026-12-31', '2027-01-02'), '31 Desember 2026 – 2 Januari 2027');
	assert.equal(formatRange('2026-11-06', ''), '6 November 2026');
	assert.equal(formatRange('bukan tanggal', ''), 'bukan tanggal');
});

test('yearsSince counts completed years only', () => {
	assert.equal(yearsSince('2004-11-12', '2026-11-11'), 21);
	assert.equal(yearsSince('2004-11-12', '2026-11-12'), 22);
});

test('readingTime is measured from the text and never drops below a minute', () => {
	assert.equal(readingTime(''), '1 menit baca');
	assert.equal(readingTime('kata '.repeat(401)), '3 menit baca');
});

test('paragraphs splits on blank lines and drops empties', () => {
	assert.deepEqual(paragraphs('satu\n\n\n dua \n\n'), ['satu', 'dua']);
});

test('matchArticle combines category and query, ignoring case', () => {
	const a = { title: 'Navigasi Darat', excerpt: 'Kompas dan peta', category: 'Teknik' };
	assert.ok(matchArticle(a, 'KOMPAS', 'Semua'));
	assert.ok(matchArticle(a, '  ', 'Teknik'));
	assert.ok(!matchArticle(a, 'kompas', 'Sejarah'));
	assert.ok(!matchArticle(a, 'arung', 'Semua'));
});

test('project maps bounds corners to the unit square', () => {
	const b: [number, number, number, number] = [-6.74, -7.6, 107.92, 108.66];
	const near = (p: number[], q: number[]) => p.forEach((v, i) => assert.ok(Math.abs(v - q[i]) < 1e-9, `${p} vs ${q}`));
	near(project(-6.74, 107.92, b), [0, 0]);
	near(project(-7.6, 108.66, b), [1, 1]);
	const [x, y] = project(-6.892, 108.408, b);
	assert.ok(x > 0.6 && x < 0.7 && y > 0.15 && y < 0.2, `Ciremai at ${x},${y}`);
});

test('parseGoals keeps valid steps and drops anything damaged', () => {
	const good = { id: 'a', title: 'Bawa pulang sampah', category: 'Konservasi', done: true };
	assert.deepEqual(parseGoals(JSON.stringify([good, { id: 'b' }, null, { ...good, category: 'Lain' }])), [good]);
	assert.deepEqual(parseGoals('{rusak'), []);
	assert.deepEqual(parseGoals('{"a":1}'), []);
	assert.deepEqual(parseGoals(null), []);
});

test('widens the gallery tiles that would leave a hole on a two-column phone wall', () => {
	assert.deepEqual(widen(['main', 'unit', 'unit']), []);
	assert.deepEqual(widen(['main', 'unit', 'unit', 'wide', 'unit']), [4]);
	assert.deepEqual(widen(['tall', 'unit', 'unit']), []);
	assert.deepEqual(widen(['tall', 'tall']), []);
	assert.deepEqual(widen(['tall']), [0]);
	assert.deepEqual(widen(['tall', 'unit']), [1, 0]);
	assert.deepEqual(widen([]), []);
});

test('every admin route needs a login except signing in and first setup', () => {
	for (const id of ['/admin', '/admin/messages', '/admin/articles/[id]', '/admin/a-page-added-later']) assert.equal(needsLogin(id), true, id);
	for (const id of ['/admin/login', '/admin/setup', '/', '/artikel/[slug]', '/administrasi', null]) assert.equal(needsLogin(id), false, String(id));
});
