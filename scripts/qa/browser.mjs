import { createRequire } from 'node:module';
import { resolve } from 'node:path';

// QA dependencies may live outside the production checkout.
const require = createRequire(process.env.QA_MODULES
  ? resolve(process.env.QA_MODULES, 'package.json')
  : import.meta.url);
export const url = process.env.QA_URL || 'http://127.0.0.1:4330';
export const axePath = () => require.resolve('axe-core/axe.min.js');
export const launch = () => require('playwright-core').chromium.launch({
  executablePath: process.env.CHROME_PATH,
  headless: true,
  args: ['--disable-gpu'],
});
