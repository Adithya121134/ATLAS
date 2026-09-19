import React, { useState } from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { ProjectEntry } from '../../types/employee';
import { Surface, SectionHeader, EmptyState } from '../common/Primitives';
import { Plus, Trash2, Edit2, FolderGit2, X } from 'lucide-react';

export function ProjectsSection() {
  const { profile, addProject, updateProject, deleteProject } = useEmployee();

  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [draft, setDraft] = useState<Omit<ProjectEntry, 'id'>>({
    projectName: '',
    description: '',
    employeeContribution: '',
    technologies: [],
    outcomeAchievement: '',
  });
  const [techInput, setTechInput] = useState('');

  const handleStartAdd = () => {
    setDraft({
      projectName: '',
      description: '',
      employeeContribution: '',
      technologies: [],
      outcomeAchievement: '',
    });
    setTechInput('');
    setIsAddingNew(true);
    setEditingId(null);
  };

  const handleStartEdit = (proj: ProjectEntry) => {
    setDraft({
      projectName: proj.projectName,
      description: proj.description,
      employeeContribution: proj.employeeContribution,
      technologies: [...proj.technologies],
      outcomeAchievement: proj.outcomeAchievement,
    });
    setTechInput(proj.technologies.join(', '));
    setEditingId(proj.id);
    setIsAddingNew(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.projectName.trim()) return;

    const parsedTech = techInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      ...draft,
      technologies: parsedTech,
    };

    if (editingId) {
      updateProject(editingId, payload);
      setEditingId(null);
    } else if (isAddingNew) {
      addProject(payload);
      setIsAddingNew(false);
    }
  };

  return (
    <section id="section-projects" className="space-y-4">
      <SectionHeader
        title="Project Deliverables"
        count={profile.projects.length}
        action={
          !isAddingNew && (
            <button
              type="button"
              onClick={handleStartAdd}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add project</span>
            </button>
          )
        }
      />

      {/* Inline Form */}
      {(isAddingNew || editingId) && (
        <Surface className="p-5 border-zinc-300">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
              <span className="text-xs font-bold text-zinc-900">
                {editingId ? 'Edit Project' : 'Add Project Deliverable'}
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

            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Project Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Distributed Fraud Detection Engine"
                value={draft.projectName}
                onChange={(e) => setDraft({ ...draft, projectName: e.target.value })}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Architecture & Description</label>
              <textarea
                rows={2}
                placeholder="What system was delivered, architectural goals, operational requirements..."
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Your Direct Contribution</label>
              <textarea
                rows={2}
                placeholder="Specific modules, microservices, algorithms, or infrastructure you engineered..."
                value={draft.employeeContribution}
                onChange={(e) => setDraft({ ...draft, employeeContribution: e.target.value })}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Technologies & Tools (comma-separated)</label>
              <input
                type="text"
                placeholder="e.g. Java, Apache Flink, Redis, Kafka, Docker"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Measurable Outcome / Achievement</label>
              <input
                type="text"
                placeholder="e.g. Scaled event stream ingestion to 120,000 tx/sec with p99 latency < 25ms"
                value={draft.outcomeAchievement}
                onChange={(e) => setDraft({ ...draft, outcomeAchievement: e.target.value })}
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
                {editingId ? 'Save changes' : 'Add project'}
              </button>
            </div>
          </form>
        </Surface>
      )}

      {/* Editorial Rows */}
      {profile.projects.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title="No project deliverables logged"
          description="Projects represent practical application evidence, linking technologies to concrete production deliverables."
          action={
            <button
              type="button"
              onClick={handleStartAdd}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Add first project
            </button>
          }
        />
      ) : (
        <Surface className="divide-y divide-zinc-100">
          {profile.projects.map((proj) => (
            <article
              key={proj.id}
              className="p-4 sm:p-5 hover:bg-zinc-50/40 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-2 min-w-0 max-w-3xl">
                <div>
                  <h3 className="text-sm font-bold tracking-tight text-zinc-900">
                    {proj.projectName}
                  </h3>
                  {proj.description && (
                    <p className="text-xs text-zinc-600 leading-relaxed pt-1">
                      {proj.description}
                    </p>
                  )}
                </div>

                {proj.employeeContribution && (
                  <div className="text-xs text-zinc-700 bg-zinc-50 p-2.5 rounded-lg border border-zinc-200/60 space-y-0.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block font-mono">
                      Personal Contribution
                    </span>
                    <p className="leading-relaxed">{proj.employeeContribution}</p>
                  </div>
                )}

                {proj.technologies.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {proj.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200/60"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {proj.outcomeAchievement && (
                  <div className="pt-1 text-xs border-l-2 border-zinc-300 pl-3 text-zinc-700 font-medium">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block font-mono">
                      Outcome / Evidence
                    </span>
                    {proj.outcomeAchievement}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 self-start">
                <button
                  type="button"
                  onClick={() => handleStartEdit(proj)}
                  className="px-2.5 py-1 text-xs text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteProject(proj.id)}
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
