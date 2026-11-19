import type { ProjectItem, SummaryPerspective } from '../types';

interface BuiltInSummarizer {
  summarize: (input: string, options?: { context?: string }) => Promise<string>;
  destroy?: () => void;
}

interface SummarizerConstructor {
  availability?: () => Promise<string>;
  create: (options?: {
    type?: 'tl;dr' | 'key-points' | 'teaser' | 'headline';
    format?: 'plain-text' | 'markdown';
    length?: 'short' | 'medium' | 'long';
  }) => Promise<BuiltInSummarizer>;
}

interface WindowWithAI extends Window {
  Summarizer?: SummarizerConstructor;
  ai?: {
    summarizer?: SummarizerConstructor;
  };
}

export function detectOnDeviceAI(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as WindowWithAI;
  return Boolean(w.Summarizer || w.ai?.summarizer);
}

const summaryCache = new Map<string, string>();

/**
 * Generates a Recruiter TL;DR or Engineer Deep-Dive summary using Chrome's
 * Built-in On-Device Summarizer API when available, with a zero-error static
 * fallback grounded 100% in Mushtaq Ahmad's real case study content.
 */
export async function getProjectPerspectiveSummary(
  project: ProjectItem,
  perspective: SummaryPerspective
): Promise<{ text: string; engine: 'on-device-ai' | 'static-fallback' }> {
  const cacheKey = `${project.slug}:${perspective}`;
  const cached = summaryCache.get(cacheKey);
  if (cached) {
    return { text: cached, engine: detectOnDeviceAI() ? 'on-device-ai' : 'static-fallback' };
  }

  const staticFallback =
    perspective === 'recruiter'
      ? project.caseStudy.recruiterTldr
      : project.caseStudy.engineerDeepDive;

  if (!detectOnDeviceAI()) {
    return { text: staticFallback, engine: 'static-fallback' };
  }

  try {
    const w = window as WindowWithAI;
    const api = w.Summarizer ?? w.ai?.summarizer;
    if (!api) return { text: staticFallback, engine: 'static-fallback' };

    if (typeof api.availability === 'function') {
      const status = await api.availability();
      if (status === 'no' || status === 'unavailable') {
        return { text: staticFallback, engine: 'static-fallback' };
      }
    }

    const summarizer = await api.create({
      type: perspective === 'recruiter' ? 'tl;dr' : 'key-points',
      format: 'plain-text',
      length: 'short',
    });

    const sourceText = [
      `${project.title} (${project.role}, ${project.period}).`,
      `Metrics: ${project.metrics}.`,
      `Stack: ${project.techTags.join(', ')}.`,
      `Problem: ${project.caseStudy.problem}`,
      `Built: ${project.caseStudy.whatIBuilt.join(' ')}`,
      `Hardest challenge: ${project.caseStudy.hardestChallenge}`,
    ].join('\n');

    const context =
      perspective === 'recruiter'
        ? 'Summarize impact, scope, and shipped outcomes concisely for a technical recruiter in 2 sentences.'
        : 'Summarize architecture, data layer, state management, and hardest engineering constraints for a senior engineer in 2 sentences.';

    const output = await summarizer.summarize(sourceText, { context });
    summarizer.destroy?.();

    const cleaned = output.trim();
    if (cleaned.length > 24) {
      summaryCache.set(cacheKey, cleaned);
      return { text: cleaned, engine: 'on-device-ai' };
    }
  } catch {
    // Fall through cleanly to zero-error static fallback
  }

  return { text: staticFallback, engine: 'static-fallback' };
}
