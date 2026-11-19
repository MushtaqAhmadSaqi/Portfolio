import React, { useEffect, useRef, useState } from 'react';
import type { SiteContent } from '../types';

interface ShowreelModalProps {
  open: boolean;
  onClose: () => void;
  content: SiteContent;
}

const DURATION_SEC = 14;

function easeOutExpo(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

function drawProceduralFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  content: SiteContent
) {
  // Layer 1: Dark Architectural Carbon + subtle animated radial mesh
  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, 0, w, h);

  const driftX = w * (0.5 + 0.22 * Math.sin(tSec * 0.65));
  const driftY = h * (0.45 + 0.16 * Math.cos(tSec * 0.5));
  const grad = ctx.createRadialGradient(driftX, driftY, 20, driftX, driftY, w * 0.65);
  grad.addColorStop(0, 'rgba(255, 77, 28, 0.16)');
  grad.addColorStop(0.5, 'rgba(34, 197, 94, 0.05)');
  grad.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle 40px architectural grid
  ctx.strokeStyle = 'rgba(244, 244, 240, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Top timeline hairline
  ctx.fillStyle = 'rgba(244, 244, 240, 0.12)';
  ctx.fillRect(48, 36, w - 96, 2);
  ctx.fillStyle = '#FF4D1C';
  ctx.fillRect(48, 36, (w - 96) * Math.min(1, tSec / DURATION_SEC), 2);

  // Layer 2 & 3: Scene Choreography (5 scenes across 14 seconds)
  ctx.textBaseline = 'top';

  if (tSec < 2.8) {
    // Scene 1: Kinetic Identity Hit
    const p = easeOutExpo(tSec / 0.75);
    const p2 = easeOutExpo((tSec - 0.2) / 0.75);
    ctx.save();
    ctx.globalAlpha = p;
    ctx.fillStyle = '#FF4D1C';
    ctx.fillRect(64, 148 + (1 - p) * 28, 18, 18);
    ctx.fillStyle = '#F4F4F0';
    ctx.font = '700 76px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(content.meta.name.toUpperCase(), 100, 126 + (1 - p) * 32);
    ctx.globalAlpha = p2;
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '500 26px "JetBrains Mono", monospace';
    ctx.fillText('BS AI @ COMSATS ISLAMABAD  //  FRONTEND & APPLIED AI', 64, 232 + (1 - p2) * 22);
    ctx.fillStyle = '#F4F4F0';
    ctx.font = '500 32px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText('Building student tools & machine intelligence.', 64, 304 + (1 - p2) * 26);
    ctx.restore();
  } else if (tSec < 5.6) {
    // Scene 2: Animated Terminal Reveal
    const local = tSec - 2.8;
    const p = easeOutExpo(local / 0.6);
    ctx.save();
    ctx.globalAlpha = p;
    ctx.fillStyle = '#111114';
    ctx.strokeStyle = 'rgba(244, 244, 240, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(64, 110, w - 128, h - 220);
    ctx.strokeRect(64, 110, w - 128, h - 220);

    const lines = [
      '$ whoami',
      'Mushtaq Ahmad Saqi — BS AI (CGPA 3.60/4.00)',
      '$ ls ./shipped-production',
      'openprep/          12,100+ MCQs · Supabase Postgres · Vercel',
      'comsatsprephub/    Gemini API Quiz Engine · Auth Quotas',
      'edulearn/          Zero-Server YouTube Workspace · Vanilla JS',
      'hotel-suite/       1,001 Records · Express/Mongo + Java Swing',
    ];

    ctx.font = '500 22px "JetBrains Mono", monospace';
    lines.forEach((line, idx) => {
      const revealAt = idx * 0.28;
      if (local < revealAt) return;
      const lp = easeOutExpo((local - revealAt) / 0.35);
      ctx.globalAlpha = lp;
      ctx.fillStyle = line.startsWith('$') ? '#FF4D1C' : idx === 1 ? '#22C55E' : '#F4F4F0';
      ctx.fillText(line, 96, 152 + idx * 46);
    });
    ctx.restore();
  } else if (tSec < 8.6) {
    // Scene 3: Featured Project — OpenPrep
    const local = tSec - 5.6;
    const p = easeOutExpo(local / 0.6);
    const count = Math.round(12100 * easeOutExpo(local / 1.4));
    ctx.save();
    ctx.globalAlpha = p;
    ctx.fillStyle = '#FF4D1C';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText('01 // PRODUCTION PLATFORM · openprep.com.pk', 64, 116);
    ctx.fillStyle = '#F4F4F0';
    ctx.font = '700 72px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText('OpenPrep', 64, 154 + (1 - p) * 24);
    ctx.fillStyle = '#22C55E';
    ctx.font = '700 54px "JetBrains Mono", monospace';
    ctx.fillText(`${count.toLocaleString('en-US')}+ PRACTICE QUESTIONS`, 64, 256);
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '400 26px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText('IBA Karachi & MDCAT tracks · Zero paywalls · Resilient offline quiz state', 64, 342);
    ctx.restore();
  } else if (tSec < 11.4) {
    // Scene 4: COMSATSPrepHub + Systems Suite
    const local = tSec - 8.6;
    const p = easeOutExpo(local / 0.6);
    ctx.save();
    ctx.globalAlpha = p;
    ctx.fillStyle = '#FF4D1C';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText('02 // APPLIED AI & BACKEND SYSTEMS', 64, 116);
    ctx.fillStyle = '#F4F4F0';
    ctx.font = '700 56px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText('COMSATSPrepHub + Hotel API Suite', 64, 154 + (1 - p) * 22);
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '400 25px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText('• Google Gemini API structured JSON validator + Supabase per-user quotas', 64, 256);
    ctx.fillText('• Node.js / Express / MongoDB REST API benchmarked on 1,001 records', 64, 306);
    ctx.fillText('• Horquva LLC (Frontend) & FlyRank (Backend) engineering internships', 64, 356);
    ctx.restore();
  } else {
    // Scene 5: Closing Identity Card
    const local = tSec - 11.4;
    const p = easeOutExpo(local / 0.65);
    ctx.save();
    ctx.globalAlpha = p;
    ctx.fillStyle = '#F4F4F0';
    ctx.font = '700 64px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(content.meta.fullName, 64, 186 + (1 - p) * 22);
    ctx.fillStyle = '#FF4D1C';
    ctx.font = '500 24px "JetBrains Mono", monospace';
    ctx.fillText(content.meta.email, 64, 274);
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '500 22px "JetBrains Mono", monospace';
    ctx.fillText('github.com/MushtaqAhmadSaqi  ·  openprep.com.pk', 64, 320);
    ctx.restore();
  }

  // Layer 5: Subtle Vignette + Frame Counter
  const vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(244, 244, 240, 0.5)';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText(
    `${tSec.toFixed(1)}s / ${DURATION_SEC}.0s`,
    w - 170,
    h - 46
  );
}

export const ShowreelModal: React.FC<ShowreelModalProps> = ({ open, onClose, content }) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [engine, setEngine] = useState<'mp4' | 'canvas'>('mp4');
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      videoRef.current?.pause();
      setPlaying(false);
      dialog.close();
    }
  }, [open]);

  // Procedural 60fps Canvas Loop
  useEffect(() => {
    if (!open || engine !== 'canvas') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let localTime = currentTime;

    drawProceduralFrame(ctx, canvas.width, canvas.height, localTime, content);

    if (!playing) return;

    const tick = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      localTime = (localTime + dt) % DURATION_SEC;
      drawProceduralFrame(ctx, canvas.width, canvas.height, localTime, content);
      setCurrentTime(localTime);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, engine, playing, content]);

  const togglePlay = () => {
    if (engine === 'mp4' && videoRef.current) {
      if (videoRef.current.paused) {
        void videoRef.current.play();
        setPlaying(true);
      } else {
        videoRef.current.pause();
        setPlaying(false);
      }
      return;
    }
    setPlaying((prev) => !prev);
  };

  const handleScrub = (val: number) => {
    setCurrentTime(val);
    if (engine === 'mp4' && videoRef.current) {
      videoRef.current.currentTime = val;
    } else if (engine === 'canvas' && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) drawProceduralFrame(ctx, canvasRef.current.width, canvasRef.current.height, val, content);
    }
  };

  const exportWebm = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      setExportStatus('MediaRecorder unavailable in this browser.');
      return;
    }

    setExporting(true);
    setExportStatus('Recording 14s procedural reel at 60fps...');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stream = canvas.captureStream(60);
    const chunks: Blob[] = [];
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType });

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'mushtaq-ahmad-showreel.webm';
      a.click();
      URL.revokeObjectURL(url);
      setExporting(false);
      setExportStatus('Exported mushtaq-ahmad-showreel.webm');
    };

    recorder.start();
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = (now - start) / 1000;
      drawProceduralFrame(ctx, canvas.width, canvas.height, Math.min(DURATION_SEC, elapsed), content);
      if (elapsed < DURATION_SEC) {
        requestAnimationFrame(step);
      } else {
        recorder.stop();
      }
    };
    requestAnimationFrame(step);
  };

  return (
    <dialog
      ref={dialogRef}
      className="native-modal"
      aria-labelledby="showreel-modal-title"
      onClose={() => {
        videoRef.current?.pause();
        setPlaying(false);
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) dialogRef.current.close();
      }}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-header">
        <div>
          <h2 id="showreel-modal-title" className="section-heading" style={{ fontSize: '1.25rem' }}>
            Developer Showreel (14s)
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="segmented-control" role="tablist" aria-label="Showreel player engine">
            <button
              type="button"
              role="tab"
              className="segmented-option"
              aria-selected={engine === 'mp4'}
              onClick={() => {
                setPlaying(false);
                setEngine('mp4');
              }}
            >
              MP4 Video
            </button>
            <button
              type="button"
              role="tab"
              className="segmented-option"
              aria-selected={engine === 'canvas'}
              onClick={() => {
                videoRef.current?.pause();
                setPlaying(true);
                setEngine('canvas');
              }}
            >
              60fps Canvas
            </button>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={() => dialogRef.current?.close()}
          >
            Esc ✕
          </button>
        </div>
      </div>

      <div className="dialog-body">
        <div className="showreel-stage">
          {engine === 'mp4' ? (
            <video
              ref={videoRef}
              className="showreel-media"
              src="/showreel.mp4"
              poster="/showreel-poster.jpg"
              preload="none"
              muted={muted}
              playsInline
              loop
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              onError={() => {
                setEngine('canvas');
                setPlaying(true);
              }}
            />
          ) : (
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              className="showreel-media"
            />
          )}
        </div>

        <div className="showreel-controls">
          <button type="button" className="btn-primary" onClick={togglePlay}>
            {playing ? 'Pause' : 'Play'}
          </button>

          <input
            type="range"
            className="showreel-scrubber"
            min={0}
            max={DURATION_SEC}
            step={0.1}
            value={currentTime}
            aria-label="Showreel timeline scrubber"
            onChange={(e) => handleScrub(Number(e.target.value))}
          />

          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
            {currentTime.toFixed(1)}s / {DURATION_SEC}.0s
          </span>

          {engine === 'mp4' ? (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setMuted((prev) => !prev)}
            >
              {muted ? 'Unmute' : 'Mute'}
            </button>
          ) : (
            <button
              type="button"
              className="btn-secondary"
              disabled={exporting}
              onClick={() => void exportWebm()}
            >
              {exporting ? 'Exporting...' : 'Export Reel (.webm)'}
            </button>
          )}
        </div>

        {exportStatus ? (
          <p role="status" style={{ margin: '0.6rem 0 0', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--accent)' }}>
            {exportStatus}
          </p>
        ) : null}
      </div>
    </dialog>
  );
};

export default ShowreelModal;
