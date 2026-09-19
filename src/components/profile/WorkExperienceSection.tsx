import React, { useState } from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { WorkExperienceEntry } from '../../types/employee';
import { Surface, SectionHeader, EmptyState, PillBadge } from '../common/Primitives';
import { Plus, Trash2, Edit2, Briefcase, Calendar, Check, X } from 'lucide-react';

export function WorkExperienceSection() {
  const { profile, addWorkExperience, updateWorkExperience, deleteWorkExperience } = useEmployee();

  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Draft state for new or edit
  const [draft, setDraft] = useState<Omit<WorkExperienceEntry, 'id'>>({
    company: '',
    role: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    responsibilities: '',
    achievements: '',
    technologies: [],
  });
  const [techInput, setTechInput] = useState('');

  const handleStartAdd = () => {
    setDraft({
      company: '',
      role: '',
      startDate: '',
      endDate: '',
      isCurrent: false,
      responsibilities: '',
      achievements: '',
      technologies: [],
    });
    setTechInput('');
    setIsAddingNew(true);
    setEditingId(null);
  };

  const handleStartEdit = (entry: WorkExperienceEntry) => {
    setDraft({
      company: entry.company,
      role: entry.role,
      startDate: entry.startDate,
      endDate: entry.endDate,
      isCurrent: entry.isCurrent,
      responsibilities: entry.responsibilities,
      achievements: entry.achievements,
      technologies: [...entry.technologies],
    });
    setTechInput(entry.technologies.join(', '));
    setEditingId(entry.id);
    setIsAddingNew(false);
  };

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.role.trim() || !draft.company.trim()) return;

    const parsedTech = techInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      ...draft,
      technologies: parsedTech,
    };

    if (editingId) {
      updateWorkExperience(editingId, payload);
      setEditingId(null);
    } else if (isAddingNew) {
      addWorkExperience(payload);
      setIsAddingNew(false);
    }
  };

  return (
    <section id="section-experience" className="space-y-4">
      <SectionHeader
        title="Work Experience"
        count={profile.workExperience.length}
        action={
          !isAddingNew && (
            <button
              type="button"
              onClick={handleStartAdd}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add role</span>
            </button>
          )
        }
      />

      {/* Inline Add / Edit Form */}
      {(isAddingNew || editingId) && (
        <Surface className="p-5 border-zinc-300">
          <form onSubmit={handleSaveDraft} className="space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
              <span className="text-xs font-bold text-zinc-900">
                {editingId ? 'Edit Experience' : 'Add Professional Experience'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsAddingNew(false);
                  setEditingId(null);
                }}
                className="text-zinc-400 hover:text-zinc-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Role Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Software Engineer"
                  value={draft.role}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Company / Organization *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Enterprise Systems Corp"
                  value={draft.company}
                  onChange={(e) => setDraft({ ...draft, company: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Start Date</label>
                <input
                  type="text"
                  placeholder="e.g. 2022"
                  value={draft.startDate}
                  onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">End Date</label>
                <input
                  type="text"
                  placeholder="e.g. Present"
                  disabled={draft.isCurrent}
                  value={draft.endDate}
                  onChange={(e) => setDraft({ ...draft, endDate: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none disabled:opacity-50"
                />
              </div>
              <div className="flex items-center gap-2 pb-2">
                <input
                  type="checkbox"
                  id="isCurrentRole"
                  checked={draft.isCurrent}
                  onChange={(e) => setDraft({ ...draft, isCurrent: e.target.checked, endDate: e.target.checked ? 'Present' : '' })}
                  className="rounded border-zinc-300 text-zinc-900 focus:ring-0"
                />
                <label htmlFor="isCurrentRole" className="text-xs text-zinc-600 select-none">
                  Current role
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Technologies & Tools (comma-separated)</label>
              <input
                type="text"
                placeholder="e.g. Java, Spring Boot, PostgreSQL, Kafka, Kubernetes"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Key Responsibilities</label>
              <textarea
                rows={2}
                placeholder="Core scope, architecture responsibilities, systems owned..."
                value={draft.responsibilities}
                onChange={(e) => setDraft({ ...draft, responsibilities: e.target.value })}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Measurable Achievements / Evidence</label>
              <textarea
                rows={2}
                placeholder="e.g. Reduced distributed query latency by 42% across payment pipelines..."
                value={draft.achievements}
                onChange={(e) => setDraft({ ...draft, achievements: e.target.value })}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => {
                  setIsAddingNew(false);
                  setEditingId(null);
                }}
                className="px-3 py-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg cursor-pointer"
              >
                {editingId ? 'Save changes' : 'Add experience'}
              </button>
            </div>
          </form>
        </Surface>
      )}

      {/* Editorial Style Rows */}
      {profile.workExperience.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No work experience documented"
          description="Document your roles, technical responsibilities, and achievements to establish capability evidence."
          action={
            <button
              type="button"
              onClick={handleStartAdd}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Add first role
            </button>
          }
        />
      ) : (
        <Surface className="divide-y divide-zinc-100">
          {profile.workExperience.map((entry) => (
            <article
              key={entry.id}
              className="p-4 sm:p-5 hover:bg-zinc-50/40 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-2 min-w-0 max-w-3xl">
                <div>
                  <h3 className="text-sm font-bold tracking-tight text-zinc-900 uppercase">
                    {entry.role}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium pt-0.5">
                    <span className="text-zinc-900 font-semibold">{entry.company}</span>
                    <span>&bull;</span>
                    <span className="font-mono text-[11px] text-zinc-400">
                      {entry.startDate} — {entry.isCurrent ? 'Present' : entry.endDate || 'Present'}
                    </span>
                  </div>
                </div>

                {entry.responsibilities && (
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    {entry.responsibilities}
                  </p>
                )}

                {entry.technologies.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {entry.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200/60"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {entry.achievements && (
                  <div className="pt-2 text-xs border-l-2 border-zinc-300 pl-3 text-zinc-700 font-medium">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block font-mono">
                      Achievement
                    </span>
                    {entry.achievements}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 self-start">
                <button
                  type="button"
                  onClick={() => handleStartEdit(entry)}
                  className="px-2.5 py-1 text-xs text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteWorkExperience(entry.id)}
                  className="px-2.5 py-1 text-xs text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </Surface>
      )}
    </section>
  );
}
