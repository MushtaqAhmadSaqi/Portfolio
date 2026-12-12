import { launch, url } from './browser.mjs';

// Keep tracing separate from Event Timing samples. Trace overhead affects latency.
const browser = await launch();
try {
  const page = await browser.newPage({ colorScheme: 'light', viewport: { width: 1440, height: 900 } });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);
  for (const step of ['first', 'filter', 'close', 'warm']) {
    const events = [];
    const collect = ({ value }) => events.push(...value);
    cdp.on('Tracing.dataCollected', collect);
    await cdp.send('Tracing.start', {
      categories: 'devtools.timeline,blink.user_timing,disabled-by-default-devtools.timeline',
      transferMode: 'ReportEvents',
    });
    if (step === 'filter') await page.keyboard.press('p');
    else if (step === 'close') await page.keyboard.press('Escape');
    else await page.locator('[data-command-open]').click();
    await page.waitForTimeout(520);
    const complete = new Promise(resolve => cdp.once('Tracing.tracingComplete', resolve));
    await cdp.send('Tracing.end');
    await complete;
    cdp.off('Tracing.dataCollected', collect);
    const dispatch = events.find(e => e.name === 'EventDispatch' && e.dur &&
      e.args.data?.type === (step === 'filter' || step === 'close' ? 'keydown' : 'click'));
    if (!dispatch) throw Error('Missing input dispatch for ' + step);
    const thread = events.filter(e => e.pid === dispatch.pid && e.tid === dispatch.tid &&
      e.dur && e.ts + e.dur >= dispatch.ts);
    const totals = {};
    for (const name of ['UpdateLayoutTree', 'Layout', 'PrePaint', 'Paint', 'Layerize', 'Commit']) {
      const entries = thread.filter(e => e.name === name);
      totals[name] = +(entries.reduce((sum, e) => sum + e.dur, 0) / 1000).toFixed(1);
    }
    const longTasks = thread.filter(e => e.name === 'RunTask' && e.dur > 50000)
      .map(e => Math.round(e.dur / 1000));
    console.log(JSON.stringify({ step, dispatchMs: +(dispatch.dur / 1000).toFixed(1), totals, longTasks }));
  }
} finally {
  await browser.close();
}
