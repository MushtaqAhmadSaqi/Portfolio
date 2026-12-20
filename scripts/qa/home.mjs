import { strict as assert } from 'node:assert';
import { launch, url } from './browser.mjs';

const browser = await launch();
const projects = ['promptdiet', 'openprep', 'comsatsprephub', 'regongches', 'edulearn', 'hotel-management-system', 'vagafund'];
const failures = [];
try {
  for (const colorScheme of ['light', 'dark']) {
    const touch = colorScheme === 'light';
    const page = await browser.newPage({ colorScheme, hasTouch: touch, isMobile: touch,
      viewport: touch ? { width: 360, height: 800 } : { width: 1440, height: 900 } });
    page.setDefaultTimeout(8000);
    let transfers = 0;
    page.on('request', request => { if (request.url().endsWith('.mp4')) transfers++; });
    page.on('pageerror', err => failures.push(err.message));
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const paths = await page.locator('.showcase-links .button, .archive-strip-list a').evaluateAll(nodes => nodes.map(a => a.pathname));
    assert.deepEqual(paths, projects.map(id => '/projects/' + id));
    assert.equal(await page.locator('.showcase-links .button').count(), 4);
    assert.ok(await page.locator('.hero-cta').evaluate(e => e.getBoundingClientRect().bottom <= innerHeight));
    const follow = async href => {
      if (touch) await page.locator('[data-mobile-menu-open]').tap();
      await page.locator((touch ? '.mobile-nav' : '.primary-nav') + ' [href="' + href + '"]').click();
    };
    const resume = await page.locator('.resume-link').getAttribute('href');
    assert.match(resume, /^\/resume\.(webp|pdf)$/);
    const file = await page.request.get(url + resume);
    assert.ok(file.ok());
    assert.match(file.headers()['content-type'], /webp|pdf/);
    for (const path of paths) {
      const response = await page.request.get(url + path);
      assert.ok(response.ok(), path);
      assert.match(await response.text(), /aria-current="page">\s*Work/);
    }
    const notebook = await (await page.request.get(url + '/notebook.json')).json();
    assert.deepEqual(notebook.projects.map(p => new URL(p.url).pathname), paths);
    await page.locator('.hero-actions a').first().click();
    await page.waitForSelector('.primary-nav [href="/#work"][aria-current]', { state: 'attached' });
    assert.ok(await page.locator('#work').evaluate(e => e.getBoundingClientRect().top >= document.querySelector('header').offsetHeight));
    await follow('/#contact');
    await page.waitForSelector('.primary-nav [href="/#contact"][aria-current]', { state: 'attached' });
    assert.equal(await page.locator('.email-link').getAttribute('href'), 'mailto:mushtaqahmedsaqi1234@gmail.com');
    const form = page.locator('[data-contact-form]');
    if (!await form.getAttribute('data-endpoint')) {
      assert.equal(await form.getAttribute('action'), 'mailto:mushtaqahmedsaqi1234@gmail.com');
      assert.match(await form.locator('button').innerText(), /Open email draft/);
    }
    // Exercise the JS submission and recovery paths against an intercepted local URL only.
    const mock = url + '/mock-contact';
    let status = 503;
    await page.route(mock, route => route.fulfill({ status, json: {} }));
    await form.evaluate((el, endpoint) => { el.dataset.endpoint = endpoint; el.action = endpoint; }, mock);
    await form.locator('[name="name"]').fill('QA');
    await form.locator('[name="email"]').fill('test@example.com');
    await form.locator('textarea').fill('Local test only');
    await form.locator('button').click();
    const draft = form.locator('[data-form-status] a');
    await draft.waitFor();
    assert.match(await draft.getAttribute('href'), /^mailto:.*Local%20test%20only/);
    status = 200;
    await form.locator('button').click();
    await page.waitForSelector('form[data-state="success"]');
    assert.equal(await form.locator('textarea').inputValue(), '');
    await page.locator('.lab-entry summary').first().press('Enter');
    assert.ok(await page.locator('.lab-entry[open]').count());
    assert.equal(transfers, 0, 'Video requested before intent');
    await page.locator('.play-reel').press('Enter');
    await page.waitForSelector('#showreel-dialog[open]');
    await page.waitForFunction(() => document.querySelector('#showreel-dialog video').currentTime > 0);
    assert.ok(transfers > 0);
    const dimensions = await page.locator('#showreel-dialog video').evaluate(v => {
      v.pause();
      return [v.videoWidth, v.videoHeight, Math.round(v.duration)];
    });
    assert.deepEqual(dimensions, [1440, 810, 16]);
    await page.keyboard.press('Escape');
    await page.waitForSelector('#showreel-dialog:not([open])');
    assert.ok(await page.locator('.play-reel:focus').count());
    await follow('/about');
    await page.waitForSelector('.primary-nav [href="/about"][aria-current]', { state: 'attached' });
    await page.locator('.site-header .wordmark').click();
    await page.waitForURL(url + '/');
    await page.locator('.showcase-links .button').first().press('Enter');
    await page.waitForURL('**/projects/promptdiet');
    await page.locator('.next-case').click();
    await page.waitForURL('**/projects/openprep');
    console.log(colorScheme, {paths, resume, dimensions});
    await page.context().close();
  }
  assert.deepEqual(failures, []);
} finally {
  await browser.close();
}
