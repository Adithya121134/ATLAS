'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, X } from 'lucide-react';
import Link from 'next/link';

export default function CreateRolePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '',
    department: '',
    description: '',
    minExperience: '',
    requiredSkills: [] as string[],
    preferredSkills: [] as string[],
    startDate: '',
    duration: '',
    allocation: '',
  });
  const [reqSkillInput, setReqSkillInput] = useState('');
  const [prefSkillInput, setPrefSkillInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const departments = ['Engineering', 'AI & Data', 'Product', 'Infrastructure', 'Design', 'Operations', 'Marketing'];

  function addSkill(type: 'req' | 'pref') {
    const input = type === 'req' ? reqSkillInput : prefSkillInput;
    const key = type === 'req' ? 'requiredSkills' : 'preferredSkills';
    if (input.trim() && !form[key].includes(input.trim())) {
      setForm({ ...form, [key]: [...form[key], input.trim()] });
    }
    type === 'req' ? setReqSkillInput('') : setPrefSkillInput('');
  }

  function removeSkill(type: 'req' | 'pref', skill: string) {
    const key = type === 'req' ? 'requiredSkills' : 'preferredSkills';
    setForm({ ...form, [key]: form[key].filter((s) => s !== skill) });
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = 'Role title is required.';
    if (!form.department) errs.department = 'Department is required.';
    if (!form.description.trim()) errs.description = 'Description is required.';
    if (!form.minExperience) errs.minExperience = 'Minimum experience is required.';
    if (form.requiredSkills.length === 0) errs.requiredSkills = 'At least one required skill is needed.';
    return errs;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto mt-16 text-center space-y-4">
        <div className="rounded-full bg-green-100 p-4 inline-flex">
          <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-slate-900">Role Created!</h2>
        <p className="text-slate-500 text-sm">
          <strong>{form.title}</strong> has been created in the {form.department} department.
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/hr/roles" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            View Roles
          </Link>
          <Link href="/hr/talent-search" className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Find Talent
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <Link href="/hr/roles" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Back to Roles
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create Internal Role</h1>
        <p className="mt-1 text-sm text-slate-500">
          Define an internal opportunity to match against your workforce.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Role Title */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Role Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Senior ML Engineer"
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
        </div>

        {/* Department */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Department <span className="text-red-500">*</span>
          </label>
          <select
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="">Select department…</option>
            {departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          {errors.department && <p className="mt-1 text-xs text-red-600">{errors.department}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe the role, responsibilities, and context…"
            rows={4}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100 resize-none"
          />
          {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
        </div>

        {/* Experience + Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Min. Experience (years) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min={0}
              value={form.minExperience}
              onChange={(e) => setForm({ ...form, minExperience: e.target.value })}
              placeholder="e.g. 3"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-400 focus:outline-none"
            />
            {errors.minExperience && <p className="mt-1 text-xs text-red-600">{errors.minExperience}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Allocation (%)</label>
            <input
              type="number"
              min={0} max={100}
              value={form.allocation}
              onChange={(e) => setForm({ ...form, allocation: e.target.value })}
              placeholder="e.g. 100"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Start Date</label>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Duration</label>
            <input
              type="text"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              placeholder="e.g. 6 months"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Required Skills */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Required Skills <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={reqSkillInput}
              onChange={(e) => setReqSkillInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill('req'); } }}
              placeholder="Type a skill and press Enter or Add…"
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-400 focus:outline-none"
            />
            <button type="button" onClick={() => addSkill('req')} className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700 hover:bg-slate-200">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          {errors.requiredSkills && <p className="mt-1 text-xs text-red-600">{errors.requiredSkills}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {form.requiredSkills.map((s) => (
              <span key={s} className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                {s}
                <button type="button" onClick={() => removeSkill('req', s)}><X className="h-3 w-3" /></button>
              </span>
            ))}
          </div>
        </div>

        {/* Preferred Skills */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Preferred Skills</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={prefSkillInput}
              onChange={(e) => setPrefSkillInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill('pref'); } }}
              placeholder="Type a skill and press Enter…"
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-400 focus:outline-none"
            />
            <button type="button" onClick={() => addSkill('pref')} className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700 hover:bg-slate-200">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {form.preferredSkills.map((s) => (
              <span key={s} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {s}
                <button type="button" onClick={() => removeSkill('pref', s)}><X className="h-3 w-3" /></button>
              </span>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            Create Role
          </button>
          <Link
            href="/hr/roles"
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
