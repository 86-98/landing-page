import type {
  ProjectCategory,
  ProjectFormInput,
  ProjectItem,
  ValidationErrors,
  ValidationResult,
} from '../types/project';

export const STORAGE_KEY = 'project_index_directory_v1';

export const HERO_IMAGE_URL =
  '/src/assets/images/hero_directory_studio_1796669145784.jpg';

export const PROJECT_CATEGORIES: readonly ProjectCategory[] = [
  'Innovation',
  'People',
  'Learning',
  'Other',
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'public-innovation',
    title: 'Open Commons',
    purpose: 'Platform for innovation through public contribution',
    category: 'Innovation',
    description:
      'A shared workspace where citizens, builders, and researchers submit challenges, co-design open proposals, and refine solutions through transparent public contribution.',
    url: 'https://innovation.projectindex.example',
    imageUrl: '/src/assets/images/project_public_innovation_1796669146627.jpg',
    audience: 'Public contributors, civic planners, and open-source builders',
    highlights: [
      'Open challenge briefs with structured public proposals',
      'Peer feedback threads and transparent revision history',
      'Shared blueprint library for community-backed initiatives',
    ],
  },
  {
    id: 'people-identification',
    title: 'People Atlas',
    purpose: 'Platform for identifying people for different purposes',
    category: 'People',
    description:
      'A structured discovery directory built to identify collaborators, domain mentors, volunteers, and specialists matched to specific project needs and goals.',
    url: 'https://people.projectindex.example',
    imageUrl: '/src/assets/images/project_people_network_1796669147653.jpg',
    audience: 'Teams, organizers, mentors, and independent specialists',
    highlights: [
      'Purpose-driven filters by skill, availability, and domain',
      'Verified contribution profiles and clear collaboration roles',
      'Fast shortlisting for advisory, hiring, or volunteer outreach',
    ],
  },
  {
    id: 'learning-platform',
    title: 'Meridian Learn',
    purpose: 'Platform for learning',
    category: 'Learning',
    description:
      'A calm, guided learning hub offering modular study tracks, curated reading notes, hands-on exercises, and self-paced progress milestones.',
    url: 'https://learning.projectindex.example',
    imageUrl: '/src/assets/images/project_learning_platform_1796669148617.jpg',
    audience: 'Students, self-taught learners, and study cohorts',
    highlights: [
      'Curated multi-step curricula from foundational to advanced topics',
      'Interactive practice guides and downloadable reference sheets',
      'Focused reading view designed for distraction-free study',
    ],
  },
];

export function formatIndexNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}

export function normalizeAndValidateUrl(rawUrl: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Enter a project URL.' };
  }

  // Reject dangerous or non-http(s) explicit schemes
  const schemeMatch = trimmed.match(/^([a-zA-Z][a-zA-Z\d+\-.]*):/);
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase();
    if (scheme !== 'http' && scheme !== 'https') {
      return {
        valid: false,
        normalized: '',
        error: 'URL must start with https:// or http://.',
      };
    }
  }

  const candidate = schemeMatch ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (
      (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') ||
      !parsed.hostname ||
      !parsed.hostname.includes('.')
    ) {
      return {
        valid: false,
        normalized: '',
        error: 'Enter a valid web address such as https://example.org.',
      };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return {
      valid: false,
      normalized: '',
      error: 'Enter a valid web address such as https://example.org.',
    };
  }
}

export function validateProjectInput(input: ProjectFormInput): ValidationResult {
  const errors: ValidationErrors = {};

  if (!input.title.trim()) {
    errors.title = 'Project name is required.';
  } else if (input.title.trim().length > 80) {
    errors.title = 'Keep the project name under 80 characters.';
  }

  if (!input.purpose.trim()) {
    errors.purpose = 'Enter a short purpose statement for this platform.';
  } else if (input.purpose.trim().length > 140) {
    errors.purpose = 'Keep the purpose under 140 characters.';
  }

  const urlResult = normalizeAndValidateUrl(input.url);
  if (!urlResult.valid) {
    errors.url = urlResult.error;
  }

  if (!input.description.trim()) {
    errors.description = 'Add a brief description of what this project does.';
  } else if (input.description.trim().length > 420) {
    errors.description = 'Keep the description under 420 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    normalizedUrl: urlResult.normalized,
    errors,
  };
}

export function filterProjects(
  projects: readonly ProjectItem[],
  category: ProjectCategory | 'All',
  searchQuery: string
): ProjectItem[] {
  const query = searchQuery.trim().toLowerCase();

  return projects.filter((project) => {
    const matchesCategory = category === 'All' || project.category === category;
    if (!matchesCategory) {
      return false;
    }

    if (!query) {
      return true;
    }

    return (
      project.title.toLowerCase().includes(query) ||
      project.purpose.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query) ||
      project.category.toLowerCase().includes(query) ||
      project.url.toLowerCase().includes(query)
    );
  });
}

export function formatDisplayUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname === '/' ? '' : parsed.pathname;
    return `${parsed.host}${path}`;
  } catch {
    return url.replace(/^https?:\/\//i, '').replace(/\/$/, '');
  }
}

export function parseHighlights(highlightsText?: string): string[] {
  if (!highlightsText) {
    return [];
  }
  return highlightsText
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(0, 5);
}

export function createProjectItem(
  input: ProjectFormInput,
  normalizedUrl: string,
  id?: string
): ProjectItem {
  const highlights = parseHighlights(input.highlightsText);
  return {
    id:
      id ??
      `project-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title: input.title.trim(),
    purpose: input.purpose.trim(),
    category: input.category,
    description: input.description.trim(),
    url: normalizedUrl,
    audience: input.audience?.trim() || 'General public and project visitors',
    highlights:
      highlights.length > 0
        ? highlights
        : ['Direct web access from the central directory'],
  };
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateStandaloneHtml(projects: readonly ProjectItem[]): string {
  const cardsMarkup = projects
    .map((project, index) => {
      const idx = formatIndexNumber(index);
      const safeTitle = escapeHtml(project.title);
      const safePurpose = escapeHtml(project.purpose);
      const safeCategory = escapeHtml(project.category);
      const safeDescription = escapeHtml(project.description);
      const safeUrl = escapeHtml(project.url);
      const safeDisplayUrl = escapeHtml(formatDisplayUrl(project.url));

      return `      <article class="card">
        <p class="meta">${idx} &middot; ${safeCategory}</p>
        <h2>${safeTitle}</h2>
        <p class="purpose">${safePurpose}</p>
        <p class="desc">${safeDescription}</p>
        <div class="card-footer">
          <span class="url">${safeDisplayUrl}</span>
          <a class="link" href="${safeUrl}" target="_blank" rel="noopener noreferrer">Open Platform &#8599;</a>
        </div>
      </article>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Project Index — Platforms Directory</title>
    <style>
      :root {
        --bg: #fafafa;
        --surface: #ffffff;
        --ink: #111318;
        --muted: #525866;
        --border: #e5e7eb;
        --accent: #2563eb;
        --accent-hover: #1d4ed8;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background: var(--bg);
        color: var(--ink);
        line-height: 1.6;
      }
      .container {
        max-width: 1120px;
        margin: 0 auto;
        padding: 48px 24px 80px;
      }
      header {
        border-bottom: 1px solid var(--border);
        padding-bottom: 24px;
        margin-bottom: 40px;
      }
      .kicker {
        font-size: 13px;
        color: var(--muted);
        margin: 0 0 8px;
      }
      h1 {
        font-size: clamp(2rem, 4vw, 3rem);
        letter-spacing: -0.02em;
        margin: 0 0 12px;
      }
      .lead {
        font-size: 17px;
        color: var(--muted);
        max-width: 64ch;
        margin: 0;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 24px;
      }
      .card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 24px;
        display: flex;
        flex-direction: column;
      }
      .meta {
        font-size: 13px;
        color: var(--muted);
        margin: 0 0 10px;
      }
      .card h2 {
        font-size: 22px;
        margin: 0 0 6px;
        letter-spacing: -0.01em;
      }
      .purpose {
        font-size: 15px;
        font-weight: 500;
        color: var(--ink);
        margin: 0 0 12px;
      }
      .desc {
        font-size: 14px;
        color: var(--muted);
        margin: 0 0 24px;
        flex: 1;
      }
      .card-footer {
        border-top: 1px solid var(--border);
        padding-top: 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .url {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 12px;
        color: var(--muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .link {
        color: var(--accent);
        text-decoration: none;
        font-size: 14px;
        font-weight: 600;
        white-space: nowrap;
      }
      .link:hover {
        color: var(--accent-hover);
        text-decoration: underline;
      }
      footer {
        margin-top: 56px;
        padding-top: 24px;
        border-top: 1px solid var(--border);
        font-size: 13px;
        color: var(--muted);
      }
    </style>
  </head>
  <body>
    <main class="container">
      <header>
        <p class="kicker">Project Index &middot; ${projects.length} Platforms</p>
        <h1>Projects Directory</h1>
        <p class="lead">Direct links to platforms for innovation through public contribution, identifying people for different purposes, and learning.</p>
      </header>
      <section class="grid" aria-label="Projects list">
${cardsMarkup}
      </section>
      <footer>
        Exported as a standalone single-page HTML directory.
      </footer>
    </main>
  </body>
</html>
`;
}
