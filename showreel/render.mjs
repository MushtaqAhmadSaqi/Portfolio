import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const output = resolve(process.env.REEL_OUT_DIR || '../public');
const staging = resolve('../.astro/render');
mkdirSync(staging, { recursive: true });
const browser = process.env.CHROME_PATH;
const render = (operation, file, ...args) => {
  const target = resolve(staging, file);
  execFileSync(
    process.execPath,
    [
      'node_modules/@remotion/cli/remotion-cli.js',
      operation,
      'src/index.ts',
      'DeveloperShowreel',
      target,
      '--scale=1',
      '--overwrite',
      ...(browser ? ['--browser-executable=' + browser] : []),
      ...args,
    ],
    { stdio: 'inherit' },
  );
  if (!statSync(target).size) throw Error('Empty render ' + file);
  return target;
};

// Leave the current release intact if either Remotion command fails.
// Preserve the near-black Ink background through browser video range conversion.
const video = render(
  'render',
  'showreel.mp4',
  '--codec=h264',
  '--pixel-format=yuv420p',
  '--image-format=png',
  '--color-space=bt709',
  '--crf=19',
  '--concurrency=3',
);
const poster = render(
  'still',
  'showreel-poster.jpg',
  '--frame=12',
  '--image-format=jpeg',
  '--jpeg-quality=92',
);
mkdirSync(output, { recursive: true });
copyFileSync(video, resolve(output, 'showreel.mp4'));
copyFileSync(poster, resolve(output, 'showreel-poster.jpg'));
