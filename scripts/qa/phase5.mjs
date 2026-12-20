import { strict as assert } from 'node:assert';
import { join } from 'node:path';
import { launch, url } from './browser.mjs';

const browser = await launch();
const out = process.env.QA_OUTPUT;
const errors = [];

async function snap(page, name) {
  if (!out) return;
  await page.screenshot({ path: join(out, `${name}.jpg`), quality: 90 });
}

try {
  // 1. Hero ridge + Showreel Theater + Command Palette parity in Ink & Paper
  for (const colorScheme of ['dark', 'light']) {
    const page = await browser.newPage({ colorScheme, viewport: { width: 1440, height: 900 } });
    page.setDefaultTimeout(8000);
    page.on('pageerror', err => errors.push(`${colorScheme}: ${err.message}`));

    let mp4Requests = 0;
    page.on('request', req => {
      if (req.url().endsWith('.mp4')) mp4Requests++;
    });

    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(350);

    // Hero ridge keyboard waypoints & pointer interaction
    const ridgeControl = page.locator('[data-ridge-control]');
    await ridgeControl.waitFor({ state: 'visible' });
    await ridgeControl.focus();
    await page.waitForSelector('[data-ridge-readout][data-visible]');
    const initialReadout = await page.locator('[data-ridge-readout]').innerText();
    await page.keyboard.press('ArrowRight');
    const nextReadout = await page.locator('[data-ridge-readout]').innerText();
    assert.notEqual(nextReadout, initialReadout);
    assert.match(await page.locator('[data-ridge-status]').innerText(), /East saddle/);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(120);
    if (colorScheme === 'dark') await snap(page, 'p5-hero-ridge-ink');
    else await snap(page, 'p5-hero-ridge-paper');

    // Pointer hover + settle (verify readout clears on blur/mouseleave)
    const box = await ridgeControl.boundingBox();
    assert.ok(box);
    await page.mouse.move(box.x + box.width * 0.45, box.y + box.height * 0.45);
    await page.waitForTimeout(150);
    await page.mouse.move(10, 10);
    await ridgeControl.evaluate(el => el.blur());
    await page.waitForTimeout(750);
    assert.equal(await page.locator('[data-ridge-readout][data-visible]').count(), 0);

    // Showreel zero pre-intent transfer + inline launch -> Theater Mode
    assert.equal(mp4Requests, 0, 'Showreel MP4 must not preload before intent');
    const launchBtn = page.locator('[data-reel-launch]');
    await launchBtn.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const img = document.querySelector('.reel-poster');
      return img && img.complete && img.naturalWidth > 0;
    });
    if (colorScheme === 'dark') await snap(page, 'p5-showreel-inline');
    await launchBtn.click();
    await page.waitForSelector('#showreel-dialog[open]');
    assert.equal(await page.locator('main#main').getAttribute('aria-hidden'), 'true');
    assert.equal(await page.locator('#showreel-dialog').getAttribute('aria-modal'), 'true');

    await page.waitForFunction(() => {
      const v = document.querySelector('#showreel-dialog video');
      return v && v.currentTime > 0 && !v.paused;
    });
    assert.ok(mp4Requests > 0);
    if (colorScheme === 'dark') {
      await page.waitForFunction(() => document.querySelector('#showreel-dialog video').currentTime > 1.2);
      await snap(page, 'p5-showreel-theater');
    }

    await page.keyboard.press('Control+k');
    assert.equal(await page.locator('dialog[open]').count(), 1);
    assert.equal(await page.locator('#showreel-dialog[open]').count(), 1);
    if (await page.evaluate(() => document.fullscreenEnabled)) {
      await page.keyboard.press('f');
      await page.waitForFunction(() => document.fullscreenElement?.matches('.reel-player'));
      assert.ok(await page.locator('[data-reel-seek]').isVisible());
      await page.keyboard.press('f');
      await page.waitForFunction(() => !document.fullscreenElement);
    }
    // Toggle mute, pause, seek, and Escape close + focus return
    const muteBtn = page.locator('[data-reel-mute]');
    await muteBtn.click();
    assert.equal(await muteBtn.getAttribute('aria-pressed'), 'true');
    const toggleBtn = page.locator('[data-reel-toggle]');
    await toggleBtn.click();
    assert.equal(await page.locator('#showreel-dialog video').evaluate(v => v.paused), true);
    await page.locator('[data-reel-seek]').fill('50');
    await page.locator('[data-reel-seek]').dispatchEvent('input');
    const seeked = await page.locator('#showreel-dialog video').evaluate(v => v.currentTime);
    assert.ok(seeked > 5, `Expected seek > 5s, got ${seeked}`);

    await page.keyboard.press('Escape');
    await page.waitForSelector('#showreel-dialog:not([open])');
    assert.equal(await page.locator('main#main').getAttribute('aria-hidden'), null);
    assert.ok(await page.locator('[data-reel-launch]:focus').count());

    await page.locator('.play-reel').click();
    await page.waitForSelector('#showreel-dialog[open]');
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('.play-reel:focus').count());
    assert.ok(await page.locator('#showreel-dialog video').evaluate(v => v.paused));

    // Command palette Tab trap, aria-hidden cleanup, and WebMCP check
    await page.keyboard.press('Control+k');
    await page.waitForSelector('#command-palette[open]');
    await page.waitForTimeout(220);
    const palRect = await page.locator('#command-palette').evaluate(el => {
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, width: r.width, innerH: window.innerHeight };
    });
    assert.ok(palRect.top >= 0 && palRect.bottom <= palRect.innerH && palRect.width > 200, JSON.stringify(palRect));
    assert.equal(await page.locator('main#main').getAttribute('aria-hidden'), 'true');
    if (colorScheme === 'dark') await snap(page, 'p5-palette-ink');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#command-palette:not([open])');
    assert.equal(await page.locator('main#main').getAttribute('aria-hidden'), null);

    await page.context().close();
  }

  // 2. Showreel error fallback check (404 MP4)
  {
    const page = await browser.newPage({ colorScheme: 'dark', viewport: { width: 1280, height: 800 } });
    await page.route('**/showreel.mp4', route => route.fulfill({ status: 404 }));
    await page.goto(url);
    await page.locator('[data-reel-launch]').click();
    await page.waitForSelector('#showreel-dialog[open]');
    await page.waitForSelector('[data-reel-fallback]:not([hidden])');
    assert.ok(await page.locator('[data-reel-close]:focus').count());
    assert.equal(await page.locator('#showreel-dialog video').evaluate(v => v.controls), true);
    await page.keyboard.press('Escape');
    await page.context().close();
  }

  // 3. Route transitions + Back/Forward + FLIP fallback + WebMCP stub
  {
    const page = await browser.newPage({ colorScheme: 'dark', viewport: { width: 1440, height: 900 } });
    await page.addInitScript(() => {
      const tools = [];
      Object.defineProperty(navigator, 'modelContext', {
        value: { registerTool: tool => tools.push(tool) },
      });
      window.__mockTools = tools;
    });
    await page.goto(url);
    await page.waitForFunction(() => window.__mockTools.length === 2);
    const listRes = await page.evaluate(async () => {
      const t = window.__mockTools.find(x => x.name === 'list_notebook_projects');
      return JSON.parse((await t.execute({ skill: 'gemini' })).content[0].text);
    });
    assert.equal(listRes[0].title, 'COMSATSPrepHub');

    // Home -> OpenPrep -> Next Case -> Back -> Work Archive -> PromptDiet
    await page.locator('[data-project="openprep"] .showcase-links .button').click();
    await page.waitForURL('**/projects/openprep');
    assert.ok(await page.locator('.case-progress-bar').count());
    await page.locator('.next-case').click();
    await page.waitForURL('**/projects/comsatsprephub');
    await page.goBack();
    await page.waitForURL('**/projects/openprep');
    await page.goForward();
    await page.waitForURL('**/projects/comsatsprephub');
    await page.locator('.primary-nav [href="/work"]').click();
    await page.waitForURL('**/work');
    await page.locator('.archive-index a[href="/projects/promptdiet"]').click();
    await page.waitForURL('**/projects/promptdiet');
    await page.locator('.primary-nav [href="/about"]').click();
    await page.waitForURL('**/about');
    await page.locator('.site-header .wordmark').click();
    await page.waitForURL(url + '/');
    await page.context().close();
  }

  // 4. Reduced motion check on hero ridge & page transitions
  {
    const page = await browser.newPage({ colorScheme: 'dark', viewport: { width: 360, height: 800 }, reducedMotion: 'reduce' });
    await page.goto(url);
    assert.equal(await page.locator('.ridge-canvas').isHidden(), true);
    assert.equal(await page.locator('[data-ridge-control]').isHidden(), true);
    await snap(page, 'p5-mobile-reduced');
    await page.context().close();
  }

  // No transitions, no idle loop after keyboard selection, and a cached history return.
  {
    const page = await browser.newPage({ viewport: {width: 1280, height: 860} });
    page.setDefaultTimeout(7000);
    await page.addInitScript(() => {
      Object.defineProperty(document, 'startViewTransition', { value: undefined });
      for (const key of ['onpageswap', 'onpagereveal']) {
        let owner = window;
        while (owner && !Object.hasOwn(owner, key)) owner = Object.getPrototypeOf(owner);
        if (owner) Reflect.deleteProperty(owner, key);
      }
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (...args) {
        if (this.hasAttribute('data-case-preview')) window.fallbackAnimated = true;
        return animate.apply(this, args);
      };
      const original = CanvasRenderingContext2D.prototype.clearRect;
      window.draws = 0;
      CanvasRenderingContext2D.prototype.clearRect = function (...args) {
        if (this.canvas.matches('.ridge-canvas')) window.draws++;
        return original.apply(this, args);
      };
    });
    await page.goto(url);
    await page.locator('.site-header [data-theme-toggle]').click();
    await page.locator('[data-ridge-control]').press('ArrowRight');
    await page.waitForTimeout(1500);
    const count = await page.evaluate(() => window.draws);
    assert.ok(count > 0);
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => window.draws), count);
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', {persisted:true})));
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted:true})));
    await page.locator('[data-ridge-control]').press('ArrowLeft');
    await page.waitForFunction(n => window.draws > n, count);
    await page.goto(url + '/work');
    await page.locator('.archive-index [href="/projects/openprep"]').click();
    await page.waitForURL('**/projects/openprep');
    await page.waitForFunction(() => window.fallbackAnimated);
    await page.context().close();
  }
  {
    const page = await browser.newPage();
    await page.addInitScript(() => Object.defineProperty(navigator, 'connection', {value:{saveData:true}}));
    await page.goto(url);
    await page.waitForTimeout(750);
    assert.ok(await page.locator('[data-ridge-control]').isHidden());
    assert.ok(await page.locator('.ridge').isVisible());
    assert.equal(await page.evaluate(() => performance.getEntriesByType('resource')
      .some(e => /hero-ridge|pointer-motion|.mp4/.test(e.name))), false);
    await page.context().close();
  }
  {
    const page = await browser.newPage({ isMobile:true, hasTouch:true, viewport:{width:360,height:800} });
    page.setDefaultTimeout(7000);
    await page.goto(url);
    await page.locator('[data-ridge-control]').tap();
    await page.waitForSelector('[data-ridge-readout][data-visible]');
    await page.locator('.play-reel').tap();
    await page.waitForFunction(() => document.querySelector('#showreel-dialog video').currentTime > 0);
    await page.locator('[data-reel-close]').tap();
    await page.locator('[data-command-open]').tap();
    await page.waitForSelector('#command-query:focus');
    await page.keyboard.press('Escape');
    await page.context().close();
  }

  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ phase5: 'ok', errors }));
} finally {
  await browser.close();
}
