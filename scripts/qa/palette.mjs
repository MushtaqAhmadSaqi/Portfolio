import { launch, url } from './browser.mjs';

const samples = Number(process.env.QA_SAMPLES || 10);
const cpuRate = Number(process.env.QA_CPU || 4);
const percentile = (arr, p) => [...arr].sort((a,b) => a-b)[Math.ceil(arr.length * p) - 1];
const browser = await launch();

async function measure(page, action) {
  await page.evaluate(() => {
    window.events = [];
    window.frames = [];
    const tick = t => {
      window.frames.push(t);
      window.frame = requestAnimationFrame(tick);
    };
    window.frame = requestAnimationFrame(tick);
  });
  await action();
  await page.waitForTimeout(520);
  const { frames, events } = await page.evaluate(() => {
    cancelAnimationFrame(window.frame);
    return { frames: window.frames, events: window.events };
  });
  const intervals = frames.slice(1).map((t, i) => t - frames[i]);
  const worst = events.sort((a, b) => b.duration - a.duration || b.processing - a.processing)[0];
  return {
    ...worst, duration: worst?.duration ?? null,
    fps: Math.round(10000 * intervals.length / (frames.at(-1) - frames[0])) / 10,
    gap: Math.round(Math.max(...intervals)), frame95: +percentile(intervals, .95)?.toFixed(1),
  };
}

try {
  for (const mode of ['tap', 'click', 'keyboard']) {
    const touch = mode === 'tap';
    const page = await browser.newPage({
      viewport: touch ? {width: 360, height: 800} : {width: 1440, height: 900},
      colorScheme: 'light', isMobile: touch, hasTouch: touch,
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuRate });
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750, connectionType: 'cellular4g',
    });
    await page.addInitScript(() => {
      window.events = [];
      new PerformanceObserver(list => {
        for (const e of list.getEntries()) {
          if (!e.interactionId) continue;
          const delay = e.processingStart - e.startTime;
          const processing = e.processingEnd - e.processingStart;
          window.events.push({ id: e.interactionId, name: e.name, duration: e.duration,
            delay: Math.round(delay), processing: Math.round(processing),
            presentation: Math.round(e.duration - delay - processing) });
        }
      }).observe({ type: 'event', durationThreshold: 16 });
    });
    const trigger = page.locator('[data-command-open]');
    const run = [];
    for (let i = 0; i < samples; i++) {
      const first = i % 2 === 0;
      if (first) {
        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(550);
        if (process.env.QA_SCROLL) await page.locator('#work').evaluate(el => el.scrollIntoView());
      }
      const open = await measure(page, () => mode === 'keyboard' ? page.keyboard.press('Control+k') : trigger[mode]());
      if (!await page.locator('#command-query:focus').count()) throw Error('Missing query focus');
      const type = await measure(page, () => page.keyboard.press('p'));
      const close = await measure(page, () => page.keyboard.press('Escape'));
      if (await page.locator('dialog[open]').count()) throw Error('Dialog still open');
      run.push({first, open, type, close});
    }
    const summary = {};
    for (const key of ['open', 'type', 'close']) {
      const list = run.map(row => row[key]);
      const durations = list.map(row => row.duration).filter(v => v !== null);
      summary[key] = { measured: durations.length, p75: percentile(durations, .75), max: Math.max(...durations),
        medianFPS: percentile(list.map(r => r.fps), .5), worstGap: Math.max(...list.map(r => r.gap)) };
    }
    console.log(JSON.stringify({ chrome: browser.version(), cpuRate, mode, summary, run }));
    await page.context().close();
  }
} finally {
  await browser.close();
}
