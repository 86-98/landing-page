import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type {
  ProjectCategory,
  ProjectFormInput,
  ProjectItem,
  ValidationErrors,
} from '../types/project';
import { PROJECT_CATEGORIES, validateProjectInput } from '../utils/projects';

interface ProjectFormModalProps {
  isOpen: boolean;
  editingProject: ProjectItem | null;
  onClose: () => void;
  onSave: (input: ProjectFormInput, normalizedUrl: string, existingId?: string) => void;
}

const EMPTY_FORM: ProjectFormInput = {
  title: '',
  purpose: '',
  category: 'Innovation',
  description: '',
  url: '',
  audience: '',
  highlightsText: '',
};

export function ProjectFormModal({
  isOpen,
  editingProject,
  onClose,
  onSave,
}: ProjectFormModalProps) {
  const [form, setForm] = useState<ProjectFormInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingProject) {
      setForm({
        title: editingProject.title,
        purpose: editingProject.purpose,
        category: editingProject.category,
        description: editingProject.description,
        url: editingProject.url,
        audience: editingProject.audience,
        highlightsText: editingProject.highlights.join('\n'),
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [isOpen, editingProject]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateProjectInput(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    onSave(form, validation.normalizedUrl, editingProject?.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/55 p-4 sm:p-6 backdrop-blur-[2px]"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-form-title"
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="project-form-title"
              className="font-display text-2xl font-semibold tracking-tight text-[#111318]"
            >
              {editingProject ? 'Edit Project Link' : 'Add New Project'}
            </h2>
            <p className="mt-1 text-sm text-[#525866]">
              {editingProject
                ? 'Update the destination URL or summary for this platform.'
                : 'Add another platform link to your single-page directory.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project form"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#525866] hover:bg-[#F3F4F6] hover:text-[#111318] transition-colors cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="project-title"
              className="block text-sm font-medium text-[#111318]"
            >
              Project Name
            </label>
            <input
              id="project-title"
              name="title"
              type="text"
              required
              value={form.title}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, title: event.target.value }));
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g., Civic Lab"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'project-title-error' : undefined}
              className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111318] placeholder:text-[#9CA3AF] focus:border-[#2563EB] focus:outline-none"
            />
            {errors.title && (
              <p id="project-title-error" role="alert" className="mt-1.5 text-xs text-[#B91C1C]">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="project-purpose"
              className="block text-sm font-medium text-[#111318]"
            >
              Purpose
            </label>
            <input
              id="project-purpose"
              name="purpose"
              type="text"
              required
              value={form.purpose}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, purpose: event.target.value }));
                if (errors.purpose) setErrors((prev) => ({ ...prev, purpose: undefined }));
              }}
              placeholder="e.g., Platform for community research and open datasets"
              aria-invalid={Boolean(errors.purpose)}
              aria-describedby={errors.purpose ? 'project-purpose-error' : undefined}
              className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111318] placeholder:text-[#9CA3AF] focus:border-[#2563EB] focus:outline-none"
            />
            {errors.purpose && (
              <p id="project-purpose-error" role="alert" className="mt-1.5 text-xs text-[#B91C1C]">
                {errors.purpose}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="project-category"
                className="block text-sm font-medium text-[#111318]"
              >
                Category
              </label>
              <select
                id="project-category"
                name="category"
                value={form.category}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    category: event.target.value as ProjectCategory,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111318] focus:border-[#2563EB] focus:outline-none"
              >
                {PROJECT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="project-url"
                className="block text-sm font-medium text-[#111318]"
              >
                Project URL
              </label>
              <input
                id="project-url"
                name="url"
                type="url"
                required
                value={form.url}
                onChange={(event) => {
                  setForm((prev) => ({ ...prev, url: event.target.value }));
                  if (errors.url) setErrors((prev) => ({ ...prev, url: undefined }));
                }}
                placeholder="https://example.org"
                aria-invalid={Boolean(errors.url)}
                aria-describedby={errors.url ? 'project-url-error' : undefined}
                className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 font-mono text-sm text-[#111318] placeholder:font-sans placeholder:text-[#9CA3AF] focus:border-[#2563EB] focus:outline-none"
              />
              {errors.url && (
                <p id="project-url-error" role="alert" className="mt-1.5 text-xs text-[#B91C1C]">
                  {errors.url}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="project-description"
              className="block text-sm font-medium text-[#111318]"
            >
              Description
            </label>
            <textarea
              id="project-description"
              name="description"
              rows={3}
              required
              value={form.description}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, description: event.target.value }));
                if (errors.description)
                  setErrors((prev) => ({ ...prev, description: undefined }));
              }}
              placeholder="Briefly explain what visitors can do on this platform."
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'project-description-error' : undefined}
              className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111318] placeholder:text-[#9CA3AF] focus:border-[#2563EB] focus:outline-none"
            />
            {errors.description && (
              <p
                id="project-description-error"
                role="alert"
                className="mt-1.5 text-xs text-[#B91C1C]"
              >
                {errors.description}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="project-audience"
              className="block text-sm font-medium text-[#111318]"
            >
              Intended Audience <span className="font-normal text-[#6B7280]">(optional)</span>
            </label>
            <input
              id="project-audience"
              name="audience"
              type="text"
              value={form.audience ?? ''}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, audience: event.target.value }))
              }
              placeholder="e.g., Contributors, mentors, and students"
              className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111318] placeholder:text-[#9CA3AF] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-lg px-4 py-2 text-sm font-medium text-[#525866] hover:bg-[#F3F4F6] hover:text-[#111318] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer"
            >
              {editingProject ? 'Save Changes' : 'Save Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
