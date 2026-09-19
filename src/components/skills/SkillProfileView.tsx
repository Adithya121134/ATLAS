import React, { useState, useMemo } from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { SkillCard } from './SkillCard';
import { SkillCategory } from '../../types/employee';
import { PageHeader, Surface, EmptyState, PillBadge } from '../common/Primitives';
import { Sparkles, Search, ArrowRight, ShieldCheck } from 'lucide-react';

export function SkillProfileView() {
  const { skillsResult, analyzeMyProfile, isAnalyzing, navigate } = useEmployee();
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categoryTabs: { id: SkillCategory | 'all'; label: string }[] = [
    { id: 'all', label: 'All Capabilities' },
    { id: 'technical', label: 'Technical' },
    { id: 'domain', label: 'Domain' },
    { id: 'transferable', label: 'Transferable' },
    { id: 'potential_capability', label: 'Potential' },
  ];

  const filteredSkills = useMemo(() => {
    return skillsResult.skills.filter((skill) => {
      if (selectedCategory !== 'all' && skill.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = skill.name.toLowerCase().includes(q);
        const matchesInterp = skill.interpretation.toLowerCase().includes(q);
        const matchesEvidence = skill.evidence.some(
          (e) =>
            e.description.toLowerCase().includes(q) ||
            e.sourceTitle?.toLowerCase().includes(q)
        );
        if (!matchesName && !matchesInterp && !matchesEvidence) return false;
      }
      return true;
    });
  }, [skillsResult.skills, selectedCategory, searchQuery]);

  const categoryCounts = useMemo(() => {
    return {
      all: skillsResult.skills.length,
      technical: skillsResult.skills.filter((s) => s.category === 'technical').length,
      domain: skillsResult.skills.filter((s) => s.category === 'domain').length,
      transferable: skillsResult.skills.filter((s) => s.category === 'transferable').length,
      potential_capability: skillsResult.skills.filter((s) => s.category === 'potential_capability').length,
    };
  }, [skillsResult.skills]);

  return (
    <div id="capability-intelligence-page" className="space-y-8 pb-20">
      {/* 1. Header with exact requested text */}
      <PageHeader
        title="Capability Intelligence"
        description="Your professional capabilities, grounded in evidence."
        actions={
          <button
            type="button"
            onClick={() => analyzeMyProfile()}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAnalyzing ? 'Correlating Evidence...' : 'Correlate Evidence'}</span>
          </button>
        }
      />

      {/* 2. Category Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1">
          {categoryTabs.map((tab) => {
            const count = categoryCounts[tab.id as keyof typeof categoryCounts] ?? 0;
            const isActive = selectedCategory === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-zinc-900 text-white shadow-2xs'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-md ${
                    isActive ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-200/70 text-zinc-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter capabilities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:outline-none focus:border-zinc-900"
          />
        </div>
      </div>

      {/* 3. High-Density Capabilities Container */}
      {filteredSkills.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No capabilities match your query"
          description={
            skillsResult.skills.length === 0
              ? 'Capabilities are continuously derived and updated when you log work experience, projects, and learning.'
              : 'Try clearing your search query or switching categories.'
          }
          action={
            skillsResult.skills.length === 0 && (
              <button
                type="button"
                onClick={() => navigate('/employee/profile')}
                className="px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer"
              >
                Add profile evidence
              </button>
            )
          }
        />
      ) : (
        <Surface className="divide-y divide-zinc-100">
          {filteredSkills.map((skill) => (
            <SkillCard key={skill.id} skill={skill} />
          ))}
        </Surface>
      )}
    </div>
  );
}
