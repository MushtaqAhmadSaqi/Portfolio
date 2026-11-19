import React, { useEffect, useState } from 'react';
import type {
  ProjectCategory,
  ProjectItem,
  SummaryPerspective,
  TechTooltipMeta,
} from '../types';
import { detectOnDeviceAI, getProjectPerspectiveSummary } from '../utils/onDeviceAI';
import { ViewTransitionBoundary, runViewTransition } from '../utils/viewTransition';
import { TechPopoverTag } from './TechPopoverTag';
import { ArchitectureDiagram } from './ArchitectureDiagram';

interface SelectedWorkProps {
  projects: ProjectItem[];
  techMeta: Record<string, TechTooltipMeta>;
  activeCategory: ProjectCategory;
  onChangeCategory: (cat: ProjectCategory) => void;
  onQuickView: (project: ProjectItem) => void;
  onOpenCaseStudy: (slug: string) => void;
}

const CATEGORIES: { value: ProjectCategory; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'WEB', label: 'Web' },
  { value: 'AI', label: 'AI' },
  { value: 'SYSTEMS', label: 'Systems' },
];

export const SelectedWork: React.FC<SelectedWorkProps> = ({
  projects,
  techMeta,
  activeCategory,
  onChangeCategory,
  onQuickView,
  onOpenCaseStudy,
}) => {
  const [perspective, setPerspective] = useState<SummaryPerspective>('engineer');
  const [summaries, setSummaries] = useState<
    Record<string, { text: string; engine: 'on-device-ai' | 'static-fallback' }>
  >({});
  const [hasOnDeviceAi] = useState<boolean>(() => detectOnDeviceAI());

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const results = await Promise.all(
        projects.map(async (p) => {
          const res = await getProjectPerspectiveSummary(p, perspective);
          return [p.slug, res] as const;
        })
      );
      if (!cancelled) {
        setSummaries(Object.fromEntries(results));
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [projects, perspective]);

  const visibleProjects =
    activeCategory === 'ALL'
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  const handleCategorySelect = (cat: ProjectCategory) => {
    runViewTransition(() => onChangeCategory(cat), ['filter-projects']);
  };

  return (
    <section
      id="work"
      className="band scroll-chapter"
      data-xray-label="WORK // @container · subgrid · :has()"
    >
      <div className="container">
        <div className="band-header">
          <div>
            <h2 className="section-heading">Selected engineering work</h2>
            <p className="section-sub">
              Shipped student platforms, AI guardrails, and backend systems built from scratch.
              Hover or focus any stack token for its production role.
            </p>
          </div>
        </div>

        <div className="work-toolbar">
          <div className="segmented-control" role="tablist" aria-label="Filter projects by domain">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                type="button"
                role="tab"
                className="segmented-option"
                aria-selected={activeCategory === cat.value}
                onClick={() => handleCategorySelect(cat.value)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div
            className="segmented-control"
            role="group"
            aria-label="Project summary perspective"
          >
            <button
              type="button"
              className="segmented-option"
              aria-pressed={perspective === 'recruiter'}
              onClick={() => setPerspective('recruiter')}
            >
              Recruiter TL;DR
            </button>
            <button
              type="button"
              className="segmented-option"
              aria-pressed={perspective === 'engineer'}
              onClick={() => setPerspective('engineer')}
            >
              Engineer deep-dive
            </button>
          </div>
        </div>

        <div className="project-grid project-grid--subgrid">
          {visibleProjects.map((project) => {
            const summaryEntry = summaries[project.slug];
            const summaryText =
              summaryEntry?.text ??
              (perspective === 'recruiter'
                ? project.caseStudy.recruiterTldr
                : project.caseStudy.engineerDeepDive);

            return (
              <ViewTransitionBoundary key={project.slug}>
                <article
                  className={`project-card${project.featured && activeCategory === 'ALL' ? ' project-card--featured' : ''}`}
                >
                  <div className="project-meta-line">
                    <span>
                      {project.role} · {project.period}
                    </span>
                    <span>{project.status}</span>
                  </div>

                  <ViewTransitionBoundary
                    name={`project-title-${project.slug}`}
                    share="morph"
                    default="none"
                  >
                    <div>
                      <h3 className="project-title">{project.title}</h3>
                      <p className="project-subtitle">{project.subtitle}</p>
                    </div>
                  </ViewTransitionBoundary>

                  <div className="project-card-body-split">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <p className="project-metrics-line">{project.metrics}</p>

                      <div className="project-summary-box">
                        <div className="project-summary-meta">
                          <span>
                            {perspective === 'recruiter'
                              ? 'Recruiter summary'
                              : 'Architecture summary'}
                          </span>
                          <span>
                            {hasOnDeviceAi && summaryEntry?.engine === 'on-device-ai'
                              ? 'On-device AI'
                              : 'Verified static'}
                          </span>
                        </div>
                        <p style={{ margin: 0 }}>{summaryText}</p>
                      </div>
                    </div>

                    {project.featured && activeCategory === 'ALL' ? (
                      <ArchitectureDiagram project={project} />
                    ) : null}
                  </div>

                  <div className="tech-row" aria-label={`${project.title} stack`}>
                    {project.techTags.map((tag) => (
                      <TechPopoverTag key={tag} tag={tag} meta={techMeta[tag]} />
                    ))}
                  </div>

                  <div className="project-card-footer">
                    <div className="project-card-actions">
                      <button
                        type="button"
                        className="text-action"
                        onClick={() => onOpenCaseStudy(project.slug)}
                      >
                        Read case study →
                      </button>
                      <button
                        type="button"
                        className="text-action"
                        onClick={() => onQuickView(project)}
                      >
                        Quick view drawer
                      </button>
                    </div>

                    <div className="project-card-actions">
                      <a
                        href={project.links.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-action"
                      >
                        Live / Repo ↗
                      </a>
                    </div>
                  </div>
                </article>
              </ViewTransitionBoundary>
            );
          })}
        </div>
      </div>
    </section>
  );
};
