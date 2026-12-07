export type ProjectCategory = 'Innovation' | 'People' | 'Learning' | 'Other';

export interface ProjectItem {
  id: string;
  title: string;
  purpose: string;
  category: ProjectCategory;
  description: string;
  url: string;
  imageUrl?: string;
  highlights: string[];
  audience: string;
}

export interface ProjectFormInput {
  title: string;
  purpose: string;
  category: ProjectCategory;
  description: string;
  url: string;
  audience?: string;
  highlightsText?: string;
}

export interface ValidationErrors {
  title?: string;
  purpose?: string;
  url?: string;
  description?: string;
}

export interface ValidationResult {
  valid: boolean;
  normalizedUrl: string;
  errors: ValidationErrors;
}
