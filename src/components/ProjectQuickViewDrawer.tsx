import React, { useEffect, useRef } from 'react';
import type { ProjectItem, TechTooltipMeta } from '../types';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { TechPopoverTag } from './TechPopoverTag';

interface ProjectQuickViewDrawerProps {
  project: ProjectItem | null;
  techMeta: Record<string, TechTooltipMeta>;
  onClose: () => void;
  onOpenFullCaseStudy: (slug: string) => void;
}

/**
 * Native Top-Layer Project Quick-View Drawer using <dialog closedby="any">,
 * @starting-style, and transition-behavior: allow-discrete.
 */
export const ProjectQuickViewDrawer: React.FC<ProjectQuickViewDrawerProps> = ({
  project,
  techMeta,
  onClose,
  onOpenFullCaseStudy,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [project]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    // Fallback for browsers without native closedby="any"
    if (e.target === dialogRef.current) {
      dialogRef.current.close();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="native-drawer"
      aria-labelledby="quick-view-title"
      onClose={onClose}
      onClick={handleBackdropClick}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {project ? (
        <>
          <div className="dialog-header">
            <div>
              <h2 id="quick-view-title" className="section-heading" style={{ fontSize: '1.35rem' }}>
                {project.title}
              </h2>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.875rem', color: 'var(--ink-secondary)' }}>
                {project.role} · {project.period}
              </p>
            </div>
            <button
              type="button"
              className="icon-close-btn"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close quick view drawer"
            >
              Esc ✕
            </button>
          </div>

          <div className="dialog-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <p className="project-metrics-line">{project.metrics}</p>

            <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
              {project.caseStudy.summary}
            </p>

            <ArchitectureDiagram project={project} />

            <div>
              <h3 style={{ margin: '0 0 0.5rem', fontSize: '1rem' }}>Key engineering work</h3>
              <ul className="case-study-list" style={{ marginTop: 0 }}>
                {project.caseStudy.whatIBuilt.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 style={{ margin: '0 0 0.5rem', fontSize: '1rem' }}>Hardest technical challenge</h3>
              <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
                {project.caseStudy.hardestChallenge}
              </p>
            </div>

            <div className="tech-row">
              {project.techTags.map((tag) => (
                <TechPopoverTag key={tag} tag={tag} meta={techMeta[tag]} />
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.5rem' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  const slug = project.slug;
                  dialogRef.current?.close();
                  onOpenFullCaseStudy(slug);
                }}
              >
                Open full case study →
              </button>
              <a
                href={project.links.live}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                Open live / repo ↗
              </a>
            </div>
          </div>
        </>
      ) : null}
    </dialog>
  );
};
