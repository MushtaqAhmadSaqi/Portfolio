function channels(hex: string) {
  if (!/^#[\da-f]{6}$/i.test(hex)) throw Error(`Invalid color token: ${hex}`);
  return [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16));
}

function luminance(hex: string) {
  const [r = 0, g = 0, b = 0] = channels(hex).map(value => {
    const c = value / 255;
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b;
}

export function contrast(foreground: string, background: string) {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
}

export function composite(tint: string, alpha: number, backdrop: string) {
  const bg = channels(backdrop);
  return '#' + channels(tint).map((value, i) =>
    Math.round(value * alpha + (bg[i] ?? 0) * (1 - alpha)).toString(16).padStart(2, '0')
  ).join('');
}
