import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ink, paper } from '../../src/lib/themes';
import { section } from '../../src/lib/ridge-math';
import { SHOWREEL_THEME as T } from './theme';
import { ShowreelFonts } from './fonts';
import terrain from './captures/terrain.webp';
import wireframe from './captures/wireframe.webp';
import intelligence from './captures/intelligence.webp';
import python from './captures/python.webp';
import browser from './captures/browser.webp';
import recovery from './captures/recovery.webp';
import pipeline from './captures/pipeline.webp';

const ease = (frame: number, start: number, end: number) =>
  interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.65, 0, 0.25, 1),
  });

const projects = [
  {
    title: 'PromptDiet',
    domain: 'Developer tools',
    theme: ink,
    line: '401 lines of logs.',
    emphasis: 'Traceback intact.',
    first: python,
    second: browser,
    labels: ['Python · 13 lines', 'Browser · 16 lines'],
  },
  {
    title: 'OpenPrep',
    domain: 'Exam practice',
    theme: paper,
    line: 'A lost connection.',
    emphasis: 'A saved attempt.',
    first: staticFile('media/openprep.webp'),
    second: recovery,
    labels: ['Exam tracks', 'Session recovery'],
  },
  {
    title: 'COMSATSPrepHub',
    domain: 'Applied AI',
    theme: ink,
    line: 'Generate a quiz.',
    emphasis: 'Validate the choices.',
    first: staticFile('media/comsatsprephub.webp'),
    second: pipeline,
    labels: ['Quiz setup', 'Question validation'],
  },
  {
    title: 'ReGongches',
    domain: 'Commerce',
    theme: paper,
    line: 'Mountain textiles.',
    emphasis: 'From Gilgit-Baltistan.',
    first: staticFile('media/regongches.webp'),
    second: staticFile('media/regongches-shop.webp'),
    labels: ['Brand story', 'Shop by material'],
  },
];

const Hero = ({ frame }: { frame: number }) => (
  <AbsoluteFill>
    {[terrain, wireframe, intelligence].map((src, i) => {
      const progress = i === 0 ? 1 : ease(frame, i === 1 ? 19 : 45, i === 1 ? 38 : 64);
      return (
        <Img
          key={src}
          src={src}
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            clipPath: i ? 'inset(0 ' + 53 * (1 - progress) + '% 0 0)' : undefined,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

const Project = ({ index, frame }: { index: number; frame: number }) => {
  const item = projects[index]!;
  const { theme, title } = item;
  const enter = ease(frame, 0, 16);
  const change = ease(frame, 36, 49);
  const mono = { fontFamily: T.fonts.mono, fontSize: 18, letterSpacing: '.035em' };
  const accent = theme.accent;
  return (
    <AbsoluteFill style={{ background: theme['bg-canvas'], color: theme['text-primary'] }}>
      <div style={{ position: 'absolute', inset: '0 55px', display: 'flex', alignItems: 'center', gap: 28 }}>
        <div style={{ width: 435, transform: 'translateY(' + 34 * (1 - enter) + 'px)' }}>
          <div style={{ ...mono, textTransform: 'uppercase', color: theme['text-muted'] }}>
            <span style={{ color: accent }}>0{index + 1} / </span>
            {item.domain}
          </div>
          <div
            style={{
              fontWeight: 680,
              fontSize: index === 2 ? 48 : 70,
              letterSpacing: '-.066em',
              margin: '16px 0 35px',
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: 36, letterSpacing: '-.04em' }}>{item.line}</div>
          <div
            style={{
              fontFamily: T.fonts.display,
              fontStyle: 'italic',
              fontSize: 51,
              letterSpacing: '-.025em',
            }}
          >
            {item.emphasis}
          </div>
          <div style={{ marginTop: 64, display: 'flex', gap: 18, alignItems: 'center', ...mono }}>
            <div style={{ background: theme.rule, width: 85, height: 3 }}>
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: accent,
                  transformOrigin: 'left',
                  transform: 'scaleX(' + Math.min(frame / 80, 1) + ')',
                }}
              />
            </div>
            {item.labels[change < 0.5 ? 0 : 1]}
          </div>
        </div>
        <div
          style={{
            flex: 1,
            position: 'relative',
            height: 620,
            transform: 'translateY(' + 58 * (1 - enter) + 'px)',
          }}
        >
          {[item.first, item.second].map((src, i) => (
            <div
              key={src}
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                background: theme['bg-canvas'],
                clipPath: i ? 'inset(0 0 ' + 100 * (1 - change) + '% 0)' : undefined,
              }}
            >
              <Img
                src={src}
                style={{ width: '100%', borderRadius: 12, outline: '1px solid ' + theme.rule }}
              />
            </div>
          ))}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 55,
          right: 55,
          bottom: 27,
          display: 'flex',
          justifyContent: 'space-between',
          borderTop: '1px solid ' + theme.rule,
          paddingTop: 17,
          ...mono,
          color: theme['text-muted'],
        }}
      >
        <span>Mushtaq Ahmad</span>
        <span>Selected work &nbsp; / &nbsp; 0{index + 1} of 04</span>
      </div>
    </AbsoluteFill>
  );
};

// Draw the site's own elevation slices across the closing frame.
const rows = Array.from({ length: 48 }, (_, row) =>
  Array.from(
    { length: 181 },
    (_, i) => (i ? 'L' : 'M') + i * 4 + ' ' + section(i * 4, row / 48).toFixed(1),
  ).join(''),
);
const Outro = ({ frame }: { frame: number }) => (
  <AbsoluteFill
    style={{
      background: ink['bg-canvas'],
      color: ink['text-primary'],
      justifyContent: 'center',
      paddingLeft: 78,
    }}
  >
    <svg viewBox="0 0 720 440" style={{ position: 'absolute', right: 32, width: 770, top: 145 }}>
      <defs>
        <linearGradient id="slope">
          <stop stopColor={ink.focus} />
          <stop offset=".55" stopColor={ink['text-primary']} />
          <stop offset="1" stopColor={ink.accent} />
        </linearGradient>
      </defs>
      {rows.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="url(#slope)"
          strokeWidth={i ? 1 : 2}
          opacity={i ? 0.65 - i * 0.009 : 1}
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={1 - ease(frame, i * 0.26, 32 + i * 0.26)}
        />
      ))}
    </svg>
    <div style={{ fontFamily: T.fonts.mono, fontSize: 19, color: ink.accent, letterSpacing: 2 }}>
      ISLAMABAD, PK
    </div>
    <div
      style={{
        fontSize: 142,
        lineHeight: 0.92,
        fontWeight: 680,
        letterSpacing: '-.075em',
        margin: '26px 0 44px',
      }}
    >
      Mushtaq
      <br />
      <span
        style={{
          fontFamily: T.fonts.display,
          fontStyle: 'italic',
          fontWeight: 400,
          fontSize: 162,
          letterSpacing: '-.035em',
        }}
      >
        Ahmad<span style={{ color: ink.accent }}>.</span>
      </span>
    </div>
    <div style={{ fontSize: 36, letterSpacing: '-.04em' }}>mushtaqahmad.vercel.app</div>
    <div style={{ fontFamily: T.fonts.mono, fontSize: 21, marginTop: 14, color: ink['text-secondary'] }}>
      github.com/MushtaqAhmadSaqi
    </div>
  </AbsoluteFill>
);

export const ShowreelComposition: React.FC = () => {
  const frame = useCurrentFrame();
  // Adjacent pages share one rounded edge so type never overlaps during the push.
  const starts = [0, 78, 158, 238, 318, 398];
  return (
    <AbsoluteFill style={{ background: ink['bg-canvas'], fontFamily: T.fonts.body }}>
      <ShowreelFonts />
      {starts.map((start, i) => {
        const next = starts[i + 1] ?? T.durationInFrames;
        if (frame < start || frame >= next + 14) return null;
        const local = frame - start;
        const enter = i ? ease(local, 0, 14) : 1;
        const y = Math.round(T.height * (1 - enter)) - Math.round(T.height * ease(frame, next, next + 14));
        return (
          <AbsoluteFill key={start} style={{ transform: 'translateY(' + y + 'px)', overflow: 'hidden' }}>
            {i === 0 ? (
              <Hero frame={local} />
            ) : i === 5 ? (
              <Outro frame={local} />
            ) : (
              <Project index={i - 1} frame={local} />
            )}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
