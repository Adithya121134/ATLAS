import React, { useState } from 'react';
import { useHR } from '../../../context/HRContext';
import { useEmployee } from '../../../context/EmployeeContext';
import { Surface, PillBadge } from '../../common/Primitives';
import {
  ArrowLeft,
  Plus,
  X,
  CheckCircle2,
  Briefcase,
  Layers,
  Sparkles,
} from 'lucide-react';

export function CreateRoleView() {
  const { createRole } = useHR();
  const { navigate, showNotification } = useEmployee();

  const [form, setForm] = useState({
    title: '',
    department: '',
    location: 'Hybrid / Distributed',
    description: '',
    minExperienceYears: 3,
    allocationRequired: 100,
    startDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    duration: '12 months',
    requiredSkills: [] as string[],
    preferredSkills: [] as string[],
  });

  const [reqInput, setReqInput] = useState('');
  const [prefInput, setPrefInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [createdRoleId, setCreatedRoleId] = useState<string | null>(null);

  const departments = [
    'Core Platform Engineering',
    'Applied AI & Analytics',
    'Digital Experience Solutions',
    'Infrastructure Operations',
    'Security & Governance',
    'Product Engineering',
  ];

  const handleAddSkill = (type: 'req' | 'pref') => {
    const input = type === 'req' ? reqInput : prefInput;
    const trimmed = input.trim();
    if (!trimmed) return;

    if (type === 'req' && !form.requiredSkills.includes(trimmed)) {
      setForm((prev) => ({ ...prev, requiredSkills: [...prev.requiredSkills, trimmed] }));
      setReqInput('');
    } else if (type === 'pref' && !form.preferredSkills.includes(trimmed)) {
      setForm((prev) => ({ ...prev, preferredSkills: [...prev.preferredSkills, trimmed] }));
      setPrefInput('');
    }
  };

  const handleRemoveSkill = (type: 'req' | 'pref', skill: string) => {
    if (type === 'req') {
      setForm((prev) => ({ ...prev, requiredSkills: prev.requiredSkills.filter((s) => s !== skill) }));
    } else {
      setForm((prev) => ({ ...prev, preferredSkills: prev.preferredSkills.filter((s) => s !== skill) }));
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = 'Role title is required';
    if (!form.department) errs.department = 'Department is required';
    if (!form.description.trim()) errs.description = 'Role description is required';
    if (form.requiredSkills.length === 0) errs.requiredSkills = 'Add at least one required skill';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const newRole = createRole({
      title: form.title.trim(),
      department: form.department,
      location: form.location,
      description: form.description.trim(),
      requiredSkills: form.requiredSkills,
      preferredSkills: form.preferredSkills,
      minExperienceYears: Number(form.minExperienceYears),
      status: 'open',
      startDate: form.startDate,
      duration: form.duration,
      allocationRequired: Number(form.allocationRequired),
    });

    setCreatedRoleId(newRole.id);
    showNotification(`Role "${newRole.title}" created successfully and synced to matching catalog.`, 'success');
  };

  if (createdRoleId) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6">
        <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto shadow-2xs">
          <CheckCircle2 className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold tracking-tight text-zinc-900">
            Internal Role Published & Synced
          </h2>
          <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
            <strong>{form.title}</strong> is now live in the canonical role repository. It is immediately active for employee opportunity matching and workforce staffing searches.
          </p>
        </div>

        <div className="flex justify-center gap-3 pt-2">
          <button
            onClick={() => navigate(`/hr/talent-search?roleId=${createdRoleId}`)}
            className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
          >
            <span>Search Matching Internal Talent</span>
          </button>
          <button
            onClick={() => navigate('/hr/roles')}
            className="px-4 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-semibold cursor-pointer transition-colors"
          >
            <span>View All Roles</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="create-role-view" className="max-w-2xl space-y-8 pb-16">
      {/* Back Button */}
      <div>
        <button
          onClick={() => navigate('/hr/roles')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Roles</span>
        </button>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Create Internal Role
        </h1>
        <p className="text-xs text-zinc-500 leading-relaxed">
          Define internal engineering requirements to match against verified employee capabilities.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Surface className="p-6 space-y-5">
          {/* Title */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-zinc-700">
              Role Title <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                if (errors.title) setErrors({ ...errors, title: '' });
              }}
              placeholder="e.g. Staff Distributed Backend Architect"
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-zinc-200 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 transition-all shadow-2xs"
            />
            {errors.title && <p className="text-[11px] text-rose-600 font-medium">{errors.title}</p>}
          </div>

          {/* Department */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-zinc-700">
              Department <span className="text-rose-600">*</span>
            </label>
            <select
              value={form.department}
              onChange={(e) => {
                setForm({ ...form, department: e.target.value });
                if (errors.department) setErrors({ ...errors, department: '' });
              }}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 transition-all shadow-2xs"
            >
              <option value="">Select department...</option>
              {departments.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            {errors.department && <p className="text-[11px] text-rose-600 font-medium">{errors.department}</p>}
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-zinc-700">
              Role Description & Mission <span className="text-rose-600">*</span>
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => {
                setForm({ ...form, description: e.target.value });
                if (errors.description) setErrors({ ...errors, description: '' });
              }}
              placeholder="Outline the core deliverables, architecture challenges, and engineering scope..."
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-zinc-200 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 transition-all shadow-2xs resize-none"
            />
            {errors.description && <p className="text-[11px] text-rose-600 font-medium">{errors.description}</p>}
          </div>

          {/* Experience & Allocation Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-zinc-700">
                Minimum Experience (years)
              </label>
              <input
                type="number"
                min={0}
                max={20}
                value={form.minExperienceYears}
                onChange={(e) => setForm({ ...form, minExperienceYears: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 transition-all shadow-2xs"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-zinc-700">
                Allocation Required (%)
              </label>
              <input
                type="number"
                min={10}
                max={100}
                value={form.allocationRequired}
                onChange={(e) => setForm({ ...form, allocationRequired: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 transition-all shadow-2xs"
              />
            </div>
          </div>

          {/* Required Skills Input */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-zinc-700">
              Required Skills (70% matching weight) <span className="text-rose-600">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={reqInput}
                onChange={(e) => setReqInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill('req');
                  }
                }}
                placeholder="Type skill name and press enter (e.g. Java, Kafka, Kubernetes)..."
                className="flex-1 px-3 py-2 text-xs sm:text-sm rounded-lg border border-zinc-200 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 transition-all shadow-2xs"
              />
              <button
                type="button"
                onClick={() => handleAddSkill('req')}
                className="px-3 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold cursor-pointer"
              >
                Add
              </button>
            </div>
            {errors.requiredSkills && <p className="text-[11px] text-rose-600 font-medium">{errors.requiredSkills}</p>}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {form.requiredSkills.map((s) => (
                <span key={s} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-zinc-900 text-white text-[11px] font-mono">
                  <span>{s}</span>
                  <button type="button" onClick={() => handleRemoveSkill('req', s)} className="cursor-pointer hover:text-zinc-300">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Preferred Skills Input */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-zinc-700">
              Preferred Skills (20% matching weight)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={prefInput}
                onChange={(e) => setPrefInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill('pref');
                  }
                }}
                placeholder="Type preferred skill and press enter..."
                className="flex-1 px-3 py-2 text-xs sm:text-sm rounded-lg border border-zinc-200 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 transition-all shadow-2xs"
              />
              <button
                type="button"
                onClick={() => handleAddSkill('pref')}
                className="px-3 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold cursor-pointer"
              >
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {form.preferredSkills.map((s) => (
                <span key={s} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-800 text-[11px] font-mono border border-zinc-200">
                  <span>{s}</span>
                  <button type="button" onClick={() => handleRemoveSkill('pref', s)} className="cursor-pointer hover:text-rose-600">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </Surface>

        {/* Submit */}
        <div className="flex gap-3">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors shadow-2xs"
          >
            Publish Internal Role
          </button>
          <button
            type="button"
            onClick={() => navigate('/hr/roles')}
            className="px-4 py-2.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
