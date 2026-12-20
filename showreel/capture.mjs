// Refresh the stills against a production preview with the same QA setup as scripts/qa.
import { launch, url } from '../scripts/qa/browser.mjs';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const browser = await launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 810 },
    deviceScaleFactor: 1.5,
    colorScheme: 'dark',
  });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: '.site-header { position:relative }' });
  await page.locator('[data-local-time]').evaluate((el) => el.replaceWith('UTC+5'));
  const save = async (name, selector) => {
    await page.mouse.move(0, 0);
    await page.waitForTimeout(800);
    const shot = selector ? await page.locator(selector).screenshot() : await page.screenshot();
    const dest = fileURLToPath(new URL('./src/captures/' + name + '.webp', import.meta.url));
    const { width, height } = await sharp(shot).webp({ quality: 96 }).toFile(dest);
    console.log(name, width, height);
  };
  await page.waitForSelector('[data-ridge-control]');
  await save('terrain');
  for (const mode of ['wireframe', 'intelligence']) {
    await page.locator('.mode-btn[data-mode="' + mode + '"]').click();
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await save(mode);
  }
  await save('python', '.pd-demo');
  await page.locator('[data-pd-engine="browser"]').click();
  await page.locator('[data-pd-run]').click();
  await page.waitForFunction(() => document.querySelector('[data-pd-code-browser]').scrollTop > 0);
  await save('browser', '.pd-demo');
  await page.locator('.site-header [data-theme-toggle]').evaluate((el) => el.click());
  await page.waitForSelector('html[data-theme="paper"]');
  await page.locator('.op-opt:nth-child(2)').click();
  await page.locator('[data-op-rec-btn]').click();
  await page.waitForSelector('[data-op-recovery][data-state="recovered"]');
  await save('recovery', '.op-interactive-grid');
  await page.locator('.site-header [data-theme-toggle]').evaluate((el) => el.click());
  await page.waitForSelector('html[data-theme="ink"]');
  await save('pipeline', '.cp-pipeline');
} finally {
  await browser.close();
}
