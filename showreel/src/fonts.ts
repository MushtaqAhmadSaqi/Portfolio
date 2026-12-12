import React from 'react';
import serifNormal from '../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2';
import serifItalic from '../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2';
import interVariable from '../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2';
import jetbrainsMono from '../../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2';

const fontCss = `
@font-face {
  font-family: 'Instrument Serif';
  src: url('${serifNormal}') format('woff2');
  font-weight: 400;
  font-style: normal;
}
@font-face {
  font-family: 'Instrument Serif';
  src: url('${serifItalic}') format('woff2');
  font-weight: 400;
  font-style: italic;
}
@font-face {
  font-family: 'Inter';
  src: url('${interVariable}') format('woff2');
  font-weight: 100 900;
  font-style: normal;
}
@font-face {
  font-family: 'JetBrains Mono';
  src: url('${jetbrainsMono}') format('woff2');
  font-weight: 400;
  font-style: normal;
}
`;

export const ShowreelFonts: React.FC = () =>
  React.createElement('style', { dangerouslySetInnerHTML: { __html: fontCss } });
