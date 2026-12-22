// node --experimental-strip-types --test tests/locale.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectLocale } from '../lib/locale.ts';

test('QR menu respects preferred languages and ignores disabled entries', () => {
	for (const [header, expected] of [
		['ko-KR, en;q=0.8', 'ko'],
		['ja-JP,en-US;q=0.7', 'ja'],
		['fr', 'en'],
		['es-ES,en;q=0.7', 'es'],
		['es-MX', 'es'],
		['ja;q=0,ko;q=0.7,en;q=1', 'en'],
		['', 'ko'],
		['*', 'ko'],
	]) assert.equal(selectLocale(undefined, header), expected);
});

test('manual selection takes priority over the browser', () => {
	assert.equal(selectLocale('es', 'ko'), 'es');
	assert.equal(selectLocale('ko', 'en-US'), 'ko');
	assert.equal(selectLocale('ja', 'ko-KR'), 'ja');
	assert.equal(selectLocale('en', 'ja'), 'en');
	assert.equal(selectLocale('invalid', 'ja'), 'ja');
});
