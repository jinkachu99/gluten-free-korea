import assert from 'node:assert/strict';
import { once } from 'node:events';
import { get } from 'node:http';
import { mkdtemp, readlink, readdir, rm, truncate, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { setTimeout } from 'node:timers/promises';
import { createStaticServer } from '../server.mjs';

async function withServer(t) {
  const directory = await mkdtemp(join(tmpdir(), 'gf-korea-server-'));
  const server = createStaticServer(directory);
  t.after(async () => {
    await new Promise((resolve) => {
      server.close(resolve);
      server.closeAllConnections();
    });
    await rm(directory, { recursive: true, force: true });
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return { server, directory, url: 'http://127.0.0.1:' + server.address().port };
}

test('static server streams an existing file, responds to HEAD, and rejects a missing asset', async (t) => {
  const { directory, url } = await withServer(t);
  await writeFile(join(directory, 'index.html'), 'Travel guide');
  await writeFile(join(directory, '404.html'), 'Page not found');
  const response = await fetch(url + '/');
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'Travel guide');

  const head = await fetch(url + '/', { method: 'HEAD' });
  assert.equal(head.headers.get('content-length'), '12');
  assert.equal(await head.text(), '');
  assert.equal((await fetch(url + '/missing.png')).status, 404);
  const missingPage = await fetch(url + '/unknown-page');
  assert.equal(missingPage.status, 404);
  assert.equal(await missingPage.text(), 'Page not found');
});

test('interrupted downloads release the open file descriptor', { skip: process.platform !== 'linux' }, async (t) => {
  const { server, directory, url } = await withServer(t);
  const file = join(directory, 'large.bin');
  await writeFile(file, '');
  await truncate(file, 64 * 1024 * 1024);
  const responseClosed = new Promise((resolve) => {
    server.once('request', (_request, response) => response.once('close', resolve));
  });
  await new Promise((resolve, reject) => {
    get(url + '/large.bin', (response) => {
      response.once('error', reject);
      response.once('data', () => {
        response.destroy();
        resolve();
      });
    }).once('error', reject);
  });
  await responseClosed;

  async function hasOpenFile() {
    const descriptors = await readdir('/proc/self/fd');
    const targets = await Promise.all(descriptors.map((fd) => readlink('/proc/self/fd/' + fd).catch(() => '')));
    return targets.includes(file);
  }

  for (let i = 0; i < 30 && await hasOpenFile(); i++) await setTimeout(10);
  assert.equal(await hasOpenFile(), false);
});
