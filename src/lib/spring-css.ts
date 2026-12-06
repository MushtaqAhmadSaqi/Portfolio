import { spring } from 'motion-dom';
import { durations, springs } from '../scripts/motion-tokens';

type SpringName = keyof typeof springs;

const springDurations: Record<SpringName, number> = {
  snappy: durations.base,
  smooth: durations.slow,
  soft: durations.scene,
  bouncy: durations.scene,
  press: durations.fast,
  clay: durations.clay,
  lens: durations.slow,
};

export const springStyles = (Object.entries(springs) as [SpringName, (typeof springs)[SpringName]][])
  .map(([name, physics]) => {
    const duration = springDurations[name];
    const curve = spring({ ...physics, keyframes: [0, 1] });
    const samples = Array.from({ length: 21 }, (_, index) =>
      index === 20 ? 1 : Number(curve.next((duration * index) / 20).value.toFixed(3)),
    );
    return `--spring-${name}: linear(${samples.join(', ')})`;
  })
  .join(';');
