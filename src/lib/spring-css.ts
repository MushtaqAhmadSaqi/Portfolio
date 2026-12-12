import { spring } from 'motion-dom';
import { durations, springs } from '../scripts/motion-tokens';

type SpringName = 'snappy' | 'smooth' | 'press';

const springDurations: Record<SpringName, number> = {
  snappy: durations.base,
  smooth: durations.slow,
  press: durations.fast,
};

const timings = Object.entries(durations).map(([name, ms]) => `--dur-${name}:${ms}ms`).join(';');
const curves = (Object.keys(springDurations) as SpringName[])
  .map(name => {
    const physics = springs[name];
    const duration = springDurations[name];
    const curve = spring({ ...physics, keyframes: [0, 1] });
    const samples = Array.from({ length: 21 }, (_, index) =>
      index === 20 ? 1 : Number(curve.next((duration * index) / 20).value.toFixed(3)),
    );
    return `--spring-${name}: linear(${samples.join(', ')})`;
  })
  .join(';');

export const springStyles = `:root{${timings}}@supports(transition-timing-function:linear(0,1)){:root{${curves}}}`;
