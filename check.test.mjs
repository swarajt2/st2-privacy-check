import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { checkSite, inspect } from './check.mjs';
const pad = `<p>${'word '.repeat(150)}</p>`, GA = '<script async src="https://www.googletagmanager.com/gtag/js?id=G-1"></script>';
const FORM = '<form><input name="name"><input type="email" name="email"><textarea></textarea></form>';
const PAGES = {
  '/gaps': GA + FORM + pad,
  '/clean': '<script src="https://cdn.cookieyes.com/x.js"></script>' + GA + '<form><input type="email" name="email"><label><input type="checkbox"> I agree to the privacy policy</label></form><a href="/p">Privacy</a>' + pad,
  '/ownbanner': GA + '<script src="/app.js"></script>' + pad,
};
const srv = http.createServer((q, s) => { if (q.url === '/app.js') { s.setHeader('content-type', 'text/javascript'); return s.end('show("We use cookies")'); } const b = PAGES[q.url]; s.writeHead(b ? 200 : 404, { 'content-type': 'text/html' }); s.end(b || ''); });
let base;
test.before(() => new Promise((r) => srv.listen(0, '127.0.0.1', () => { base = `http://127.0.0.1:${srv.address().port}`; r(); })));
test.after(() => srv.close());
const ids = async (p) => (await checkSite(base + p)).findings.map((f) => f.id);
test('reports all three gaps', async () => assert.deepEqual(await ids('/gaps'), ['trackers', 'form', 'policy']));
test('reports nothing on a clean page', async () => assert.deepEqual(await ids('/clean'), []));
test("sees a banner built by the site's own script", async () => assert.deepEqual(await ids('/ownbanner'), []));
test('unreadable site is not a finding', async () => assert.deepEqual(await checkSite(base + '/none'), { ok: false }));
test('ignores commented-out tags, search and login forms', () => {
  const r = inspect(`<!-- ${GA} --><form role="search"><input type="email"></form><form><input type="email"><input type="password"></form>`);
  assert.equal(r.trackers.length, 0); assert.equal(r.forms, 0);
});
const cli = (...a) => new Promise((r) => execFile(process.execPath, ['bin/st2-privacy-check.mjs', ...a], (e, out) => r({ code: e ? e.code : 0, out })));
test('command line exit codes', async () => {
  const [g, c, n] = await Promise.all([cli(base + '/gaps'), cli(base + '/clean', '--json'), cli(base + '/none')]);
  assert.equal(g.code, 1); assert.match(g.out, /no consent banner was found/); assert.equal(c.code, 0); assert.equal(JSON.parse(c.out).ok, true); assert.equal(n.code, 2);
});
