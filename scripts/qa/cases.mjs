import { strict as assert } from 'node:assert';
import { join } from 'node:path';
import { launch, url } from './browser.mjs';

const browser = await launch();
const base = process.env.QA_OUTPUT;
const errors = [];
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(7000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400 && !response.url().endsWith('/missing-page')) errors.push(response.url());
  });
  const notebook = await (await page.request.get(url + '/notebook.json')).json();
  const paths = notebook.projects.map(p => new URL(p.url).pathname);
  const sitemap = await (await page.request.get(url + '/sitemap.xml')).text();
  const robots = await (await page.request.get(url + '/robots.txt')).text();
  assert.match(robots, /sitemap\.xml/);
  assert.equal(sitemap.match(/<loc>/g).length, paths.length + 4);
  assert.ok(!sitemap.includes('404'));
  let nodes = 0;
  for (const [width, scheme] of [[1440, 'dark'], [360, 'light'], [1440, 'light'], [360, 'dark']]) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({width, height: width === 360 ? 800 : 900});
    for (const path of ['/work', ...paths, '/about', '/colophon', '/missing-page']) {
      await page.goto(url + path);
      const slug = path.split('/').at(-1);
      await page.evaluate(async () => {
        await document.fonts.ready;
        for (const img of document.images) img.loading = 'eager';
        await Promise.all([...document.images].map(img => img.decode()));
      });
      const label = scheme + '-' + width + '-' + slug;
      if (base) await page.screenshot({path:join(base, label + '.jpg'), quality:90, fullPage:true});
      if (path === '/missing-page') {
        assert.match(await page.locator('meta[name="robots"]').getAttribute('content'), /noindex/);
        continue;
      }
      const canonical = await page.locator('link[rel=canonical]').getAttribute('href');
      assert.equal(new URL(canonical).pathname, path);
      assert.ok(sitemap.includes('<loc>' + canonical + '</loc>'));
      const og = await page.locator('meta[property="og:image"]').getAttribute('content');
      assert.equal(new URL(og).pathname, '/og/' + slug + '.png');
      assert.ok((await page.request.get(url + '/og/' + slug + '.png')).ok());
      if (path === '/work') {
        assert.deepEqual(await page.locator('.archive-index a').evaluateAll(links => links.map(a => a.pathname)), paths);
      }
      if (slug === 'promptdiet') {
        assert.deepEqual(await page.locator('.benchmark tbody tr').allTextContents(), [
          'Python40113Retained', 'Browser40116Retained',
        ]);
      }
      const i = paths.indexOf(path);
      if (i === -1) continue;
      assert.equal(await page.locator('.previous-case').getAttribute('href'), paths.at(i - 1));
      assert.equal(await page.locator('.next-case').getAttribute('href'), paths[(i + 1) % paths.length]);
      assert.equal(await page.locator('.case-nav li').count(), await page.locator('[data-story] h2').count());
      for (const item of await page.locator('[data-node]').all()) {
        const id = await item.getAttribute('data-node');
        await item.press('Enter');
        await page.waitForSelector('#' + id + ' details[open]');
        assert.equal(new URL(page.url()).hash, '#' + id);
        nodes++;
      }
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForFunction(() => document.querySelector('[data-read-progress]').value === 100);
    }
    console.log('Checked', width, scheme);
  }
  await page.goto(url + '/projects/openprep#op-filter');
  await page.waitForSelector('#op-filter details[open]');
  await page.goto(url + '/#skills');
  await page.waitForURL('**/about#toolbox');
  assert.deepEqual(errors, []);
  console.log({nodes, projects: paths.length});
} finally {
  await browser.close();
}
