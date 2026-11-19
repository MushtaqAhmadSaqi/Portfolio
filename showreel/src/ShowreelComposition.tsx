import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SHOWREEL_THEME as T } from './theme';

const BackgroundMeshLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cx = 50 + Math.sin(t * 0.7) * 18;
  const cy = 44 + Math.cos(t * 0.55) * 14;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: T.colors.bg,
        backgroundImage: `radial-gradient(circle at ${cx}% ${cy}%, rgba(255, 77, 28, 0.16) 0%, rgba(34, 197, 94, 0.05) 38%, rgba(9, 9, 11, 0) 70%), linear-gradient(to right, ${T.colors.grid} 1px, transparent 1px), linear-gradient(to bottom, ${T.colors.grid} 1px, transparent 1px)`,
        backgroundSize: '100% 100%, 80px 80px, 80px 80px',
      }}
    />
  );
};

const SceneKineticIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = ['MUSHTAQ', 'AHMAD'];
  const exitOpacity = interpolate(frame, [74, 84], [1, 0], {
    easing: T.easings.outExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const subSpring = spring({ frame: frame - 10, fps, config: T.springs.editorial });

  return (
    <AbsoluteFill
      style={{
        padding: 110,
        justifyContent: 'center',
        opacity: exitOpacity,
      }}
    >
      <div style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
        <div
          style={{
            width: 26,
            height: 26,
            backgroundColor: T.colors.accent,
            transform: `scale(${spring({ frame, fps, config: T.springs.snappy })})`,
          }}
        />
        {words.map((word, i) => {
          const p = spring({ frame: frame - i * 4, fps, config: T.springs.snappy });
          return (
            <span
              key={word}
              style={{
                fontFamily: T.fonts.display,
                fontSize: 126,
                fontWeight: 700,
                letterSpacing: '-0.04em',
                color: T.colors.ink,
                opacity: p,
                transform: `translateY(${(1 - p) * 36}px) scale(${0.96 + p * 0.04})`,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>

      <p
        style={{
          marginTop: 28,
          fontFamily: T.fonts.mono,
          fontSize: 32,
          color: T.colors.accent,
          opacity: subSpring,
          transform: `translateY(${(1 - subSpring) * 24}px)`,
        }}
      >
        BS ARTIFICIAL INTELLIGENCE @ COMSATS ISLAMABAD · CGPA 3.60 / 4.00
      </p>

      <p
        style={{
          marginTop: 12,
          fontFamily: T.fonts.display,
          fontSize: 44,
          color: T.colors.secondary,
          opacity: subSpring,
          transform: `translateY(${(1 - subSpring) * 28}px)`,
        }}
      >
        Building student tools &amp; machine intelligence under the hood.
      </p>
    </AbsoluteFill>
  );
};

const SceneTerminalReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lines = [
    '$ whoami',
    'Mushtaq Ahmad Saqi — Co-Founder of OpenPrep · Frontend & Applied AI',
    '$ ls ./shipped-production',
    'openprep/          12,100+ MCQs · Supabase Postgres · Vercel',
    'comsatsprephub/    Google Gemini API Quiz Engine · Auth Quotas',
    'edulearn/          Zero-Server YouTube Study Workspace · Vanilla JS',
    'hotel-suite/       1,001 Records · Node/Express/Mongo + Java Swing',
  ];

  const boxIn = spring({ frame, fps, config: T.springs.editorial });
  const exit = interpolate(frame, [74, 84], [1, 0], {
    easing: T.easings.outExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ padding: 110, justifyContent: 'center', opacity: exit }}>
      <div
        style={{
          backgroundColor: T.colors.surface,
          border: `2px solid ${T.colors.border}`,
          padding: 56,
          opacity: boxIn,
          transform: `translateY(${(1 - boxIn) * 28}px) scale(${0.98 + boxIn * 0.02})`,
        }}
      >
        {lines.map((line, i) => {
          const p = spring({ frame: frame - i * 5, fps, config: T.springs.snappy });
          return (
            <div
              key={line}
              style={{
                fontFamily: T.fonts.mono,
                fontSize: 30,
                lineHeight: 1.7,
                color: line.startsWith('$')
                  ? T.colors.accent
                  : i === 1
                    ? T.colors.statusOk
                    : T.colors.ink,
                opacity: p,
                transform: `translateX(${(1 - p) * 20}px)`,
              }}
            >
              {line}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const SceneOpenPrep: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: T.springs.snappy });
  const count = Math.round(
    interpolate(frame, [0, 42], [0, 12100], {
      easing: T.easings.outExpo,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const exit = interpolate(frame, [80, 90], [1, 0], {
    easing: T.easings.outExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ padding: 110, justifyContent: 'center', opacity: exit }}>
      <div
        style={{
          fontFamily: T.fonts.mono,
          fontSize: 28,
          color: T.colors.accent,
          opacity: enter,
        }}
      >
        01 // PRODUCTION PLATFORM · openprep.com.pk
      </div>
      <div
        style={{
          fontFamily: T.fonts.display,
          fontSize: 112,
          fontWeight: 700,
          color: T.colors.ink,
          letterSpacing: '-0.04em',
          marginTop: 12,
          opacity: enter,
          transform: `translateY(${(1 - enter) * 30}px)`,
        }}
      >
        OpenPrep
      </div>
      <div
        style={{
          fontFamily: T.fonts.mono,
          fontSize: 78,
          fontWeight: 700,
          color: T.colors.statusOk,
          marginTop: 22,
        }}
      >
        {count.toLocaleString('en-US')}+ PRACTICE QUESTIONS
      </div>
      <p
        style={{
          fontFamily: T.fonts.display,
          fontSize: 38,
          color: T.colors.secondary,
          marginTop: 20,
        }}
      >
        IBA Karachi &amp; MDCAT tracks · Supabase PostgreSQL · Zero paywalls
      </p>
    </AbsoluteFill>
  );
};

const SceneSystemsAndAI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = [
    'COMSATSPrepHub — Google Gemini API MCQ engine with strict JSON schema validation & Supabase Auth quotas',
    'Hotel Management Suite — 1,001 seeded records in Node.js/Express/MongoDB + Java Swing OOP desktop app',
    'Industry Internships — Horquva LLC (Frontend Engineering) & FlyRank (Backend Track)',
  ];
  const exit = interpolate(frame, [74, 84], [1, 0], {
    easing: T.easings.outExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ padding: 110, justifyContent: 'center', opacity: exit }}>
      <div style={{ fontFamily: T.fonts.mono, fontSize: 28, color: T.colors.accent }}>
        02 // APPLIED AI &amp; FULL-STACK ENGINEERING
      </div>
      <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 28 }}>
        {items.map((text, idx) => {
          const p = spring({ frame: frame - idx * 6, fps, config: T.springs.editorial });
          return (
            <div
              key={text}
              style={{
                padding: '26px 32px',
                backgroundColor: T.colors.surface,
                borderLeft: `6px solid ${T.colors.accent}`,
                fontFamily: T.fonts.display,
                fontSize: 34,
                color: T.colors.ink,
                opacity: p,
                transform: `translateY(${(1 - p) * 26}px)`,
              }}
            >
              {text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const SceneClosingCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: T.springs.editorial });
  const breathe = Math.sin((frame / fps) * 2.2) * 3;

  return (
    <AbsoluteFill style={{ padding: 110, justifyContent: 'center' }}>
      <div
        style={{
          fontFamily: T.fonts.display,
          fontSize: 96,
          fontWeight: 700,
          letterSpacing: '-0.04em',
          color: T.colors.ink,
          opacity: p,
          transform: `translateY(${(1 - p) * 30 + breathe}px)`,
        }}
      >
        Mushtaq Ahmad Saqi
      </div>
      <div
        style={{
          marginTop: 22,
          fontFamily: T.fonts.mono,
          fontSize: 36,
          color: T.colors.accent,
          opacity: p,
        }}
      >
        mushtaqahmedsaqi1234@gmail.com
      </div>
      <div
        style={{
          marginTop: 14,
          fontFamily: T.fonts.mono,
          fontSize: 28,
          color: T.colors.secondary,
          opacity: p,
        }}
      >
        github.com/MushtaqAhmadSaqi · openprep.com.pk · Islamabad, PK
      </div>
    </AbsoluteFill>
  );
};

export const ShowreelComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    easing: T.easings.inOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: T.colors.bg }}>
      {/* Layer 1: Animated Mesh + Grid Background */}
      <BackgroundMeshLayer />

      {/* Layers 2 & 3: Staggered Motion Scenes */}
      <Sequence from={0} durationInFrames={84}>
        <SceneKineticIntro />
      </Sequence>
      <Sequence from={84} durationInFrames={84}>
        <SceneTerminalReveal />
      </Sequence>
      <Sequence from={168} durationInFrames={90}>
        <SceneOpenPrep />
      </Sequence>
      <Sequence from={258} durationInFrames={84}>
        <SceneSystemsAndAI />
      </Sequence>
      <Sequence from={342} durationInFrames={78}>
        <SceneClosingCard />
      </Sequence>

      {/* Top Progress Hairline */}
      <div
        style={{
          position: 'absolute',
          top: 44,
          left: 110,
          right: 110,
          height: 3,
          backgroundColor: 'rgba(244, 244, 240, 0.14)',
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: '100%',
            backgroundColor: T.colors.accent,
          }}
        />
      </div>

      {/* Layer 4 & 5: Color Grade + Subtle Vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.46) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
