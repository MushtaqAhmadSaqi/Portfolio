import { strict as assert } from 'node:assert';
import { join } from 'node:path';
import { launch, url, axePath } from './browser.mjs';

const browser = await launch();
const routes = ['/', '/work', '/about', '/colophon', '/projects/promptdiet', '/projects/openprep', '/projects/comsatsprephub', '/projects/regongches',
  '/projects/edulearn', '/projects/hotel-management-system', '/projects/vagafund', '/missing-page'];
const failures = [];
let scans = 0;
async function scan(page, label) {
  await page.addScriptTag({ path: axePath() });
  const violations = await page.evaluate(async () => {
    const results = await window.axe.run({runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']});
    return results.violations.map(v => [v.id, v.nodes.slice(0, 3).map(n => [n.target, n.failureSummary])]);
  });
  if (violations.length) failures.push({label, violations});
  scans++;
}
async function capture(page, name) {
  if (!process.env.QA_OUTPUT) return;
  await page.screenshot({path: join(process.env.QA_OUTPUT, name + '.jpg'), quality: 90, animations: 'disabled'});
}
async function reflow(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (overflow > 0) failures.push({ label, overflow });
}
try {
  for (const colorScheme of ['light','dark']) {
    for (const touch of [true, false]) {
      const width = touch ? 360 : 1440;
      const size = {width, height: touch ? 800 : 900};
      const prefix = colorScheme + '-' + width;
      const page = await browser.newPage({ colorScheme, viewport: size, isMobile: touch, hasTouch: touch });
      page.setDefaultTimeout(8000);
      page.on('pageerror', e => {
        const issue = {url: page.url(), message: e.message, stack: e.stack};
        failures.push(issue);
        console.error(prefix, issue);
      });
      for (const path of routes) {
        const response = await page.goto(url + path);
        assert.equal(response.status(), path === '/missing-page' ? 404 : 200);
        assert.equal(await page.locator('main h1').count(), 1);
        await page.evaluate(() => document.fonts.ready);
        await reflow(page, prefix + path);
        if (path === '/') {
          await page.waitForTimeout(420);
          await capture(page, prefix + '-home');
          assert.ok(await page.locator('.header-inner').evaluate(e => e.clientHeight <= 68));
          const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
          assert.equal(canvas, colorScheme === 'dark' ? 'rgb(10, 11, 13)' : 'rgb(245, 244, 239)');
          assert.ok(await page.locator('.ridge-stage').isVisible());
          assert.equal(await page.locator('.showcase-band').count(), 4);
          await page.keyboard.press('Tab');
          assert.ok(await page.locator('.skip-link:focus-visible').count());
          await page.keyboard.press('Enter');
          assert.ok(await page.locator('main:focus').count());
          await page.locator('#lab-log').scrollIntoViewIfNeeded();
          await page.locator('.att-tok').first().press('Enter');
          assert.match(await page.locator('[data-att-explain]').innerText(), /build.*0.24/);
          await page.locator('[data-att-view="matrix"]').focus();
          await page.keyboard.press('Control+k');
          assert.ok(await page.locator('#command-query:focus').count());
          assert.equal(await page.locator('#command-palette').evaluate(e => getComputedStyle(e).backdropFilter), 'none');
          assert.equal(await page.locator('#showreel-dialog').evaluate(e => getComputedStyle(e).backdropFilter), 'none');
          await capture(page, prefix + '-commands');
          await scan(page, prefix + ' commands');
          await page.keyboard.press('Tab');
          assert.ok(await page.locator('[data-command-close]:focus').count());
          await page.keyboard.press('Shift+Tab');
          await page.locator('#command-query').fill('zzz');
          assert.ok(await page.locator('.command-empty').isVisible());
          await page.locator('#command-query').fill('prep');
          assert.equal(await page.locator('[data-command-option]:visible').count(), 2);
          await page.keyboard.press('ArrowDown');
          assert.match(await page.locator('[data-command-option][aria-selected=true]').innerText(), /COMSATSPrepHub/);
          await page.keyboard.press('Escape');
          await page.waitForSelector('[data-att-view="matrix"]:focus');
          await page.locator('#work').evaluate(e => e.scrollIntoView());
          await page.waitForTimeout(500);
          await capture(page, prefix + '-work');
          const filters = await page.evaluate(() => [...document.querySelectorAll('*')].flatMap(e => {
            // Native video fallback children can report an empty computed value.
            const value = getComputedStyle(e).backdropFilter;
            return value && value !== 'none' ? [[e.nodeName, value]] : [];
          }));
          assert.ok(filters.length <= 1, JSON.stringify(filters));
          const preview = page.locator('[data-project="openprep"] .op-device-desktop');
          await preview.scrollIntoViewIfNeeded();
          assert.equal(await preview.evaluate(el => {
            const box = el.getBoundingClientRect();
            return document.elementFromPoint(box.x + box.width/2,box.y + box.height/2)?.closest('a')?.pathname;
          }), '/projects/openprep');
          await preview.click({force:true});
          await page.waitForURL('**/projects/openprep');
          await page.waitForTimeout(400);
          await page.goto(url);
        }
        if (path === '/colophon') {
          for (const row of await page.locator('.token-table:not(:first-of-type) tbody tr').all()) {
            const [paper, ink, min] = (await row.locator('td').allTextContents()).map(Number);
            assert.ok(Math.min(paper, ink) >= min);
          }
        }
        if (path === '/about' || path === '/projects/openprep') await capture(page, prefix + '-' + path.split('/').pop());
        await scan(page, prefix + path);
        if (!touch) {
          for (const w of [320,390,640,768,1024,1920]) {
            await page.setViewportSize({width:w, height:800});
            await reflow(page, colorScheme + ' ' + w + path);
            if (path === '/' && w === 320) {
              await capture(page, colorScheme + '-320');
              const height = await page.locator('.header-inner').evaluate(e => e.clientHeight);
              if (height > 68) failures.push({w, height});
            }
          }
          await page.setViewportSize({width:640, height:800});
          await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          await reflow(page, prefix + ' text 200% ' + path);
          await page.setViewportSize(size);
        }
      }
      await page.goto(url);
      await page.locator('.site-header [data-theme-toggle]').click();
      const next = colorScheme === 'dark' ? 'paper' : 'ink';
      await page.waitForFunction(theme => localStorage.getItem('notebook-theme') === theme, next);
      await page.reload();
      assert.equal(await page.locator('html').getAttribute('data-theme'), next);
      assert.equal(new Set(await page.locator('meta[name=theme-color]').evaluateAll(nodes => nodes.map(n => n.content))).size, 1);
      await page.keyboard.press('Control+k');
      await page.locator('#command-query').fill('terminal');
      await page.keyboard.press('Enter');
      for (const command of ['whoami', 'ls', 'contact', 'help', 'theme']) {
        await page.locator('#terminal-input').fill(command);
        await page.keyboard.press('Enter');
      }
      const reply = await page.locator('[data-terminal-output]').innerText();
      assert.ok(reply.includes('Switched theme → ' + (next === 'ink' ? 'paper' : 'ink')) && reply.includes('hotel-management-system'));
      console.log('Checked', prefix);
      await page.context().close();
    }
  }
  for (const legacy of ['mushtaq_portfolio_theme_v2', 'mushtaq_portfolio_theme', null]) {
    const test = await browser.newPage({colorScheme:'light', reducedMotion:'reduce'});
    await test.addInitScript(key => {
      if (key) localStorage.setItem(key, 'dark');
      else Object.defineProperty(window, 'localStorage', {get(){ throw Error('blocked'); }});
    }, legacy);
    await test.goto(url);
    if (legacy) assert.equal(await test.locator('html').getAttribute('data-theme'), 'ink');
    else {
      await test.locator('.site-header [data-theme-toggle]').click();
      assert.equal(await test.locator('html').getAttribute('data-theme'), 'ink');
    }
    await test.context().close();
  }
  const page = await browser.newPage({ viewport:{width:360,height:800}, javaScriptEnabled: false });
  for (const path of routes) {
    await page.goto(url + path);
    assert.ok(await page.locator('main h1').isVisible());
    assert.ok(await page.locator('[data-command-open]').isHidden());
  }
  const reduced = await browser.newPage({viewport:{width:360,height:800}});
  const cdp = await reduced.context().newCDPSession(reduced);
  await cdp.send('Emulation.setEmulatedMedia', {features:[
    {name:'prefers-reduced-motion',value:'reduce'}, {name:'prefers-reduced-transparency',value:'reduce'}]});
  await reduced.goto(url + '/#work');
  await reduced.waitForSelector('[data-scrolled]');
  assert.equal(await reduced.locator('header.site-header').evaluate(e => getComputedStyle(e).backdropFilter), 'none');
  await reduced.keyboard.press('Control+k');
  assert.equal(await reduced.evaluate(() => document.getAnimations().length), 0);
  await reduced.emulateMedia({forcedColors:'active'});
  await capture(reduced, 'forced-colors');
  console.log(JSON.stringify({scans,failures}));
  assert.equal(failures.length, 0);
} finally {
  await browser.close();
}
