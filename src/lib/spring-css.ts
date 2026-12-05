import { spring } from 'motion-dom';
import { durations, springs } from '../scripts/motion-tokens';

export const springStyles = Object.entries(springs).map(([name, physics]) => {
  const duration = name === 'snappy' ? durations.base : name === 'bouncy' ? durations.scene : durations.slow;
  const curve = spring({ ...physics, keyframes: [0, 1] });
  const samples = Array.from({ length: 25 }, (_, index) =>
    index === 24 ? 1 : Number(curve.next(duration * index / 24).value.toFixed(4)));
  return `--ease-${name}: linear(${samples.join(',')})`;
}).join(';');
