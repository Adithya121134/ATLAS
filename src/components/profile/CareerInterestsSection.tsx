import React, { useState } from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { Surface, SectionHeader } from '../common/Primitives';
import { Plus, X } from 'lucide-react';

export function CareerInterestsSection() {
  const { profile, updateCareerInterests } = useEmployee();
  const interests = profile.careerInterests;

  const [roleInput, setRoleInput] = useState('');
  const [domainInput, setDomainInput] = useState('');
  const [skillInput, setSkillInput] = useState('');

  const handleAddRole = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!roleInput.trim()) return;
    if (!interests.desiredRoles.includes(roleInput.trim())) {
      updateCareerInterests({
        desiredRoles: [...interests.desiredRoles, roleInput.trim()],
      });
    }
    setRoleInput('');
  };

  const handleRemoveRole = (role: string) => {
    updateCareerInterests({
      desiredRoles: interests.desiredRoles.filter((r) => r !== role),
    });
  };

  const handleAddDomain = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!domainInput.trim()) return;
    if (!interests.preferredDomains.includes(domainInput.trim())) {
      updateCareerInterests({
        preferredDomains: [...interests.preferredDomains, domainInput.trim()],
      });
    }
    setDomainInput('');
  };

  const handleRemoveDomain = (domain: string) => {
    updateCareerInterests({
      preferredDomains: interests.preferredDomains.filter((d) => d !== domain),
    });
  };

  const handleAddSkill = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!skillInput.trim()) return;
    if (!interests.skillsToDevelop.includes(skillInput.trim())) {
      updateCareerInterests({
        skillsToDevelop: [...interests.skillsToDevelop, skillInput.trim()],
      });
    }
    setSkillInput('');
  };

  const handleRemoveSkill = (skill: string) => {
    updateCareerInterests({
      skillsToDevelop: interests.skillsToDevelop.filter((s) => s !== skill),
    });
  };

  return (
    <Surface className="p-6 space-y-6">
      <SectionHeader title="Career Interests & Target Capabilities" />

      {/* Desired Target Roles */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-zinc-700">
          Target Internal Roles
        </label>
        <p className="text-[11px] text-zinc-500">
          Roles that our talent matching algorithms will continuously evaluate against your evolving capabilities.
        </p>
        <div className="flex flex-wrap items-center gap-1.5 min-h-[36px] pt-1">
          {interests.desiredRoles.map((role) => (
            <span
              key={role}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-100 text-zinc-800 border border-zinc-200/80"
            >
              <span>{role}</span>
              <button
                type="button"
                onClick={() => handleRemoveRole(role)}
                className="text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          <form onSubmit={handleAddRole} className="inline-flex items-center">
            <input
              type="text"
              placeholder="Add role & press enter..."
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              className="px-2.5 py-1 text-xs rounded-md border border-zinc-200 bg-white focus:outline-none focus:border-zinc-900 w-48"
            />
          </form>
        </div>
      </div>

      {/* Preferred Domains */}
      <div className="space-y-2 pt-2 border-t border-zinc-100">
        <label className="block text-xs font-semibold text-zinc-700">
          Preferred Technical Domains
        </label>
        <div className="flex flex-wrap items-center gap-1.5 min-h-[36px] pt-1">
          {interests.preferredDomains.map((domain) => (
            <span
              key={domain}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-100 text-zinc-800 border border-zinc-200/80"
            >
              <span>{domain}</span>
              <button
                type="button"
                onClick={() => handleRemoveDomain(domain)}
                className="text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          <form onSubmit={handleAddDomain} className="inline-flex items-center">
            <input
              type="text"
              placeholder="Add domain & press enter..."
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              className="px-2.5 py-1 text-xs rounded-md border border-zinc-200 bg-white focus:outline-none focus:border-zinc-900 w-48"
            />
          </form>
        </div>
      </div>

      {/* Target Capabilities to Grow */}
      <div className="space-y-2 pt-2 border-t border-zinc-100">
        <label className="block text-xs font-semibold text-zinc-700">
          Target Capabilities to Grow
        </label>
        <div className="flex flex-wrap items-center gap-1.5 min-h-[36px] pt-1">
          {interests.skillsToDevelop.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200/60"
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill)}
                className="text-indigo-400 hover:text-indigo-700 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          <form onSubmit={handleAddSkill} className="inline-flex items-center">
            <input
              type="text"
              placeholder="Add capability target..."
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              className="px-2.5 py-1 text-xs rounded-md border border-zinc-200 bg-white focus:outline-none focus:border-zinc-900 w-48"
            />
          </form>
        </div>
      </div>
    </Surface>
  );
}
