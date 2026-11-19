import React, { useState } from 'react';
import { useEngineeringTelemetry } from '../hooks/useEngineeringTelemetry';

export const TelemetryHud: React.FC = () => {
  const [expanded, setExpanded] = useState(false);
  const { capabilities, metrics } = useEngineeringTelemetry();

  const capsList: [string, boolean][] = [
    ['WebGL2', capabilities.webgl2],
    ['View Transitions', capabilities.viewTransitions],
    ['Anchor Pos', capabilities.anchorPositioning],
    ['Scroll-Driven', capabilities.scrollDriven],
    ['WebMCP', capabilities.webMcp],
    ['On-Device AI', capabilities.onDeviceAi],
  ];

  return (
    <aside className="telemetry-hud" aria-label="Live engineering telemetry">
      {expanded ? (
        <div className="telemetry-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ color: 'var(--ink)' }}>Runtime Telemetry</strong>
            <span style={{ color: 'var(--status-ok)' }}>● {metrics.fps} FPS</span>
          </div>

          <div className="telemetry-grid">
            <div className="telemetry-kv">
              <span className="telemetry-k">Viewport</span>
              <span className="telemetry-v">
                {metrics.viewportWidth}×{metrics.viewportHeight}
              </span>
            </div>
            <div className="telemetry-kv">
              <span className="telemetry-k">LCP</span>
              <span className="telemetry-v">
                {metrics.lcpMs !== null ? `${metrics.lcpMs} ms` : 'measuring'}
              </span>
            </div>
            <div className="telemetry-kv">
              <span className="telemetry-k">CLS</span>
              <span className="telemetry-v">{metrics.cls.toFixed(3)}</span>
            </div>
            <div className="telemetry-kv">
              <span className="telemetry-k">INP</span>
              <span className="telemetry-v">
                {metrics.inpMs !== null ? `${metrics.inpMs} ms` : 'idle'}
              </span>
            </div>
          </div>

          <div style={{ marginTop: '0.75rem', borderTop: '1px solid var(--border)', paddingTop: '0.6rem' }}>
            <span className="telemetry-k" style={{ marginBottom: '0.35rem' }}>
              Detected Web Platform APIs
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.3rem' }}>
              {capsList.map(([label, supported]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.25rem' }}>
                  <span style={{ color: 'var(--ink-secondary)' }}>{label}</span>
                  <span style={{ color: supported ? 'var(--status-ok)' : 'var(--ink-muted)' }}>
                    {supported ? 'ON' : 'FB'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <button
        type="button"
        className="telemetry-pill"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
      >
        <span className="status-dot" aria-hidden="true" />
        <span>{metrics.fps} fps</span>
        <span style={{ color: 'var(--ink-muted)' }}>|</span>
        <span>{metrics.viewportWidth}px</span>
        <span style={{ color: 'var(--accent)' }}>{expanded ? '▾' : '▴'}</span>
      </button>
    </aside>
  );
};
