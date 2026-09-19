import React, { useState } from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { LearningActivityEntry, LearningActivityType } from '../../types/employee';
import { Surface, SectionHeader, EmptyState, PillBadge } from '../common/Primitives';
import { Plus, Trash2, Edit2, Zap, X } from 'lucide-react';

export function LearningActivitiesSection() {
  const { profile, addLearningActivity, updateLearningActivity, deleteLearningActivity } =
    useEmployee();

  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [draft, setDraft] = useState<Omit<LearningActivityEntry, 'id'>>({
    type: 'hackathon',
    title: '',
    providerOrPlatform: '',
    description: '',
    dateOrPeriod: '',
    technologiesOrSkills: [],
  });
  const [skillInput, setSkillInput] = useState('');

  const activityTypeLabels: Record<LearningActivityType, string> = {
    workshop: 'Workshop',
    training: 'Internal Training',
    self_learning: 'Self-Learning',
    hackathon: 'Hackathon',
    other: 'Technical Activity',
  };

  const handleStartAdd = () => {
    setDraft({
      type: 'hackathon',
      title: '',
      providerOrPlatform: '',
      description: '',
      dateOrPeriod: '',
      technologiesOrSkills: [],
    });
    setSkillInput('');
    setIsAddingNew(true);
    setEditingId(null);
  };

  const handleStartEdit = (act: LearningActivityEntry) => {
    setDraft({
      type: act.type,
      title: act.title,
      providerOrPlatform: act.providerOrPlatform || '',
      description: act.description,
      dateOrPeriod: act.dateOrPeriod,
      technologiesOrSkills: [...act.technologiesOrSkills],
    });
    setSkillInput(act.technologiesOrSkills.join(', '));
    setEditingId(act.id);
    setIsAddingNew(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;

    let finalSkills = [...draft.technologiesOrSkills];
    if (skillInput.trim()) {
      finalSkills = skillInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }

    const payload = {
      ...draft,
      technologiesOrSkills: finalSkills,
    };

    if (editingId) {
      updateLearningActivity(editingId, payload);
      setEditingId(null);
    } else if (isAddingNew) {
      addLearningActivity(payload);
      setIsAddingNew(false);
    }
  };

  return (
    <section id="section-activities" className="space-y-4">
      <SectionHeader
        title="Technical Learning Activities"
        count={profile.learningActivities.length}
        action={
          !isAddingNew && (
            <button
              type="button"
              onClick={handleStartAdd}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add activity</span>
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
                {editingId ? 'Edit Activity' : 'Add Technical Activity'}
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
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Activity Type</label>
                <select
                  value={draft.type}
                  onChange={(e) => setDraft({ ...draft, type: e.target.value as LearningActivityType })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                >
                  <option value="hackathon">Hackathon</option>
                  <option value="workshop">Workshop</option>
                  <option value="training">Internal Training</option>
                  <option value="self_learning">Self-Learning / Lab</option>
                  <option value="other">Other Activity</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Title / Event Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AI Systems Hackathon"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Host / Organization</label>
                <input
                  type="text"
                  placeholder="e.g. Engineering Chapter, AWS Summit"
                  value={draft.providerOrPlatform}
                  onChange={(e) => setDraft({ ...draft, providerOrPlatform: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Date / Period</label>
                <input
                  type="text"
                  placeholder="e.g. Q3 2025"
                  value={draft.dateOrPeriod}
                  onChange={(e) => setDraft({ ...draft, dateOrPeriod: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Description & Key Learnings</label>
              <textarea
                rows={2}
                placeholder="What was constructed, problem solved, insights gained..."
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Skills & Technologies (comma-separated)</label>
              <input
                type="text"
                placeholder="e.g. RAG, Vector Embeddings, LangChain, FastAPI"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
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
                {editingId ? 'Save changes' : 'Add activity'}
              </button>
            </div>
          </form>
        </Surface>
      )}

      {/* Editorial Rows */}
      {profile.learningActivities.length === 0 ? (
        <EmptyState
          icon={Zap}
          title="No technical activities logged"
          description="Workshops, hackathons, and self-directed labs provide complementary evidence of active learning and curiosity."
          action={
            <button
              type="button"
              onClick={handleStartAdd}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Add first activity
            </button>
          }
        />
      ) : (
        <Surface className="divide-y divide-zinc-100">
          {profile.learningActivities.map((act) => (
            <article
              key={act.id}
              className="p-4 sm:p-5 hover:bg-zinc-50/40 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0 max-w-3xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-bold tracking-tight text-zinc-900">
                    {act.title}
                  </h3>
                  <PillBadge
                    label={activityTypeLabels[act.type] || act.type}
                    variant="neutral"
                    size="sm"
                  />
                </div>

                <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
                  {act.providerOrPlatform && (
                    <span className="text-zinc-900 font-semibold">{act.providerOrPlatform}</span>
                  )}
                  {act.dateOrPeriod && (
                    <>
                      <span>&bull;</span>
                      <span className="font-mono text-[11px] text-zinc-400">{act.dateOrPeriod}</span>
                    </>
                  )}
                </div>

                {act.description && (
                  <p className="text-xs text-zinc-600 leading-relaxed pt-0.5">
                    {act.description}
                  </p>
                )}

                {act.technologiesOrSkills.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {act.technologiesOrSkills.map((tech) => (
                      <span
                        key={tech}
                        className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200/60"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 self-start">
                <button
                  type="button"
                  onClick={() => handleStartEdit(act)}
                  className="px-2.5 py-1 text-xs text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteLearningActivity(act.id)}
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
