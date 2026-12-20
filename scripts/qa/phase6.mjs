import { strict as assert } from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { launch, url } from './browser.mjs';

const require = createRequire(process.env.QA_MODULES
  ? resolve(process.env.QA_MODULES, 'package.json')
  : import.meta.url);
const playwright = require('playwright-core');

const out = process.env.QA_OUTPUT;
const vercelConfig = JSON.parse(readFileSync('vercel.json', 'utf8'));
const cspPolicy = vercelConfig.headers
  .find(rule => rule.source === '/(.*)')
  ?.headers.find(h => h.key === 'Content-Security-Policy')?.value;
assert.ok(cspPolicy, 'Missing Content-Security-Policy in vercel.json');

// Strip upgrade-insecure-requests when enforcing CSP over local HTTP 127.0.0.1 preview.
const localCsp = cspPolicy
  .split(';')
  .map(d => d.trim())
  .filter(d => d && !d.startsWith('upgrade-insecure-requests'))
  .join('; ');

const browser = await launch();
const results = {
  csp: { routesChecked: 0, violations: [] },
  responsive: { checks: 0, overflows: [], headingSkips: [] },
  structuredData: {},
  externalLinks: [],
  browsers: {},
};

try {
  // 1. Strict CSP verification against local production preview
  {
    const ctx = await browser.newContext({ colorScheme: 'dark', viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.setDefaultTimeout(9000);
    page.on('pageerror', err => errors.push(err.message));

    await page.addInitScript(() => {
      window.__cspViolations = [];
      document.addEventListener('securitypolicyviolation', e => {
        window.__cspViolations.push({
          directive: e.violatedDirective,
          blockedURI: e.blockedURI,
          disposition: e.disposition,
        });
      });
    });

    await page.route('**/*', async route => {
      const req = route.request();
      if (req.resourceType() === 'document' && req.url().startsWith(url)) {
        const res = await route.fetch();
        const headers = { ...res.headers(), 'content-security-policy': localCsp };
        await route.fulfill({ response: res, headers });
        return;
      }
      await route.continue();
    });

    for (const path of ['/', '/work', '/projects/promptdiet', '/projects/openprep', '/about', '/colophon']) {
      await page.goto(url + path, { waitUntil: 'networkidle' });
      results.csp.routesChecked++;
    }

    // Exercise interactive scripts under enforced CSP
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.locator('.site-header [data-theme-toggle]').click();
    await page.waitForTimeout(200);
    await page.keyboard.press('Control+k');
    await page.waitForSelector('#command-palette[open]');
    await page.keyboard.press('Escape');
    await page.locator('[data-att-view="matrix"]').click();
    await page.locator('[data-reel-launch]').scrollIntoViewIfNeeded();
    await page.locator('[data-reel-launch]').click();
    await page.waitForSelector('#showreel-dialog[open]');
    await page.waitForFunction(() => {
      const v = document.querySelector('#showreel-dialog video');
      return v && v.readyState >= 1;
    });
    await page.keyboard.press('Escape');

    const violations = await page.evaluate(() => window.__cspViolations);
    results.csp.violations = violations;
    assert.deepEqual(violations, [], `CSP violations detected: ${JSON.stringify(violations)}`);
    assert.deepEqual(errors, [], `Runtime errors under CSP: ${JSON.stringify(errors)}`);
    await ctx.close();
  }

  // 2. Structured data verification + Full responsive matrix + Final screenshots
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(9000);

    const notebook = await (await page.request.get(url + '/notebook.json')).json();
    const projectPaths = notebook.projects.map(p => new URL(p.url).pathname);
    const allRoutes = ['/', '/work', '/about', '/colophon', '/404', ...projectPaths];

    for (const path of ['/', '/about', '/work', '/projects/promptdiet', '/projects/openprep']) {
      await page.goto(url + path);
      const types = await page.evaluate(() => {
        const raw = document.querySelector('script[type="application/ld+json"]')?.textContent ?? '{}';
        const data = JSON.parse(raw);
        return (data['@graph'] ?? []).map(node => ({
          type: node['@type'],
          hasKeywords: Array.isArray(node.keywords) && node.keywords.length > 0,
          hasSameAs: Array.isArray(node.sameAs) && node.sameAs.length > 0,
        }));
      });
      results.structuredData[path] = types;
    }
    assert.ok(results.structuredData['/'].some(n => n.type === 'WebSite'));
    assert.ok(results.structuredData['/about'].some(n => n.type === 'ProfilePage'));
    assert.ok(results.structuredData['/work'].some(n => n.type === 'CollectionPage'));
    const pdWork = results.structuredData['/projects/promptdiet'].find(n => n.type === 'CreativeWork');
    assert.ok(pdWork && pdWork.hasKeywords && pdWork.hasSameAs, 'Missing CreativeWork metadata on PromptDiet');

    // Captures for Phase 6 visual inspection
    if (out) {
      const shotTargets = [
        ['dark', 1440, 900, '/', 'dark-1440-home.jpg', false],
        ['light', 1440, 900, '/', 'light-1440-home.jpg', false],
        ['dark', 360, 800, '/', 'dark-360-home.jpg', false],
        ['light', 360, 800, '/', 'light-360-home.jpg', false],
        ['dark', 1440, 900, '/projects/promptdiet', 'dark-1440-promptdiet.jpg', false],
        ['light', 1440, 900, '/projects/openprep', 'light-1440-openprep.jpg', false],
        ['dark', 1440, 900, '/work', 'dark-1440-work.jpg', false],
        ['light', 1440, 900, '/about', 'light-1440-about.jpg', false],
        ['dark', 1440, 900, '/colophon', 'dark-1440-colophon.jpg', false],
        ['dark', 360, 800, '/404', 'dark-360-404.jpg', false],
      ];
      for (const [scheme, w, h, route, file, full] of shotTargets) {
        await page.emulateMedia({ colorScheme: scheme });
        await page.setViewportSize({ width: w, height: h });
        await page.goto(url + route, { waitUntil: 'networkidle' });
        await page.evaluate(async () => {
          await document.fonts.ready;
          for (const img of document.images) img.loading = 'eager';
          await Promise.all([...document.images].map(img => img.complete ? img.decode().catch(() => {}) : Promise.resolve()));
        });
        await page.waitForTimeout(180);
        await page.screenshot({ path: join(out, file), quality: 88, fullPage: full });
      }
    }

    // Responsive sweep: 320..1920 + landscape 800x360 + 400% zoom (320x256)
    const viewports = [
      [320, 800], [360, 800], [390, 800], [430, 800],
      [768, 900], [1024, 900], [1280, 900], [1440, 900], [1920, 1080],
      [800, 360],
    ];
    for (const scheme of ['dark', 'light']) {
      await page.emulateMedia({ colorScheme: scheme });
      for (const route of allRoutes) {
        await page.goto(url + route);
        await page.evaluate(() => document.fonts.ready);
        for (const [width, height] of viewports) {
          await page.setViewportSize({ width, height });
          const check = await page.evaluate(() => {
            const overflow = document.documentElement.scrollWidth - window.innerWidth;
            const hs = [...document.querySelectorAll('main h1, main h2, main h3, main h4')]
              .map(h => Number(h.tagName[1]));
            let skip = null;
            for (let i = 1; i < hs.length; i++) {
              if (hs[i] - hs[i - 1] > 1) { skip = [hs[i - 1], hs[i]]; break; }
            }
            return { overflow, skip };
          });
          results.responsive.checks++;
          if (check.overflow > 1) results.responsive.overflows.push({ scheme, route, width, height, overflow: check.overflow });
          if (check.skip) results.responsive.headingSkips.push({ scheme, route, width, skip: check.skip });
        }
      }
    }

    // 400% zoom reflow check (1280px / 4 = 320x256 CSS px)
    for (const route of ['/', '/work', '/projects/promptdiet', '/about', '/colophon']) {
      await page.setViewportSize({ width: 320, height: 256 });
      await page.goto(url + route);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      results.responsive.checks++;
      if (overflow > 1) results.responsive.overflows.push({ scheme: 'zoom400', route, width: 320, height: 256, overflow });
    }

    assert.deepEqual(results.responsive.overflows, [], `Overflows found: ${JSON.stringify(results.responsive.overflows)}`);
    assert.deepEqual(results.responsive.headingSkips, [], `Heading skips found: ${JSON.stringify(results.responsive.headingSkips)}`);
    await ctx.close();
  }

  // 3. External URL check
  {
    // Read the published links directly, including each case study’s source links.
    const page = await browser.newPage();
    const urls = new Set();
    const { projects } = await (await fetch(url + '/notebook.json')).json();
    const cases = projects.map(project => new URL(project.url).pathname);
    for (const route of ['/', '/work', '/about', '/colophon', ...cases]) {
      await page.goto(url + route);
      for (const href of await page.locator('a[href^="https://"]').evaluateAll(links => links.map(a => a.href))) urls.add(href);
    }
    await page.close();
    for (const target of [...urls].filter(Boolean)) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 9000);
      try {
        let res = await fetch(target, { method: 'HEAD', redirect: 'follow', signal: ctrl.signal });
        if (res.status === 405 || res.status === 403) {
          res = await fetch(target, { method: 'GET', redirect: 'follow', signal: ctrl.signal });
        }
        results.externalLinks.push({ url: target, status: res.status, ok: res.ok });
      } catch (err) {
        results.externalLinks.push({ url: target, status: null, error: String(err.message || err) });
      } finally {
        clearTimeout(timer);
      }
    }
  }

  // 4. Cross-browser verification (Chrome, Edge, plus Playwright Firefox/WebKit if installed)
  const candidates = [
    { name: 'chrome', launcher: () => Promise.resolve(browser), keepOpen: true },
  ];
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  if (existsSync(edgePath)) {
    candidates.push({
      name: 'msedge',
      launcher: () => playwright.chromium.launch({ executablePath: edgePath, headless: true, args: ['--disable-gpu'] }),
    });
  }
  for (const engineName of ['firefox', 'webkit']) {
    try {
      const exe = playwright[engineName].executablePath();
      if (existsSync(exe)) {
        candidates.push({ name: engineName, launcher: () => playwright[engineName].launch({ headless: true }) });
      } else {
        results.browsers[engineName] = { tested: false, reason: 'Executable not installed in environment' };
      }
    } catch {
      results.browsers[engineName] = { tested: false, reason: 'Engine unavailable' };
    }
  }

  for (const cand of candidates) {
    let b;
    try {
      b = await cand.launcher();
      const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });
      const page = await ctx.newPage();
      const errors = [];
      page.setDefaultTimeout(10000);
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);

      const support = await page.evaluate(() => ({
        backdropFilter: CSS.supports('backdrop-filter', 'blur(8px)'),
        scrollTimeline: CSS.supports('animation-timeline', 'scroll()'),
        startViewTransition: typeof document.startViewTransition === 'function',
        pageswap: 'onpageswap' in window,
        ridgeCanvas: document.querySelector('.ridge-canvas') instanceof HTMLCanvasElement,
      }));

      // Theme persistence
      await page.locator('.site-header [data-theme-toggle]').click();
      await page.waitForFunction(() => document.documentElement.dataset.theme === 'paper');
      await page.reload();
      assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'paper');

      // Command palette + escape focus return
      await page.locator('[data-command-open]').click();
      await page.waitForSelector('#command-palette[open]');
      await page.locator('#command-query').fill('promptdiet');
      await page.waitForFunction(() => {
        const visible = [...document.querySelectorAll('[data-command-option]')].filter(el => !el.hidden);
        return visible.length === 1 && visible[0].dataset.href === '/projects/promptdiet';
      });
      await page.keyboard.press('Escape');
      await page.waitForSelector('#command-palette:not([open])');

      // Showreel dialog open + media or fallback check + close
      await page.locator('[data-reel-launch]').scrollIntoViewIfNeeded();
      await page.locator('[data-reel-launch]').click();
      await page.waitForSelector('#showreel-dialog[open]');
      const videoState = await page.waitForFunction(() => {
        const v = document.querySelector('#showreel-dialog video');
        const fb = document.querySelector('[data-reel-fallback]');
        if (!v) return false;
        if (v.readyState >= 1) return { readyState: v.readyState, fallback: false };
        if (fb && !fb.hidden) return { readyState: v.readyState, fallback: true };
        return false;
      }).then(h => h.jsonValue());
      await page.keyboard.press('Escape');
      await page.waitForSelector('#showreel-dialog:not([open])');

      results.browsers[cand.name] = { tested: true, version: b.version(), support, videoState, errors };
      await ctx.close();
    } catch (err) {
      results.browsers[cand.name] = { tested: false, version: b?.version?.() ?? null, error: String(err.message || err).split('\n')[0] };
    } finally {
      if (b && !cand.keepOpen) await b.close().catch(() => {});
    }
  }

  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
