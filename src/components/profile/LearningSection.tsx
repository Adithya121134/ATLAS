import React, { useState } from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { LearningEntry } from '../../types/employee';
import { Surface, SectionHeader, EmptyState } from '../common/Primitives';
import { Plus, Trash2, Edit2, BookOpen, X } from 'lucide-react';

export function LearningSection() {
  const { profile, addLearning, updateLearning, deleteLearning } = useEmployee();

  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [draft, setDraft] = useState<Omit<LearningEntry, 'id'>>({
    courseName: '',
    provider: '',
    topicsCovered: [],
    completionDate: '',
  });
  const [topicInput, setTopicInput] = useState('');

  const handleStartAdd = () => {
    setDraft({
      courseName: '',
      provider: '',
      topicsCovered: [],
      completionDate: '',
    });
    setTopicInput('');
    setIsAddingNew(true);
    setEditingId(null);
  };

  const handleStartEdit = (item: LearningEntry) => {
    setDraft({
      courseName: item.courseName,
      provider: item.provider,
      topicsCovered: [...item.topicsCovered],
      completionDate: item.completionDate,
    });
    setTopicInput(item.topicsCovered.join(', '));
    setEditingId(item.id);
    setIsAddingNew(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.courseName.trim()) return;

    let finalTopics = [...draft.topicsCovered];
    if (topicInput.trim()) {
      finalTopics = topicInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    }

    const payload = {
      ...draft,
      topicsCovered: finalTopics,
    };

    if (editingId) {
      updateLearning(editingId, payload);
      setEditingId(null);
    } else if (isAddingNew) {
      addLearning(payload);
      setIsAddingNew(false);
    }
  };

  return (
    <section id="section-learning" className="space-y-4">
      <SectionHeader
        title="Learning & Coursework"
        count={profile.learning.length}
        action={
          !isAddingNew && (
            <button
              type="button"
              onClick={handleStartAdd}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add course</span>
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
                {editingId ? 'Edit Coursework' : 'Add Coursework / Training'}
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
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Course / Curriculum Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Java Fundamentals & Distributed Systems"
                  value={draft.courseName}
                  onChange={(e) => setDraft({ ...draft, courseName: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Provider / Platform</label>
                <input
                  type="text"
                  placeholder="e.g. Coursera, Internal Enterprise Academy"
                  value={draft.provider}
                  onChange={(e) => setDraft({ ...draft, provider: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Completion Date</label>
                <input
                  type="text"
                  placeholder="e.g. Nov 2025"
                  value={draft.completionDate}
                  onChange={(e) => setDraft({ ...draft, completionDate: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Topics & Concepts (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. JVM internals, Concurrency, Garbage Collection"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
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
                {editingId ? 'Save changes' : 'Add learning'}
              </button>
            </div>
          </form>
        </Surface>
      )}

      {/* Editorial Rows */}
      {profile.learning.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No completed learning logged"
          description="Completed coursework forms the foundational knowledge layer that can be verified in the Validation Lab."
          action={
            <button
              type="button"
              onClick={handleStartAdd}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Add first course
            </button>
          }
        />
      ) : (
        <Surface className="divide-y divide-zinc-100">
          {profile.learning.map((item) => (
            <article
              key={item.id}
              className="p-4 sm:p-5 hover:bg-zinc-50/40 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0 max-w-3xl">
                <div>
                  <h3 className="text-sm font-bold tracking-tight text-zinc-900">
                    {item.courseName}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium pt-0.5">
                    <span className="text-zinc-900 font-semibold">{item.provider || 'Enterprise Academy'}</span>
                    {item.completionDate && (
                      <>
                        <span>&bull;</span>
                        <span className="font-mono text-[11px] text-zinc-400">{item.completionDate}</span>
                      </>
                    )}
                  </div>
                </div>

                {item.topicsCovered.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {item.topicsCovered.map((topic) => (
                      <span
                        key={topic}
                        className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200/60"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 self-start">
                <button
                  type="button"
                  onClick={() => handleStartEdit(item)}
                  className="px-2.5 py-1 text-xs text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteLearning(item.id)}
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
