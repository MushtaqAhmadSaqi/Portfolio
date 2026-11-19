import React, { useRef, useState } from 'react';
import type { SiteContent } from '../types';
import { webMcpTools } from '../utils/webmcp';

export const LabLogSection: React.FC<{ entries: SiteContent['labLog'] }> = ({ entries }) => (
  <section id="lab-log" className="band scroll-chapter" data-xray-label="LAB LOG // chronological ledger">
    <div className="container">
      <div className="band-header">
        <div>
          <h2 className="section-heading">Engineering lab log</h2>
          <p className="section-sub">
            Dated notes from university coursework, internships, and production launches.
          </p>
        </div>
      </div>

      <div className="log-list">
        {entries.map((entry) => (
          <article key={entry.id} className="log-row">
            <div>
              <div className="log-date">{entry.date}</div>
              <div className="log-date" style={{ color: 'var(--ink-secondary)', marginTop: '0.2rem' }}>
                {entry.category}
              </div>
            </div>
            <div>
              <h3 className="log-title">{entry.title}</h3>
              <p className="log-summary">{entry.summary}</p>
              <p className="log-metric">{entry.metric}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export const ToolboxSection: React.FC<{ toolbox: SiteContent['toolbox'] }> = ({ toolbox }) => (
  <section id="toolbox" className="band scroll-chapter" data-xray-label="TOOLBOX // 3-tier grid">
    <div className="container">
      <div className="band-header">
        <div>
          <h2 className="section-heading">Technical toolbox</h2>
          <p className="section-sub">
            Grouped honestly by production comfort level—no synthetic percentage bars.
          </p>
        </div>
      </div>

      <div className="toolbox-grid">
        {toolbox.map((tier) => (
          <div key={tier.tier} className="toolbox-col">
            <h3 className="toolbox-tier-title">{tier.tier}</h3>
            <p className="toolbox-tier-sub">{tier.subtitle}</p>
            {tier.items.map((item) => (
              <div key={item.name} className="toolbox-item">
                <p className="toolbox-item-name">{item.name}</p>
                <p className="toolbox-item-context">{item.context}</p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  </section>
);

export const AboutSection: React.FC<{ about: SiteContent['about']; name: string }> = ({
  about,
  name,
}) => (
  <section id="about" className="band scroll-chapter" data-xray-label="ABOUT // editorial split">
    <div className="container">
      <div className="band-header">
        <h2 className="section-heading">{about.heading}</h2>
      </div>

      <div className="about-grid">
        <figure className="portrait-frame">
          <img
            src="/photo.jpeg"
            alt={`Portrait of ${name}`}
            className="portrait-img"
            loading="lazy"
            decoding="async"
          />
          <figcaption className="portrait-caption">{about.photoCaption}</figcaption>
        </figure>

        <div>
          <div className="about-prose">
            {about.storyParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="human-details-grid">
            {about.humanDetails.map((detail) => (
              <div key={detail.label}>
                <p className="human-detail-label">{detail.label}</p>
                <p className="human-detail-text">{detail.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

export const ProcessSection: React.FC<{ processList: SiteContent['process'] }> = ({
  processList,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStep = processList[activeIndex] ?? processList[0];

  return (
    <section id="process" className="band scroll-chapter" data-xray-label="PROCESS // 5-stage workflow">
      <div className="container">
        <div className="band-header">
          <div>
            <h2 className="section-heading">How I engineer and ship</h2>
            <p className="section-sub">
              From problem framing and schema indexing to resilient AI guardrails and deployment.
            </p>
          </div>
        </div>

        <div className="process-grid">
          <div className="process-tabs" role="tablist" aria-label="Engineering workflow stages">
            {processList.map((step, idx) => (
              <button
                key={step.step}
                type="button"
                role="tab"
                className="process-tab"
                aria-selected={idx === activeIndex}
                onClick={() => setActiveIndex(idx)}
              >
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>
                  {step.step}
                </span>
                <span style={{ fontWeight: 600 }}>{step.title}</span>
              </button>
            ))}
          </div>

          {activeStep ? (
            <div className="process-panel" role="tabpanel">
              <p style={{ margin: 0, fontFamily: 'var(--font-mono)', fontSize: '0.875rem', color: 'var(--accent)' }}>
                Stage {activeStep.step} · {activeStep.tagline}
              </p>
              <h3 className="section-heading" style={{ marginTop: '0.5rem', fontSize: '1.5rem' }}>
                {activeStep.title}
              </h3>
              <p className="section-sub" style={{ marginTop: '0.75rem' }}>
                {activeStep.description}
              </p>
              <p
                style={{
                  marginTop: '1.25rem',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.875rem',
                  color: 'var(--ink)',
                }}
              >
                Outputs: {activeStep.deliverables.join(' · ')}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
};

export const ContactSection: React.FC<{
  contact: SiteContent['contact'];
  meta: SiteContent['meta'];
}> = ({ contact, meta }) => {
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(meta.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatusMessage(`Email: ${meta.email}`);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = String(formData.get('name') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const message = String(formData.get('message') ?? '').trim();

    if (meta.formspreeEndpoint.includes('YOUR_FORM_ID')) {
      const subject = encodeURIComponent(`Portfolio inquiry from ${name || 'visitor'}`);
      const body = encodeURIComponent(`${message}\n\nFrom: ${name} (${email})`);
      window.location.href = `mailto:${meta.email}?subject=${subject}&body=${body}`;
      setStatusMessage('Opening your mail client with the prefilled message.');
      return;
    }

    void fetch(meta.formspreeEndpoint, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: formData,
    })
      .then((res) => {
        setStatusMessage(
          res.ok
            ? 'Message sent. Thanks for reaching out.'
            : 'Could not submit form—please email directly.'
        );
      })
      .catch(() => setStatusMessage('Network error—please email directly.'));
  };

  return (
    <section id="contact" className="band scroll-chapter" data-xray-label="CONTACT // sign-off">
      <div className="container">
        <div className="contact-grid">
          <div>
            <h2 className="section-heading">{contact.heading}</h2>
            <p className="section-sub">{contact.subtext}</p>
            <p style={{ marginTop: '1rem', fontFamily: 'var(--font-mono)', fontSize: '0.875rem', color: 'var(--ink-muted)' }}>
              {contact.availabilityNote}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '1.5rem' }}>
              <div>
                <a href={`mailto:${meta.email}`} className="text-action">
                  {meta.email}
                </a>{' '}
                <button
                  type="button"
                  className="text-action"
                  style={{ marginLeft: '0.75rem', color: 'var(--accent)' }}
                  onClick={copyEmail}
                >
                  {copied ? 'Copied' : 'Copy email'}
                </button>
              </div>
              <a href={`tel:${meta.phone.replace(/\s+/g, '')}`} className="text-action">
                {meta.phone}
              </a>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.5rem' }}>
                <a href={meta.socials.github} target="_blank" rel="noopener noreferrer" className="text-action">
                  GitHub ↗
                </a>
                <a href={meta.socials.linkedin} target="_blank" rel="noopener noreferrer" className="text-action">
                  LinkedIn ↗
                </a>
                <a href={meta.socials.openprep} target="_blank" rel="noopener noreferrer" className="text-action">
                  OpenPrep ↗
                </a>
                <a href={meta.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-action">
                  View CV ↗
                </a>
              </div>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <label className="field-label">
              Your name
              <input type="text" name="name" required className="field-input" autoComplete="name" />
            </label>
            <label className="field-label">
              Email address
              <input type="email" name="email" required className="field-input" autoComplete="email" />
            </label>
            <label className="field-label">
              Message
              <textarea name="message" required className="field-textarea" />
            </label>
            <div>
              <button type="submit" className="btn-primary">
                Send message
              </button>
            </div>
            {statusMessage ? (
              <p role="status" style={{ margin: 0, fontSize: '0.875rem', color: 'var(--accent)' }}>
                {statusMessage}
              </p>
            ) : null}
          </form>
        </div>
      </div>
    </section>
  );
};

export const Footer: React.FC<{
  meta: SiteContent['meta'];
  webMcpNative: boolean;
}> = ({ meta, webMcpNative }) => {
  const mcpDialogRef = useRef<HTMLDialogElement | null>(null);

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <strong style={{ color: 'var(--ink)' }}>{meta.fullName}</strong> · {meta.location} ·{' '}
          {meta.lastUpdated}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="webmcp-badge"
            onClick={() => mcpDialogRef.current?.showModal()}
            title="Inspect registered WebMCP client-side tools"
          >
            <span className="status-dot" aria-hidden="true" />
            <span>WebMCP Ready ({webMcpTools.length} tools)</span>
          </button>
        </div>
      </div>

      <dialog
        ref={mcpDialogRef}
        className="native-modal"
        aria-labelledby="webmcp-inspector-title"
        onClick={(e) => {
          if (e.target === mcpDialogRef.current) mcpDialogRef.current.close();
        }}
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        <div className="dialog-header">
          <h2 id="webmcp-inspector-title" className="section-heading" style={{ fontSize: '1.25rem' }}>
            WebMCP Client Tool Registry
          </h2>
          <button
            type="button"
            className="icon-close-btn"
            onClick={() => mcpDialogRef.current?.close()}
          >
            Close ✕
          </button>
        </div>
        <div className="dialog-body">
          <p style={{ marginTop: 0, color: 'var(--ink-secondary)' }}>
            Status:{' '}
            <strong style={{ color: 'var(--ink)' }}>
              {webMcpNative
                ? 'Registered on navigator.modelContext'
                : 'Feature-detected fallback active (window.__WEBMCP_TOOLS__)'}
            </strong>
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {webMcpTools.map((tool) => (
              <div
                key={tool.name}
                style={{
                  padding: '0.85rem',
                  border: '1px solid var(--border)',
                  background: 'var(--surface-inset)',
                }}
              >
                <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)', fontWeight: 600 }}>
                  {tool.name}()
                </div>
                <p style={{ margin: '0.3rem 0 0', fontSize: '0.875rem', color: 'var(--ink-secondary)' }}>
                  {tool.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </dialog>
    </footer>
  );
};
