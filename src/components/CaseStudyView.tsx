import React, { useEffect } from 'react';
import type { ProjectItem, TechTooltipMeta } from '../types';
import { ViewTransitionBoundary } from '../utils/viewTransition';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { TechPopoverTag } from './TechPopoverTag';

interface CaseStudyViewProps {
  project: ProjectItem;
  allProjects: ProjectItem[];
  techMeta: Record<string, TechTooltipMeta>;
  onBackHome: (anchor?: string) => void;
  onSelectProject: (slug: string) => void;
}

export const CaseStudyView: React.FC<CaseStudyViewProps> = ({
  project,
  allProjects,
  techMeta,
  onBackHome,
  onSelectProject,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [project.slug]);

  const currentIdx = allProjects.findIndex((p) => p.slug === project.slug);
  const nextProject = allProjects[(currentIdx + 1) % allProjects.length];

  return (
    <ViewTransitionBoundary
      enter={{ 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'none' }}
      exit={{ 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'none' }}
      default="none"
    >
      <article className="case-study-page container">
        <button
          type="button"
          className="text-action"
          onClick={() => onBackHome('#work')}
          style={{ marginBottom: '1.75rem' }}
        >
          ← Back to selected work
        </button>

        <div className="project-meta-line" style={{ marginBottom: '0.75rem' }}>
          <span>
            {project.role} · {project.period}
          </span>
          <span>
            {project.status} · {project.caseStudy.readingTime}
          </span>
        </div>

        <ViewTransitionBoundary
          name={`project-title-${project.slug}`}
          share="morph"
          default="none"
        >
          <div>
            <h1 className="hero-headline" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)' }}>
              {project.title}
            </h1>
            <p className="section-sub" style={{ marginTop: '0.75rem' }}>
              {project.subtitle}
            </p>
          </div>
        </ViewTransitionBoundary>

        <p className="project-metrics-line" style={{ marginTop: '1.25rem' }}>
          {project.metrics}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.5rem' }}>
          <a
            href={project.links.live}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            Visit live / primary repo ↗
          </a>
          {project.links.github !== project.links.live ? (
            <a
              href={project.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              GitHub profile ↗
            </a>
          ) : null}
          {project.links.secondaryGithub ? (
            <a
              href={project.links.secondaryGithub}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              Java Swing v1 repo ↗
            </a>
          ) : null}
        </div>

        <div className="case-study-section" style={{ marginTop: '2.5rem' }}>
          <h2 className="section-heading">System architecture</h2>
          <p className="section-sub" style={{ marginBottom: '1.25rem' }}>
            Hover or focus any node in the pipeline to inspect its exact production responsibility.
          </p>
          <ArchitectureDiagram project={project} />
          <div className="tech-row" style={{ marginTop: '1rem' }}>
            {project.techTags.map((tag) => (
              <TechPopoverTag key={tag} tag={tag} meta={techMeta[tag]} />
            ))}
          </div>
        </div>

        <div className="case-study-section">
          <h2 className="section-heading">Problem</h2>
          <p className="section-sub">{project.caseStudy.problem}</p>
        </div>

        <div className="case-study-section">
          <h2 className="section-heading">Approach &amp; what I built</h2>
          <p className="section-sub">{project.caseStudy.approach}</p>
          <ul className="case-study-list">
            {project.caseStudy.whatIBuilt.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="case-study-section">
          <h2 className="section-heading">Hardest engineering challenge</h2>
          <p className="section-sub">{project.caseStudy.hardestChallenge}</p>
        </div>

        <div className="case-study-section">
          <h2 className="section-heading">Outcome &amp; retrospective</h2>
          <p className="section-sub">{project.caseStudy.whatILearned}</p>
          <p className="section-sub" style={{ marginTop: '0.75rem' }}>
            <strong style={{ color: 'var(--ink)' }}>Next iteration:</strong>{' '}
            {project.caseStudy.whatIdDoDifferently}
          </p>
        </div>

        {nextProject ? (
          <div
            className="case-study-section"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}
          >
            <div>
              <p style={{ margin: 0, fontFamily: 'var(--font-mono)', fontSize: '0.875rem', color: 'var(--ink-muted)' }}>
                Next case study
              </p>
              <p style={{ margin: '0.25rem 0 0', fontWeight: 700 }}>{nextProject.title}</p>
            </div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onSelectProject(nextProject.slug)}
            >
              Read {nextProject.title} →
            </button>
          </div>
        ) : null}
      </article>
    </ViewTransitionBoundary>
  );
};
