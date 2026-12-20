import { test } from 'node:test';
import assert from 'node:assert/strict';
import { browserLanguage, continuingVisit, deviceType, idleMs } from '../lib/visits.ts';

const id = '82c3b1da-d1cb-47d8-a96c-2a3dd02b92bf';
test('new visit begins at 60 minutes of inactivity, not an hour after arrival', () => {
	assert.equal(idleMs, 3600000);
	assert.equal(continuingVisit(id+'.0', 3599999), id);
	assert.equal(continuingVisit(id+'.0', 3600000), null);
	assert.equal(continuingVisit(id+'.0', 3600001), null);
	assert.equal(continuingVisit(id+'.3000000', 6000000), id);
	assert.equal(continuingVisit(id+'.3000000', 6600000), null);
	assert.equal(continuingVisit('', 0), null);
	assert.equal(continuingVisit(id+'.10', 0), null);
});
test('browser language is independent of fallback and distinguishes Chinese scripts', () => {
	for (const [tag, value] of [['zh-TW','zh-Hant'],['zh-HK','zh-Hant'],['zh-Hans-TW','zh-Hans'],['zh_CN','zh-Hans'],
		['ja-JP','ja'],['vi-VN','vi'],['en-US','en'],['ko-KR','ko'],['th','th'],['','unknown'],['bad tag','unknown']]) {
		assert.equal(browserLanguage(tag), value);
	}
});
test('device class is coarse', () => {
	assert.equal(deviceType('iPhone Mobile',true),'mobile');
	assert.equal(deviceType('Macintosh',true),'tablet');
	assert.equal(deviceType('Macintosh',false),'desktop');
});
