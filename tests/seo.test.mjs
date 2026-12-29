import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { build } from 'vite';
import { createStaticServer } from '../server.mjs';

const origin = 'https://glutenfreeinkorea.com';
const publicRoutes = ['/', '/dining-card', '/dishes', '/grocery', '/phrases', '/submit'];
let directory;
let server;
let local;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), 'gf-korea-seo-'));
  await build({ logLevel: 'silent', build: { outDir: directory } });
  server = createStaticServer(directory);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  local = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  if (directory) await rm(directory, { recursive: true, force: true });
});

const readHead = (html) => html.match(/<head>([\s\S]*?)<\/head>/)[1];
const jsonLd = (head) => JSON.parse(head.match(/type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const content = (head, attr, name) => head.split(`${attr}="${name}" content="`)[1]?.split('"')[0];

test('public routes prerender unique search metadata, social previews and one primary heading', async () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const path of publicRoutes) {
    const response = await fetch(local + path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const head = readHead(html);
    assert.match(html, /<html lang="en">/);
    const headings = [...html.matchAll(/<h([1-6])\b/g)].map((match) => Number(match[1]));
    assert.equal(headings[0], 1, path);
    assert.equal(headings.filter((heading) => heading === 1).length, 1, path);
    assert.ok(headings.every((heading, index) => !index || heading <= headings[index - 1] + 1), path);

    const title = head.match(/<title\b[^>]*>([^<]+)<\/title>/)[1];
    const description = content(head, 'name', 'description');
    assert.ok(title && description, path);
    titles.add(title);
    descriptions.add(description);
    assert.equal(head.split('rel="canonical"').length, 2, path);
    assert.ok(head.includes(`rel="canonical" href="${origin + path}"`), path);
    assert.doesNotMatch(head, /name="robots" content="noindex"/, path);
    assert.equal(content(head, 'property', 'og:url'), origin + path);
    assert.equal(content(head, 'property', 'og:title'), title);
    assert.equal(content(head, 'property', 'og:description'), description);
    assert.equal(content(head, 'property', 'og:image'), origin + '/og-image.png');
    assert.equal(content(head, 'name', 'twitter:card'), 'summary_large_image');
    assert.equal(content(head, 'name', 'twitter:title'), title);
    assert.equal(content(head, 'name', 'twitter:description'), description);
    assert.equal(content(head, 'name', 'twitter:image'), origin + '/og-image.png');
    assert.ok(content(head, 'name', 'twitter:image:alt'), path);

    const data = jsonLd(head);
    if (path === '/') {
      const [site, finder] = data['@graph'];
      assert.equal(site['@type'], 'WebSite');
      assert.equal(site.url, origin + '/');
      assert.equal(site.name, 'Gluten-Free Korea');
      assert.equal(finder['@type'], 'CollectionPage');
      assert.equal(finder.mainEntity['@type'], 'ItemList');
      assert.deepEqual(finder.mainEntity.itemListElement.map(({ url }) => url),
        publicRoutes.slice(1, -1).map((route) => origin + route));
    } else {
      assert.equal(data['@type'], 'WebPage');
      assert.equal(data.url, origin + path);
    }
  }
  assert.equal(titles.size, publicRoutes.length);
  assert.equal(descriptions.size, publicRoutes.length);
});

test('robots, sitemap and the social image are served as static files', async () => {
  for (const [path, type, check] of [
    ['/robots.txt', 'text/plain', (bytes) => {
      assert.match(bytes.toString(), /^User-agent: \*\nAllow: \//);
      assert.ok(bytes.toString().includes('Sitemap: ' + origin + '/sitemap.xml'));
    }],
    ['/sitemap.xml', 'application/xml', (bytes) => {
      const xml = bytes.toString();
      assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
      assert.deepEqual([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]),
        publicRoutes.map((path) => origin + path));
    }],
    ['/og-image.png', 'image/png', (bytes) => {
      assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
      assert.equal(bytes.readUInt32BE(16), 1200);
      assert.equal(bytes.readUInt32BE(20), 630);
    }],
  ]) {
    const response = await fetch(local + path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('content-type').split(';')[0], type);
    check(Buffer.from(await response.arrayBuffer()));
  }
  assert.ok((await readFile(join(directory, '_worker.js'))).length);
});

test('the owner sign-in and 404 are not indexable or presented as public social previews', async () => {
  const review = await fetch(local + '/review');
  assert.equal(review.status, 200);
  const missing = await fetch(local + '/missing');
  assert.equal(missing.status, 404);
  const reviewHead = readHead(await review.text());
  const missingHead = readHead(await missing.text());
  for (const head of [reviewHead, missingHead]) {
    assert.equal(content(head, 'name', 'robots'), 'noindex');
    assert.doesNotMatch(head, /application\/ld\+json|property="og:/);
  }
  assert.doesNotMatch(missingHead, /rel="canonical"/);
});
