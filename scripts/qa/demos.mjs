import { strict as assert } from 'node:assert';
import { join } from 'node:path';
import { launch, url } from './browser.mjs';

const browser = await launch();
const errors = [];
try {
  for (const [width, height, colorScheme] of [[1440, 900, 'dark'], [390, 844, 'light'], [320, 568, 'dark']]) {
    const mobile = width < 768;
    const page = await browser.newPage({ colorScheme, viewport: { width, height }, hasTouch: mobile, isMobile: mobile });
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    const el = selector => page.locator(selector);
    const activate = selector => mobile ? el(selector).tap() : el(selector).click();
    const capture = async (selector, name) => {
      if (!process.env.QA_OUTPUT) return;
      await el(selector).screenshot({ path: join(process.env.QA_OUTPUT, colorScheme + '-' + width + '-' + name + '.jpg'), quality: 92 });
    };
    // Never replace the developer's system clipboard during QA.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async value => { window.copied = value; } } });
    });
    await page.goto(url);
    if (mobile) {
      await activate('[data-mobile-menu-open]');
      await page.keyboard.press('Shift+Tab');
      assert.ok(await el('.mobile-drawer :focus').count());
      await page.keyboard.press('Escape');
      await el('[data-mobile-menu-open]:focus').waitFor();
    }
    for (const mode of ['wireframe', 'intelligence', 'terrain']) {
      await activate('[data-mode="' + mode + '"].mode-btn');
      assert.equal(await el('.ridge-stage').getAttribute('data-mode'), mode);
      await page.waitForTimeout(650);
      await capture('.terrain-frame', mode);
    }
    await activate('[data-pd-engine="browser"]');
    assert.equal(await el('[data-pd-out]').innerText(), '16');
    if (!mobile) {
      await el('#pd-compare').fill('60');
      assert.equal(await el('.pd-split-wrap').evaluate(e => e.style.getPropertyValue('--pd-split')), '60%');
    }
    await activate('[data-pd-run]');
    await page.waitForFunction(() => document.querySelector('[data-pd-code-browser]').scrollTop > 0);
    await activate('[data-pd-engine="python"]');
    assert.equal(await el('[data-pd-out]').innerText(), '13');
    await activate('.op-opt:nth-child(2)');
    assert.match(await el('[data-op-feedback]').innerText(), /^Correct/);
    await activate('[data-op-next]');
    await activate('.op-opt:first-child');
    assert.match(await el('[data-op-feedback]').innerText(), /Constant/);
    await activate('[data-op-rec-btn]');
    await el('[data-op-recovery][data-state="recovered"]').waitFor();
    await activate('[data-cp-shot="nat"]');
    assert.ok(await el('[data-cp-img="nat"]').isVisible());
    await activate('[data-cp-mode="invalid"]');
    assert.match(await el('[data-cp-verdict]').innerText(), /Rejected/);
    await capture('.cp-demo', 'validation');
    await activate('[data-rg-view="shop"]');
    assert.ok(await el('[data-rg-panel="shop"]').isVisible());
    await el('#city-skardu').press('ArrowRight');
    assert.ok(await el('#chapter-karachi').isVisible());
    await el('[data-pin="islamabad"]').press('Enter');
    assert.ok(await el('#chapter-islamabad').isVisible());
    await activate('[data-tech-name="Python"]');
    assert.equal(await el('[data-ins-name]').innerText(), 'Python');
    await activate('[data-att-view="matrix"]');
    await el('[data-mr="1"]').first().press('Enter');
    assert.ok(await el('[data-mr="1"]:focus').count());
    await capture('.lab-shell', 'matrix');
    await el('#lab-attention').press('ArrowRight');
    await el('[data-tok-input]').fill('one two');
    assert.equal(await el('[data-tok-words]').innerText(), '2');
    await capture('.lab-shell', 'tokens');
    await activate('#lab-ml');
    await el('[data-ml-degree]').fill('9');
    assert.equal(await el('[data-ml-status]').innerText(), 'Overfitting');
    await capture('.lab-shell', 'ml');
    await activate('#lab-terrain');
    await activate('[data-ter-random]');
    await activate('[data-ter-reset]');
    assert.equal(await el('[data-ter-seed-val]').innerText(), '1042');
    await capture('.lab-shell', 'studio');
    const downloaded = page.waitForEvent('download');
    await activate('[data-ter-export]');
    assert.match((await downloaded).suggestedFilename(), /1042\.png/);
    await activate('[data-copy-email]');
    assert.equal(await page.evaluate(() => window.copied), await el('.email-link').innerText());
    assert.equal(await el('.contact-form').evaluate(form => form.checkValidity()), false);
    await page.goto(url + '/work');
    await activate('[data-filter="Education"]');
    await activate('[data-view="grid"]');
    assert.equal(await el('[data-layout="grid"] > li:visible').count(), 3);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
    assert.ok(await el('[data-terrain-modes]').isHidden());
    await capture('.introduction', 'fallback');
    await page.context().close();
    console.log('Checked demos', width, colorScheme);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
