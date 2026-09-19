import React, { useState, useMemo } from 'react';
import { useValidation } from '../../context/ValidationContext';
import { useEmployee } from '../../context/EmployeeContext';
import { PageHeader, Surface, EmptyState, PillBadge } from '../common/Primitives';
import {
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Layers,
  Plus,
  Calendar,
} from 'lucide-react';

interface TimelineEvent {
  id: string;
  year: string;
  type: 'assessment' | 'project' | 'learning' | 'certification' | 'experience';
  typeLabel: string;
  title: string;
  meta?: string;
  details?: string;
  technologies?: string[];
}

export function EvidenceTimelineView() {
  const { evidenceTimeline } = useValidation();
  const { profile, navigate } = useEmployee();
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Helper to extract year from various date strings
  const extractYear = (str?: string): string => {
    if (!str) return '2026';
    const match = str.match(/\b(202\d|201\d)\b/);
    return match ? match[0] : '2026';
  };

  // Compile unified evidence events
  const events: TimelineEvent[] = useMemo(() => {
    const list: TimelineEvent[] = [];

    // 1. Assessment Validations
    evidenceTimeline
      .filter((e) => e.type === 'assessment')
      .forEach((e) => {
        list.push({
          id: `eval-${e.id}`,
          year: extractYear(e.date),
          type: 'assessment',
          typeLabel: 'Assessment',
          title: e.skillName,
          meta: e.source || 'Course-Grounded Adaptive Interview',
          details: e.validationImpact || e.summary || 'Validated conceptual mastery against enterprise syllabus.',
        });
      });

    // 2. Project Deliverables
    profile.projects.forEach((p) => {
      list.push({
        id: `proj-${p.id}`,
        year: '2026', // Current production deliverables
        type: 'project',
        typeLabel: 'Project',
        title: p.projectName,
        meta: p.technologies.slice(0, 3).join(' · '),
        details: p.outcomeAchievement || p.description || p.employeeContribution,
        technologies: p.technologies,
      });
    });

    // 3. Learning Coursework
    profile.learning.forEach((l) => {
      list.push({
        id: `learn-${l.id}`,
        year: extractYear(l.completionDate),
        type: 'learning',
        typeLabel: 'Learning',
        title: l.courseName,
        meta: l.provider || 'Enterprise Academy',
        details: l.topicsCovered.length > 0 ? `Topics: ${l.topicsCovered.join(', ')}` : undefined,
        technologies: l.topicsCovered,
      });
    });

    // 4. Professional Work Experience
    profile.workExperience.forEach((w) => {
      list.push({
        id: `exp-${w.id}`,
        year: extractYear(w.startDate),
        type: 'experience',
        typeLabel: 'Experience',
        title: `${w.role} at ${w.company}`,
        meta: `${w.startDate} — ${w.endDate || 'Present'}`,
        details: w.achievements || w.responsibilities,
        technologies: w.technologies,
      });
    });

    // 5. Certifications
    profile.certifications.forEach((c) => {
      list.push({
        id: `cert-${c.id}`,
        year: extractYear(c.issueDate),
        type: 'certification',
        typeLabel: 'Certification',
        title: c.certificationName,
        meta: c.issuingOrganization,
        details: c.relatedSkills.length > 0 ? `Skills: ${c.relatedSkills.join(', ')}` : undefined,
        technologies: c.relatedSkills,
      });
    });

    return list;
  }, [evidenceTimeline, profile]);

  // Filtered list
  const filteredEvents = useMemo(() => {
    if (typeFilter === 'all') return events;
    return events.filter((e) => e.type === typeFilter);
  }, [events, typeFilter]);

  // Group by Year
  const groupedByYear = useMemo(() => {
    const map = new Map<string, TimelineEvent[]>();
    // Sort years descending
    const sorted = [...filteredEvents].sort((a, b) => b.year.localeCompare(a.year));
    sorted.forEach((event) => {
      const cur = map.get(event.year) || [];
      cur.push(event);
      map.set(event.year, cur);
    });
    return Array.from(map.entries());
  }, [filteredEvents]);

  const typeFilterOptions = [
    { id: 'all', label: 'All Evidence' },
    { id: 'assessment', label: 'Assessment' },
    { id: 'project', label: 'Project' },
    { id: 'learning', label: 'Learning' },
    { id: 'experience', label: 'Experience' },
    { id: 'certification', label: 'Certification' },
  ];

  return (
    <div id="evidence-timeline-page" className="space-y-8 pb-20">
      <PageHeader
        title="Evidence Timeline"
        description="A chronological graph of corroborated experience, project deliverables, and adaptive assessments."
        actions={
          <button
            onClick={() => navigate('/employee/profile')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Evidence</span>
          </button>
        }
      />

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1 border-b border-zinc-200/70">
        {typeFilterOptions.map((opt) => {
          const isActive = typeFilter === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => setTypeFilter(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'bg-zinc-900 text-white shadow-2xs'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Timeline Geometry */}
      {groupedByYear.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No evidence items found"
          description="Your verified timeline populates as you complete coursework, deliver projects, and take adaptive assessments."
          action={
            <button
              onClick={() => navigate('/employee/profile')}
              className="px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer"
            >
              Add first evidence record
            </button>
          }
        />
      ) : (
        <div className="space-y-10">
          {groupedByYear.map(([year, yearEvents]) => (
            <section key={year} className="space-y-4">
              {/* Year Header Marker */}
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold font-mono text-zinc-900 px-2.5 py-0.5 rounded-md bg-zinc-100 border border-zinc-200/80">
                  {year}
                </span>
                <div className="h-px bg-zinc-200/80 flex-1"></div>
              </div>

              {/* Geometric timeline tree */}
              <div className="relative pl-6 ml-4 border-l border-zinc-200 space-y-4">
                {yearEvents.map((ev) => {
                  const isExpanded = expandedIds.has(ev.id);

                  return (
                    <div
                      key={ev.id}
                      className="relative before:content-[''] before:absolute before:-left-6 before:top-4 before:w-5 before:h-px before:bg-zinc-200"
                    >
                      <Surface className="p-4 hover:border-zinc-300 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-zinc-500">
                                {ev.typeLabel}
                              </span>
                              <span className="text-zinc-300">&bull;</span>
                              <h3 className="text-sm font-bold text-zinc-900 tracking-tight">
                                {ev.title}
                              </h3>
                            </div>

                            {ev.meta && (
                              <p className="text-xs text-zinc-500 font-medium">
                                {ev.meta}
                              </p>
                            )}

                            {ev.details && !isExpanded && (
                              <p className="text-xs text-zinc-600 line-clamp-1 pt-0.5">
                                {ev.details}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0 self-start">
                            {ev.details && (
                              <button
                                type="button"
                                onClick={() => toggleExpand(ev.id)}
                                className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 flex items-center gap-1 cursor-pointer"
                              >
                                <span>{isExpanded ? 'Less' : 'Details'}</span>
                                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Expanded details */}
                        {isExpanded && ev.details && (
                          <div className="mt-3 pt-3 border-t border-zinc-100 text-xs text-zinc-700 space-y-2 animate-in fade-in duration-100">
                            <p className="leading-relaxed bg-zinc-50 p-2.5 rounded-lg border border-zinc-200/60">
                              {ev.details}
                            </p>

                            {ev.technologies && ev.technologies.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-1">
                                {ev.technologies.map((t) => (
                                  <span
                                    key={t}
                                    className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 text-zinc-700"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </Surface>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
