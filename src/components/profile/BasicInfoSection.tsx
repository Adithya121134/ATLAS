import React from 'react';
import { useEmployee } from '../../context/EmployeeContext';

export function BasicInfoSection() {
  const { profile, updateBasicInfo } = useEmployee();
  const info = profile.basicInfo;

  return (
    <div id="profile-section-basic-info" className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Full Name */}
        <div>
          <label
            htmlFor="input-full-name"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="input-full-name"
            type="text"
            value={info.fullName}
            onChange={(e) => updateBasicInfo({ fullName: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 bg-white"
            placeholder="e.g. Jane Doe"
            required
          />
        </div>

        {/* Current Role */}
        <div>
          <label
            htmlFor="input-current-role"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Current Role <span className="text-rose-500">*</span>
          </label>
          <input
            id="input-current-role"
            type="text"
            value={info.currentRole}
            onChange={(e) => updateBasicInfo({ currentRole: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 bg-white"
            placeholder="e.g. Software Engineer"
            required
          />
        </div>

        {/* Department */}
        <div>
          <label
            htmlFor="input-department"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Department / Division <span className="text-rose-500">*</span>
          </label>
          <input
            id="input-department"
            type="text"
            value={info.department}
            onChange={(e) => updateBasicInfo({ department: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 bg-white"
            placeholder="e.g. Core Infrastructure"
            required
          />
        </div>

        {/* Years of Experience */}
        <div>
          <label
            htmlFor="input-years-experience"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Years of Experience <span className="text-rose-500">*</span>
          </label>
          <input
            id="input-years-experience"
            type="number"
            min={0}
            max={50}
            step={0.5}
            value={info.yearsOfExperience}
            onChange={(e) =>
              updateBasicInfo({ yearsOfExperience: parseFloat(e.target.value) || 0 })
            }
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 bg-white"
            placeholder="e.g. 3"
            required
          />
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="input-email"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Corporate Email
          </label>
          <input
            id="input-email"
            type="email"
            value={info.email || ''}
            onChange={(e) => updateBasicInfo({ email: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 bg-white"
            placeholder="e.g. user@company.internal"
          />
        </div>

        {/* Location */}
        <div>
          <label
            htmlFor="input-location"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Office Location / Work Model
          </label>
          <input
            id="input-location"
            type="text"
            value={info.location || ''}
            onChange={(e) => updateBasicInfo({ location: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 bg-white"
            placeholder="e.g. New York / Hybrid"
          />
        </div>

        {/* Career Interests Summary */}
        <div className="sm:col-span-2">
          <label
            htmlFor="input-career-interests-summary"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Professional Summary & Background Focus
          </label>
          <textarea
            id="input-career-interests-summary"
            rows={3}
            value={info.careerInterestsSummary}
            onChange={(e) => updateBasicInfo({ careerInterestsSummary: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 bg-white leading-relaxed"
            placeholder="Brief summary of your primary technical domains and career trajectory focus..."
          />
        </div>
      </div>
    </div>
  );
}
