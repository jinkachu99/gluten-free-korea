import assert from 'node:assert/strict';
import test from 'node:test';
import { areas } from '../src/data/places.ts';
import { copyText, filterDishes, filterPlaces, koreanCardText } from '../src/guide.ts';

test('dish search matches English, Hangul and romanization and combines filters', () => {
  for (const query of [' Pork belly ', '삼겹살', ' SAMGYEOPSAL ']) {
    assert.deepEqual(filterDishes(query, 'Safe', 'Mains & BBQ').map((dish) => dish.korean), ['생삼겹살']);
  }
  assert.ok(filterDishes('', 'All', 'All').length >= 24);
  assert.ok(filterDishes('설렁탕', 'Caution / Ask', 'Soups & Stews').length === 1);
  assert.deepEqual(filterDishes('samgyeopsal', 'Unsafe', 'All'), []);
  assert.deepEqual(filterDishes('not-a-dish', 'All', 'All'), []);
});

test('venue filters combine area and safety and can return no places', () => {
  assert.ok(filterPlaces('All', 'All').length >= 10);
  assert.ok(areas.every((area) => filterPlaces(area, 'All').length > 0));
  const dedicatedMapo = filterPlaces('Seoul - Hongdae/Mapo', 'Dedicated GF');
  assert.ok(dedicatedMapo.length > 0);
  assert.ok(dedicatedMapo.every((place) => place.area === 'Seoul - Hongdae/Mapo' && place.safety === 'Dedicated GF'));
  assert.deepEqual(filterPlaces('Jeju', 'Dedicated GF'), []);
});

test('the two dining card modes share ingredients but give different prep directions', () => {
  const strict = koreanCardText('strict');
  const sensitive = koreanCardText('sensitive');
  for (const content of [strict, sensitive]) {
    assert.match(content, /밀·밀가루, 보리, 호밀, 간장, 고추장, 된장, 쌈장, 보리차/);
    assert.match(content, /흰쌀밥, 소금, 순수 참기름/);
  }
  assert.match(strict, /셀리악병.*아주 적은 양/);
  assert.match(strict, /깨끗한 조리도구와 불판/);
  assert.match(strict, /밀·보리 등 글루텐이 들어간 음식과 조리도구, 불판, 튀김기름을 함께 사용하지 말아 주세요/);
  assert.doesNotMatch(sensitive, /셀리악병|깨끗한 조리도구/);
});

test('copy reports clipboard success, unavailability and rejection', async () => {
  let copied;
  assert.equal(await copyText('생수', { async writeText(value) { copied = value; } }), true);
  assert.equal(copied, '생수');
  assert.equal(await copyText('생수', undefined), false);
  assert.equal(await copyText('생수', { async writeText() { throw new Error('Access denied'); } }), false);
});

test('copy uses selection only when the Clipboard API is unavailable or rejects', async () => {
  const rejected = { async writeText() { throw new Error('Access denied'); } };
  const copied = [];
  const fallback = (value) => { copied.push(value); return true; };
  assert.equal(await copyText('생수', { async writeText() {} }, fallback), true);
  assert.equal(await copyText('소금', undefined, fallback), true);
  assert.equal(await copyText('보리차', rejected, fallback), true);
  assert.deepEqual(copied, ['소금', '보리차']);
  assert.equal(await copyText('밀', rejected, () => false), false);
  assert.equal(await copyText('보리', undefined, () => { throw new Error('Copy disabled'); }), false);
});
