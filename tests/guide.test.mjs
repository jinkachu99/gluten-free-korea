import assert from 'node:assert/strict';
import test from 'node:test';
import { areas, places } from '../src/data/places.ts';
import { copyText, filterDishes, filterGroceries, filterPlaces, koreanCardText, mergePlaces } from '../src/guide.ts';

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

test('all 14 curated places have unique slugs and mapped coordinates in Korea', () => {
  assert.equal(places.length, 14);
  assert.equal(new Set(places.map(({ id }) => id)).size, places.length);
  for (const { id, lat, lng } of places) {
    assert.match(id, /^[a-z\d]+(?:-[a-z\d]+)*$/);
    assert.ok(lat > 33 && lat < 39 && lng > 125 && lng < 130, id);
  }
});

test('venue search combines text and type and de-duplicates community listings', () => {
  assert.deepEqual(filterPlaces('All', 'All', 'Bakery / cafe', '  앙베어베이크 연남동 ').map(({ id }) => id), ['angbearbake']);
  assert.deepEqual(filterPlaces('All', 'All', 'Meal / brunch', '앙베어베이크'), []);
  const community = { ...places[0], id: 'community-new', name: 'New Cafe', community: true };
  const merged = mergePlaces(places, [{ ...places[0], name: 'Duplicate' }, community, community]);
  assert.equal(merged.length, places.length + 1);
  assert.equal(merged[0], places[0]);
  assert.deepEqual(filterPlaces('All', 'All', 'All', 'ＮＥＷ cafe', merged), [community]);
});

test('dish search also matches ingredient names in Korean and English', () => {
  for (const query of ['간장', 'SOY SAUCE']) {
    const matching = filterDishes(query, 'Caution / Ask', 'All').map((dish) => dish.korean);
    for (const name of ['불고기 · 갈비', '잡채', '미역국']) assert.ok(matching.includes(name));
  }
  assert.equal(filterDishes('생선구이', 'Safe', 'All').length, 0);
  assert.ok(filterDishes('생선구이', 'Caution / Ask', 'All')[0].tip[0].includes('소금만 뿌려 구워 주세요.'));
});

test('grocery filters show all items, combine conditions and handle no matches', () => {
  assert.ok(filterGroceries('All', 'All').length > 8);
  const snacks = filterGroceries('Convenience store', 'Snack');
  assert.ok(snacks.some((item) => item.korean.includes('포카칩 오리지널')));
  assert.ok(snacks.every((item) => item.type === 'Snack' && item.storeTypes.includes('Convenience store')));
  assert.deepEqual(filterGroceries('Online', 'Drink'), []);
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
  assert.match(strict, /밀·보리 등 글루텐이 들어간 음식과 조리도구, 불판, 프라이팬, 냄비, 도마, 튀김기름을 함께 쓰거나 국수 삶은 물을 재사용하지 말아 주세요/);
  assert.doesNotMatch(sensitive, /셀리악병|깨끗한 조리도구/);
});

test('the Korean card explains gluten up front and can speak for a child in either mode', () => {
  assert.match(koreanCardText('strict'), /^저는 밀가루·보리·호밀\(글루텐\)/);
  const child = koreanCardText('strict', 'For my child');
  assert.match(child, /^제 아이는 글루텐을 먹을 수 없어요\(밀가루·보리·호밀\)/);
  assert.match(child, /제 아이가 셀리악병이 있어서/);
  for (const term of ['국간장·맛간장', '부침가루', '다시다', '물엿·엿기름', '어묵·맛살', '귀리']) assert.ok(child.includes(term));
  assert.doesNotMatch(koreanCardText('sensitive', 'For my child'), /셀리악병/);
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
