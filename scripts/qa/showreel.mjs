import { strict as assert } from 'node:assert';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { launch, url } from './browser.mjs';

const output = process.env.QA_OUTPUT;
if (output) await mkdir(output, { recursive: true });
const browser = await launch();
try {
  for (const [width, height, colorScheme] of [
    [1440, 900, 'dark'],
    [390, 844, 'light'],
    [320, 568, 'dark'],
  ]) {
    const mobile = width < 768;
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: mobile,
      isMobile: mobile,
      colorScheme,
    });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const activate = (selector) => (mobile ? page.tap(selector) : page.click(selector));
    const video = page.locator('#showreel-dialog video');
    const waitVideo = (predicate) => video.evaluate(predicate);
    await page.goto(url);
    assert.equal(
      await page.evaluate(() =>
        performance.getEntriesByType('resource').some((r) => r.name.endsWith('/showreel.mp4')),
      ),
      false,
    );
    const trigger = width === 390 ? '.play-reel' : '[data-reel-launch]';
    await activate(trigger);
    await page.waitForFunction(() => document.querySelector('#showreel-dialog video').currentTime > 0.2);
    assert.deepEqual(await waitVideo((v) => [v.videoWidth, v.videoHeight, v.duration, v.playsInline]), [
      1440,
      810,
      16,
      true,
    ]);
    assert.equal(await page.locator('[data-reel-fallback]').isVisible(), false);
    const checkPlayer = async () => {
      const viewport = page.viewportSize();
      for (const selector of [
        '.reel-player',
        '[data-reel-close]',
        '[data-reel-toggle]',
        '[data-reel-seek]',
      ]) {
        const box = await page.locator(selector).boundingBox();
        assert.ok(
          box &&
            box.x >= -1 &&
            box.y >= -1 &&
            box.x + box.width <= viewport.width + 1 &&
            box.y + box.height <= viewport.height + 1,
          JSON.stringify({ selector, box, viewport }),
        );
      }
    };
    await checkPlayer();
    await page.waitForFunction(() => document.querySelector('#showreel-dialog video').ended, null, {
      timeout: 30000,
    });
    const stats = await waitVideo((v) => {
      const { totalVideoFrames, droppedVideoFrames } = v.getVideoPlaybackQuality();
      return { totalVideoFrames, droppedVideoFrames, error: v.error?.message };
    });
    assert.ok(stats.totalVideoFrames > 0 && !stats.error);
    if (output) await page.screenshot({ path: join(output, width + '-end.jpg'), quality: 93 });
    await activate('[data-reel-toggle]');
    await page.waitForFunction(() => {
      const v = document.querySelector('#showreel-dialog video');
      return !v.paused && v.currentTime > 0 && v.currentTime < 3;
    });
    await activate('[data-reel-toggle]');
    assert.ok(await waitVideo((v) => v.paused));
    await page.locator('[data-reel-seek]').fill('55');
    await page.waitForFunction(() => {
      const v = document.querySelector('#showreel-dialog video');
      return !v.seeking && Math.abs(v.currentTime - 8.8) < 0.1;
    });
    if (output) await page.screenshot({ path: join(output, width + '-theater.jpg'), quality: 93 });
    if (mobile) {
      await page.setViewportSize({ width: height, height: width });
      await checkPlayer();
      await activate('[data-reel-toggle]');
      await page.waitForFunction(() => document.querySelector('#showreel-dialog video').currentTime > 10);
      if (output) await page.screenshot({ path: join(output, height + '-landscape.jpg'), quality: 93 });
    }
    if (output && !mobile) {
      for (const frame of [12, 41, 67, 85, 103, 137, 185, 218, 263, 299, 343, 381, 454, 479]) {
        await video.evaluate(
          (v, n) =>
            new Promise((resolve) => {
              v.addEventListener('seeked', () => resolve(true), { once: true });
              v.currentTime = (n + 0.25) / 30;
            }),
          frame,
        );
        await video.screenshot({ path: join(output, 'frame-' + frame + '.jpg'), quality: 95 });
      }
    }
    await activate('[data-reel-close]');
    await page.locator('#showreel-dialog[open]').waitFor({ state: 'detached' });
    assert.ok(await waitVideo((v) => v.paused));
    assert.deepEqual(errors, []);
    console.log({ width, height, ...stats });
    await page.context().close();
  }
} finally {
  await browser.close();
}
