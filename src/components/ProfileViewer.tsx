import React, { useState } from 'react';
import {
  Briefcase,
  Layers,
  FolderGit2,
  Award,
  BadgeCheck,
  GraduationCap,
  Sparkles,
  Compass,
  Play,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  UserCheck,
} from 'lucide-react';
import { EmployeeProfile } from '../types';
import { SAMPLE_PROFILES } from '../data/sampleProfiles';

interface ProfileViewerProps {
  profile: EmployeeProfile;
  onProfileChange: (profile: EmployeeProfile) => void;
  onRunAnalysis: () => void;
  isAnalyzing: boolean;
}

export const ProfileViewer: React.FC<ProfileViewerProps> = ({
  profile,
  onProfileChange,
  onRunAnalysis,
  isAnalyzing,
}) => {
  const [expandedSection, setExpandedSection] = useState<string | null>('projects');
  const [isEditingJson, setIsEditingJson] = useState(false);
  const [rawJsonText, setRawJsonText] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const handleSelectSample = (sampleId: string) => {
    const selected = SAMPLE_PROFILES.find((p) => p.id === sampleId);
    if (selected) {
      onProfileChange(JSON.parse(JSON.stringify(selected)));
      setIsEditingJson(false);
      setJsonError(null);
    }
  };

  const startJsonEdit = () => {
    setRawJsonText(JSON.stringify(profile, null, 2));
    setIsEditingJson(true);
    setJsonError(null);
  };

  const applyJsonEdit = () => {
    try {
      const parsed = JSON.parse(rawJsonText);
      if (!parsed.currentRole || !parsed.projects) {
        setJsonError('Profile must contain at least currentRole and projects fields.');
        return;
      }
      onProfileChange(parsed);
      setIsEditingJson(false);
      setJsonError(null);
    } catch (e: any) {
      setJsonError(e.message || 'Invalid JSON syntax');
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col h-full overflow-hidden">
      {/* Dossier Header */}
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/70">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-500">
              Employee 360° Dossier
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <h2 className="text-lg font-bold text-slate-900">{profile.name}</h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-200/70 text-slate-700">
                {profile.currentRole.level}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              {profile.currentRole.title} • {profile.currentRole.department} ({profile.currentRole.tenureYears} yrs tenure)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={startJsonEdit}
              className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 shadow-2xs transition"
            >
              {isEditingJson ? 'Editing JSON' : 'Edit Raw JSON'}
            </button>
          </div>
        </div>

        {/* Profile Selector Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 scrollbar-none">
          <span className="text-xs text-slate-400 shrink-0 mr-1 flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5 text-slate-500" />
            Samples:
          </span>
          {SAMPLE_PROFILES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleSelectSample(sample.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium shrink-0 transition-all border ${
                profile.id === sample.id
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-100/60'
              }`}
            >
              {sample.name} ({sample.currentRole.title.split(' ')[0]})
            </button>
          ))}
        </div>
      </div>

      {/* Profile Body / Raw JSON Editor */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
        {isEditingJson ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">
                Direct Employee Data Editor (8 Dimensions)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingJson(false)}
                  className="px-2.5 py-1 rounded text-xs text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={applyJsonEdit}
                  className="px-3 py-1 rounded text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Apply Changes
                </button>
              </div>
            </div>
            {jsonError && (
              <div className="p-2.5 rounded bg-red-50 border border-red-200 text-xs text-red-700">
                {jsonError}
              </div>
            )}
            <textarea
              value={rawJsonText}
              onChange={(e) => setRawJsonText(e.target.value)}
              rows={22}
              className="w-full font-mono text-xs p-3 rounded-lg border border-slate-300 bg-slate-900 text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              spellCheck={false}
            />
          </div>
        ) : (
          <>
            {/* 1. Current Role */}
            <div className="rounded-lg border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('currentRole')}
                className="w-full px-3.5 py-2.5 bg-slate-50 flex items-center justify-between text-left hover:bg-slate-100/80 transition"
              >
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-indigo-600" />
                  <span className="text-xs font-semibold text-slate-800">
                    1. Current Role
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-500 font-mono">
                    {profile.currentRole.level}
                  </span>
                  {expandedSection === 'currentRole' ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </button>
              {expandedSection === 'currentRole' && (
                <div className="p-3.5 bg-white text-xs space-y-2 border-t border-slate-100">
                  <p className="text-slate-700 leading-relaxed">
                    {profile.currentRole.summary}
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-slate-600">
                    <div>
                      <span className="font-semibold text-slate-800">Department:</span>{' '}
                      {profile.currentRole.department}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800">Tenure:</span>{' '}
                      {profile.currentRole.tenureYears} Years
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Work Experience */}
            <div className="rounded-lg border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('experience')}
                className="w-full px-3.5 py-2.5 bg-slate-50 flex items-center justify-between text-left hover:bg-slate-100/80 transition"
              >
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-semibold text-slate-800">
                    2. Work Experience ({profile.workExperience.length} positions)
                  </span>
                </div>
                {expandedSection === 'experience' ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              {expandedSection === 'experience' && (
                <div className="p-3.5 bg-white text-xs space-y-3 border-t border-slate-100">
                  {profile.workExperience.map((exp, i) => (
                    <div key={i} className="pb-3 last:pb-0 border-b last:border-0 border-slate-100">
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-semibold text-slate-900">{exp.role}</span>
                        <span className="text-[11px] text-slate-500">{exp.duration}</span>
                      </div>
                      <div className="text-[11px] font-medium text-slate-600 mb-1.5">{exp.company}</div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold uppercase text-slate-400">
                          Quantified Impact:
                        </span>
                        <ul className="list-disc pl-4 space-y-0.5 text-slate-600 text-[11px]">
                          {exp.quantifiedImpact.map((impact, idx) => (
                            <li key={idx}>{impact}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Projects */}
            <div className="rounded-lg border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('projects')}
                className="w-full px-3.5 py-2.5 bg-slate-50 flex items-center justify-between text-left hover:bg-slate-100/80 transition"
              >
                <div className="flex items-center gap-2">
                  <FolderGit2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-semibold text-slate-800">
                    3. Projects &amp; Initiatives ({profile.projects.length})
                  </span>
                </div>
                {expandedSection === 'projects' ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              {expandedSection === 'projects' && (
                <div className="p-3.5 bg-white text-xs space-y-3 border-t border-slate-100">
                  {profile.projects.map((proj, i) => (
                    <div key={i} className="p-2.5 rounded-md bg-slate-50/70 border border-slate-200/80 space-y-1.5">
                      <div className="flex justify-between items-start">
                        <span className="font-semibold text-slate-900">{proj.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-white text-slate-700 border border-slate-200 font-medium">
                          {proj.role}
                        </span>
                      </div>
                      <p className="text-slate-600 text-[11px]">{proj.description}</p>
                      <div className="text-[11px]">
                        <span className="font-semibold text-slate-700">Scale &amp; Complexity:</span>{' '}
                        <span className="text-slate-600">{proj.scaleAndComplexity}</span>
                      </div>
                      <div className="text-[11px]">
                        <span className="font-semibold text-slate-700">Business Outcome:</span>{' '}
                        <span className="text-slate-600">{proj.businessOutcome}</span>
                      </div>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {proj.technologies.map((t, tidx) => (
                          <span
                            key={tidx}
                            className="px-1.5 py-0.5 text-[10px] rounded bg-white border border-slate-200 text-slate-700 font-mono"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 4. Achievements */}
            <div className="rounded-lg border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('achievements')}
                className="w-full px-3.5 py-2.5 bg-slate-50 flex items-center justify-between text-left hover:bg-slate-100/80 transition"
              >
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-semibold text-slate-800">
                    4. Achievements &amp; Recognition ({profile.achievements.length})
                  </span>
                </div>
                {expandedSection === 'achievements' ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              {expandedSection === 'achievements' && (
                <div className="p-3.5 bg-white text-xs space-y-1.5 border-t border-slate-100">
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 text-[11px]">
                    {profile.achievements.map((ach, i) => (
                      <li key={i}>{ach}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* 5. Certifications */}
            <div className="rounded-lg border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('certifications')}
                className="w-full px-3.5 py-2.5 bg-slate-50 flex items-center justify-between text-left hover:bg-slate-100/80 transition"
              >
                <div className="flex items-center gap-2">
                  <BadgeCheck className="w-4 h-4 text-cyan-600" />
                  <span className="text-xs font-semibold text-slate-800">
                    5. Certifications ({profile.certifications.length})
                  </span>
                </div>
                {expandedSection === 'certifications' ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              {expandedSection === 'certifications' && (
                <div className="p-3.5 bg-white text-xs space-y-2 border-t border-slate-100">
                  {profile.certifications.map((cert, i) => (
                    <div key={i} className="flex justify-between items-baseline text-[11px]">
                      <span className="font-semibold text-slate-800">{cert.name}</span>
                      <span className="text-slate-500 font-mono">
                        {cert.issuer} • {cert.year}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 6. Courses */}
            <div className="rounded-lg border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('courses')}
                className="w-full px-3.5 py-2.5 bg-slate-50 flex items-center justify-between text-left hover:bg-slate-100/80 transition"
              >
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-purple-600" />
                  <span className="text-xs font-semibold text-slate-800">
                    6. Courses &amp; Executive Education ({profile.courses.length})
                  </span>
                </div>
                {expandedSection === 'courses' ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              {expandedSection === 'courses' && (
                <div className="p-3.5 bg-white text-xs space-y-2 border-t border-slate-100">
                  {profile.courses.map((c, i) => (
                    <div key={i} className="text-[11px] space-y-0.5">
                      <div className="flex justify-between items-baseline">
                        <span className="font-semibold text-slate-800">{c.title}</span>
                        <span className="text-slate-500">{c.completionYear}</span>
                      </div>
                      <div className="text-slate-500">{c.provider}</div>
                      <div className="text-slate-600 text-[10px]">
                        Topics: {c.keyTopics.join(', ')}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 7. Learning Activities */}
            <div className="rounded-lg border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('learningActivities')}
                className="w-full px-3.5 py-2.5 bg-slate-50 flex items-center justify-between text-left hover:bg-slate-100/80 transition"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-rose-500" />
                  <span className="text-xs font-semibold text-slate-800">
                    7. Learning Activities &amp; Guilds ({profile.learningActivities.length})
                  </span>
                </div>
                {expandedSection === 'learningActivities' ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              {expandedSection === 'learningActivities' && (
                <div className="p-3.5 bg-white text-xs space-y-2 border-t border-slate-100">
                  {profile.learningActivities.map((act, i) => (
                    <div key={i} className="text-[11px]">
                      <span className="font-semibold text-slate-800">{act.activity}:</span>{' '}
                      <span className="text-slate-600">{act.description}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 8. Career Interests */}
            <div className="rounded-lg border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('careerInterests')}
                className="w-full px-3.5 py-2.5 bg-slate-50 flex items-center justify-between text-left hover:bg-slate-100/80 transition"
              >
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-teal-600" />
                  <span className="text-xs font-semibold text-slate-800">
                    8. Career Interests &amp; Aspirations
                  </span>
                </div>
                {expandedSection === 'careerInterests' ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              {expandedSection === 'careerInterests' && (
                <div className="p-3.5 bg-white text-xs space-y-2 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] font-semibold uppercase text-slate-400 block mb-1">
                      Target Growth Directions:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {profile.careerInterests.targetDirections.map((dir, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200 text-[11px]"
                        >
                          {dir}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold uppercase text-slate-400 block mb-1">
                      Preferred Learning Domains:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {profile.careerInterests.preferredLearningDomains.map((dom, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[11px]"
                        >
                          {dom}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Action Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50">
        <button
          id="run-analysis-btn"
          type="button"
          onClick={onRunAnalysis}
          disabled={isAnalyzing}
          className={`w-full py-2.5 px-4 rounded-lg font-semibold text-sm shadow-xs flex items-center justify-center gap-2 transition-all ${
            isAnalyzing
              ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
              : 'bg-slate-900 hover:bg-slate-800 text-white active:scale-[0.99]'
          }`}
        >
          {isAnalyzing ? (
            <>
              <RotateCcw className="w-4 h-4 animate-spin text-indigo-400" />
              <span>Analyzing 8 Profile Dimensions...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current text-indigo-400" />
              <span>Execute Talent Intelligence Analysis</span>
            </>
          )}
        </button>
        <p className="text-[11px] text-center text-slate-500 mt-2">
          Strict Phase 1 Protocol: Evidence grounding, confidence scoring &amp; zero role recommendations.
        </p>
      </div>
    </div>
  );
};
