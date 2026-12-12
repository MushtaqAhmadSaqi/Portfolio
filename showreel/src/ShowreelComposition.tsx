import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SHOWREEL_THEME as T } from './theme';
import { ShowreelFonts } from './fonts';

const { sin, cos, exp, abs } = Math;

function ridgeSection(x: number, t: number): number {
  const ridge = (center: number, width: number, height: number) =>
    height * exp(-Math.pow(abs((x - center) / width), 1.22));
  const peak = ridge(358 - 99 * t + 26 * sin(7 * t), 75 + t * 65, 213);
  const east = ridge(516 + 74 * t, 61, 100 + 29 * sin(t * 8));
  const west = ridge(164 - 66 * t, 63, 79);
  const folds = 10 * sin(x / 27 + 5 * t) + 5 * cos(x / 11 - t * 8) + 3 * sin(x / 6 + t * 9);
  return 267 + t * 137 - (peak + east + west + folds) * Math.pow(1 - t, 1.38) + 17 * sin(x / 67 - 7 * t) * t;
}

const CHAPTERS = [
  { start: 0, label: '00 / IDENTITY' },
  { start: 72, label: '01 / PROMPTDIET' },
  { start: 150, label: '02 / OPENPREP' },
  { start: 228, label: '03 / COMSATSPREPHUB' },
  { start: 306, label: '04 / REGONGCHES' },
  { start: 384, label: '05 / CONTACT' },
] as const;

const useSceneFade = (duration: number, fadeIn = 12, fadeOut = 12) => {
  const frame = useCurrentFrame();
  const enter = fadeIn > 0
    ? interpolate(frame, [0, fadeIn], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: T.easings.editorial })
    : 1;
  const exit = fadeOut > 0
    ? interpolate(frame, [duration - fadeOut, duration], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: T.easings.outExpo })
    : 1;
  return { frame, opacity: enter * exit, enter, exit };
};

const BackgroundAtmosphere: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const drift = interpolate(frame, [0, durationInFrames], [0, 8], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: T.colors.bg,
        backgroundImage: `radial-gradient(ellipse at ${84 - drift}% 4%, rgba(153, 220, 221, 0.08), transparent 58%), radial-gradient(ellipse at ${8 + drift}% 88%, rgba(246, 174, 119, 0.07), transparent 55%)`,
      }}
    />
  );
};

const RidgeGraphic: React.FC<{ progress: number; opacity?: number }> = ({ progress, opacity = 1 }) => {
  const slices = 30;
  const rows: { d: string; strokeOpacity: number; width: number }[] = [];
  for (let j = 0; j < slices; j++) {
    const t = j / slices;
    const pts: string[] = [];
    for (let i = 0; i <= 72; i++) {
      const x = i * 10;
      const y = ridgeSection(x, t);
      pts.push(`${i === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`);
    }
    const reveal = Math.max(0, Math.min(1, progress * 1.35 - t * 0.45));
    rows.push({
      d: `${pts.join('')}V440H0Z`,
      strokeOpacity: (1 - t * 0.62) * reveal,
      width: j === 0 ? 2 : 1.15,
    });
  }

  return (
    <svg
      viewBox="0 0 720 440"
      style={{
        width: '100%',
        height: 'auto',
        opacity,
        WebkitMaskImage:
          'linear-gradient(90deg, transparent, black 12% 88%, transparent), linear-gradient(transparent, black 8% 82%, transparent 98%)',
        WebkitMaskComposite: 'source-in',
        maskImage:
          'linear-gradient(90deg, transparent, black 12% 88%, transparent), linear-gradient(transparent, black 8% 82%, transparent 98%)',
        maskComposite: 'intersect',
      }}
    >
      <defs>
        <linearGradient id="reel-ridge-stroke" x2="0" y2="1">
          <stop stopColor={T.colors.text} />
          <stop offset=".35" stopColor={T.colors.focus} />
          <stop offset="1" stopColor={T.colors.focus} stopOpacity=".35" />
        </linearGradient>
        <linearGradient id="reel-sun" x2="0" y2="1">
          <stop stopColor={T.colors.accent} />
          <stop offset="1" stopColor={T.colors.accent} stopOpacity=".4" />
        </linearGradient>
      </defs>
      <circle cx="461" cy="139" r="90" fill="url(#reel-sun)" opacity={Math.min(1, progress * 1.2)} />
      <circle cx="461" cy="139" r="102" fill="none" stroke={T.colors.accent} strokeOpacity=".45" strokeDasharray="2 5" />
      <g strokeLinejoin="round">
        {rows.map((row, idx) => (
          <path
            key={idx}
            d={row.d}
            fill={T.colors.bg}
            stroke="url(#reel-ridge-stroke)"
            strokeWidth={row.width}
            strokeOpacity={row.strokeOpacity}
          />
        ))}
      </g>
    </svg>
  );
};

const MediaFrame: React.FC<{
  primary: string;
  secondary?: string;
  caption: string;
  frame: number;
  duration: number;
}> = ({ primary, secondary, caption, frame, duration }) => {
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - 6, fps, config: T.springs.editorial });
  const zoom = interpolate(frame, [0, duration], [1.035, 1.0], { extrapolateRight: 'clamp' });
  const swap = secondary
    ? interpolate(frame, [Math.round(duration * 0.46), Math.round(duration * 0.56)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: T.easings.editorial,
      })
    : 0;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 22}px)`,
      }}
    >
      <div
        style={{
          position: 'relative',
          padding: 18,
          backgroundColor: T.colors.surface1,
          border: `1px solid ${T.colors.rule}`,
          borderRadius: 12,
          boxShadow: '0 24px 60px -18px rgba(0, 0, 0, 0.55)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '1080 / 680',
            borderRadius: 8,
            overflow: 'hidden',
            backgroundColor: T.colors.bg,
          }}
        >
          <Img
            src={staticFile(primary)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${zoom})`,
            }}
          />
          {secondary && (
            <Img
              src={staticFile(secondary)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${zoom})`,
                clipPath: `inset(0 0 0 ${(1 - swap) * 100}%)`,
              }}
            />
          )}
        </div>
      </div>
      <div
        style={{
          fontFamily: T.fonts.mono,
          fontSize: 18,
          color: T.colors.secondary,
          letterSpacing: '0.02em',
        }}
      >
        <span style={{ color: T.colors.accent, marginRight: 10 }}>↗</span>
        {caption}
      </div>
    </div>
  );
};

const SceneIdentity: React.FC = () => {
  const { fps } = useVideoConfig();
  const { frame, opacity } = useSceneFade(84, 0, 12);
  const titleIn = spring({ frame, fps, config: T.springs.editorial });
  const subIn = spring({ frame: frame - 8, fps, config: T.springs.editorial });
  const ridgeProg = interpolate(frame, [0, 38], [0.25, 1], { extrapolateRight: 'clamp', easing: T.easings.editorial });

  return (
    <AbsoluteFill style={{ padding: '124px 96px 76px', opacity, justifyContent: 'center' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1.05fr 1fr', gap: 56, alignItems: 'center' }}>
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              fontFamily: T.fonts.mono,
              fontSize: 20,
              color: T.colors.secondary,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              opacity: titleIn,
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: T.colors.statusOk,
                boxShadow: '0 0 0 5px rgba(140, 212, 164, 0.14)',
              }}
            />
            Open to internships
          </div>

          <h1
            style={{
              margin: '20px 0 18px',
              fontFamily: T.fonts.display,
              fontSize: 132,
              fontWeight: 400,
              lineHeight: 0.96,
              letterSpacing: '-0.035em',
              color: T.colors.text,
              opacity: titleIn,
              transform: `translateY(${(1 - titleIn) * 20}px)`,
            }}
          >
            Mushtaq <em style={{ fontStyle: 'italic', color: T.colors.accent }}>Ahmad</em>
          </h1>

          <p
            style={{
              margin: 0,
              fontFamily: T.fonts.body,
              fontSize: 34,
              fontWeight: 500,
              letterSpacing: '-0.02em',
              color: T.colors.text,
              opacity: subIn,
              transform: `translateY(${(1 - subIn) * 16}px)`,
            }}
          >
            Frontend Engineer <span style={{ color: T.colors.secondary }}>&amp;</span> Applied AI Developer
          </p>

          <p
            style={{
              margin: '20px 0 0',
              fontFamily: T.fonts.mono,
              fontSize: 19,
              color: T.colors.secondary,
              whiteSpace: 'nowrap',
              opacity: subIn,
            }}
          >
            BS Artificial Intelligence · COMSATS Islamabad · CGPA 3.60 / 4.00
          </p>
        </div>

        <div style={{ transform: `translateY(${(1 - titleIn) * 14}px)` }}>
          <RidgeGraphic progress={ridgeProg} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneProject: React.FC<{
  duration: number;
  eyebrow: string;
  title: string;
  summary: string;
  meta: string;
  tags: readonly string[];
  primaryImage: string;
  secondaryImage?: string;
  caption: string;
  highlightMetric?: { from: string; to: string; note: string };
  pipeline?: readonly string[];
}> = ({
  duration,
  eyebrow,
  title,
  summary,
  meta,
  tags,
  primaryImage,
  secondaryImage,
  caption,
  highlightMetric,
  pipeline,
}) => {
  const { fps } = useVideoConfig();
  const { frame, opacity } = useSceneFade(duration, 12, 12);
  const copyIn = spring({ frame, fps, config: T.springs.editorial });

  return (
    <AbsoluteFill style={{ padding: '118px 96px 70px', opacity, justifyContent: 'center' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '0.88fr 1.12fr', gap: 56, alignItems: 'center' }}>
        <div
          style={{
            opacity: copyIn,
            transform: `translateX(${(1 - copyIn) * -22}px)`,
          }}
        >
          <p
            style={{
              margin: 0,
              fontFamily: T.fonts.mono,
              fontSize: 19,
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
              color: T.colors.accent,
            }}
          >
            {eyebrow}
          </p>
          <h2
            style={{
              margin: '14px 0 18px',
              fontFamily: T.fonts.body,
              fontSize: 64,
              fontWeight: 600,
              lineHeight: 1.08,
              letterSpacing: '-0.025em',
              color: T.colors.text,
            }}
          >
            {title}
          </h2>
          <p
            style={{
              margin: 0,
              fontFamily: T.fonts.body,
              fontSize: 27,
              lineHeight: 1.48,
              color: T.colors.secondary,
              maxWidth: '34ch',
            }}
          >
            {summary}
          </p>

          {highlightMetric && (
            <div
              style={{
                marginTop: 26,
                padding: '18px 22px',
                backgroundColor: T.colors.surface1,
                border: `1px solid ${T.colors.rule}`,
                borderRadius: 8,
                display: 'inline-flex',
                alignItems: 'baseline',
                gap: 18,
              }}
            >
              <span style={{ fontFamily: T.fonts.display, fontSize: 54, color: T.colors.focus, lineHeight: 1 }}>
                {highlightMetric.from}
              </span>
              <span style={{ fontFamily: T.fonts.mono, fontSize: 22, color: T.colors.secondary }}>→</span>
              <span style={{ fontFamily: T.fonts.display, fontSize: 54, color: T.colors.accent, lineHeight: 1 }}>
                {highlightMetric.to}
              </span>
              <span style={{ fontFamily: T.fonts.mono, fontSize: 17, color: T.colors.secondary }}>
                {highlightMetric.note}
              </span>
            </div>
          )}

          {pipeline && (
            <div style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              {pipeline.map((step, idx) => (
                <React.Fragment key={step}>
                  <span
                    style={{
                      fontFamily: T.fonts.mono,
                      fontSize: 17,
                      padding: '8px 14px',
                      backgroundColor: T.colors.surface1,
                      border: `1px solid ${idx === pipeline.length - 1 ? T.colors.accent : T.colors.rule}`,
                      borderRadius: 6,
                      color: idx === pipeline.length - 1 ? T.colors.accent : T.colors.text,
                    }}
                  >
                    {step}
                  </span>
                  {idx < pipeline.length - 1 && (
                    <span style={{ fontFamily: T.fonts.mono, fontSize: 18, color: T.colors.controlLine }}>→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}

          <p
            style={{
              margin: '24px 0 0',
              fontFamily: T.fonts.mono,
              fontSize: 18,
              color: T.colors.focus,
            }}
          >
            {meta}
          </p>

          <div style={{ marginTop: 18, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {tags.map(tag => (
              <span
                key={tag}
                style={{
                  fontFamily: T.fonts.mono,
                  fontSize: 16,
                  padding: '6px 12px',
                  borderRadius: 5,
                  backgroundColor: T.colors.surface1,
                  border: `1px solid ${T.colors.rule}`,
                  color: T.colors.secondary,
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <MediaFrame
          primary={primaryImage}
          secondary={secondaryImage}
          caption={caption}
          frame={frame}
          duration={duration}
        />
      </div>
    </AbsoluteFill>
  );
};

const SceneClosing: React.FC = () => {
  const { fps } = useVideoConfig();
  const { frame, opacity } = useSceneFade(96, 14, 0);
  const enter = spring({ frame, fps, config: T.springs.editorial });

  return (
    <AbsoluteFill style={{ padding: '120px 96px 76px', opacity, justifyContent: 'center', alignItems: 'center' }}>
      <div
        style={{
          position: 'absolute',
          left: '16%',
          right: '16%',
          bottom: -60,
          opacity: 0.16,
          pointerEvents: 'none',
        }}
      >
        <RidgeGraphic progress={1} />
      </div>
      <div
        style={{
          position: 'relative',
          textAlign: 'center',
          transform: `translateY(${(1 - enter) * 18}px)`,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            fontFamily: T.fonts.mono,
            fontSize: 20,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: T.colors.accent,
            marginBottom: 18,
          }}
        >
          MA · The Lab Notebook
        </div>
        <div
          style={{
            fontFamily: T.fonts.display,
            fontSize: 112,
            lineHeight: 1,
            letterSpacing: '-0.03em',
            color: T.colors.text,
          }}
        >
          Mushtaq <em style={{ fontStyle: 'italic', color: T.colors.accent }}>Ahmad</em>
        </div>
        <p
          style={{
            margin: '20px 0 0',
            fontFamily: T.fonts.body,
            fontSize: 30,
            color: T.colors.secondary,
          }}
        >
          Frontend Engineer &amp; Applied AI Developer
        </p>
        <p
          style={{
            margin: '32px 0 0',
            fontFamily: T.fonts.mono,
            fontSize: 22,
            color: T.colors.focus,
          }}
        >
          mushtaqahmad.vercel.app · github.com/MushtaqAhmadSaqi · Islamabad, PK
        </p>
      </div>
    </AbsoluteFill>
  );
};

export const ShowreelComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames - 1], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const seconds = (frame / fps).toFixed(1).padStart(4, '0');
  const totalSeconds = (durationInFrames / fps).toFixed(1);
  const currentChapter = [...CHAPTERS].reverse().find(c => frame >= c.start) ?? CHAPTERS[0];

  return (
    <AbsoluteFill style={{ backgroundColor: T.colors.bg }}>
      <ShowreelFonts />
      <BackgroundAtmosphere />

      <Sequence from={0} durationInFrames={84}>
        <SceneIdentity />
      </Sequence>
      <Sequence from={72} durationInFrames={90}>
        <SceneProject
          duration={90}
          eyebrow="01 / Applied AI · Developer tools"
          title="PromptDiet"
          summary="Cut LLM prompt and build-log size without losing the failure trace, while flagging volatile prefixes that break KV-cache reuse."
          highlightMetric={{ from: '401', to: '13', note: 'lines · Webpack + Jest fixture' }}
          meta="Python deduplicator + local browser fallback"
          tags={['React', 'Vite', 'FastAPI', 'Python', 'SQLite', 'Supabase']}
          primaryImage="media/promptdiet.webp"
          caption="Split editor showing repeated Webpack log beside shorter diff and retained traceback"
        />
      </Sequence>
      <Sequence from={150} durationInFrames={90}>
        <SceneProject
          duration={90}
          eyebrow="02 / Education · Web"
          title="OpenPrep"
          summary="Free entry-test preparation for Pakistani students with 12,100+ MCQs, timed mocks, and device-first attempt recovery."
          meta="Co-founded with Mehdi Ali Qoli · openprep.com.pk"
          tags={['React', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'Vercel']}
          primaryImage="media/openprep.webp"
          secondaryImage="media/openprep-subjects.webp"
          caption="Track selection (IBA Karachi & MDCAT) into subject-scoped timed practice"
        />
      </Sequence>
      <Sequence from={228} durationInFrames={90}>
        <SceneProject
          duration={90}
          eyebrow="03 / Education · Applied AI"
          title="COMSATSPrepHub"
          summary="Course past papers, GPA/CGPA and NAT aggregate calculators, and AI-generated practice quizzes validated before display."
          pipeline={['Quiz setup', 'Auth & quota', 'Gemini JSON', 'Validation']}
          meta="comsatsprephub.vercel.app"
          tags={['React', 'Gemini API', 'Supabase Auth', 'Tailwind CSS', 'Vercel']}
          primaryImage="media/comsatsprephub.webp"
          secondaryImage="media/comsats-nat.webp"
          caption="Topic-scoped quiz generator and weighted NAT aggregate calculator"
        />
      </Sequence>
      <Sequence from={306} durationInFrames={90}>
        <SceneProject
          duration={90}
          eyebrow="04 / Commerce · Regional craft"
          title="ReGongches"
          summary="Custom WordPress and WooCommerce storefront connecting artisans from Gilgit-Baltistan with regional craft buyers."
          meta="regongches.store · Custom theme frontend"
          tags={['WordPress', 'WooCommerce', 'HTML', 'CSS', 'JavaScript']}
          primaryImage="media/regongches.webp"
          secondaryImage="media/regongches-shop.webp"
          caption="Editorial opening paired with region, craft, and material catalogue filters"
        />
      </Sequence>
      <Sequence from={384} durationInFrames={96}>
        <SceneClosing />
      </Sequence>

      {/* Persistent Drafting Frame Header + Progress Hairline */}
      <div
        style={{
          position: 'absolute',
          top: 38,
          left: 96,
          right: 96,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: T.fonts.mono,
            fontSize: 18,
            color: T.colors.secondary,
          }}
        >
          <span>
            <span style={{ color: T.colors.accent, marginRight: 10 }}>MA</span>
            THE LAB NOTEBOOK
          </span>
          <span style={{ color: T.colors.text, letterSpacing: '0.06em' }}>{currentChapter.label}</span>
          <span>
            {seconds}s / {totalSeconds}s
          </span>
        </div>
        <div
          style={{
            width: '100%',
            height: 2,
            backgroundColor: T.colors.rule,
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
      </div>
    </AbsoluteFill>
  );
};
