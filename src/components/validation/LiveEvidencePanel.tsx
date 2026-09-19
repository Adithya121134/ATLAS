import React from 'react';
import { useValidation } from '../../context/ValidationContext';
import { Surface } from '../common/Primitives';
import { Check } from 'lucide-react';

export function LiveEvidencePanel() {
  const { activeSession } = useValidation();

  if (!activeSession) return null;

  const { courseKnowledge, demonstratedConcepts, partialConcepts } = activeSession;
  const allowedConcepts = courseKnowledge.allowedConcepts || [];
  const topics = courseKnowledge.allowedTopics || [];

  // Show concepts list or topics list
  const displayItems = allowedConcepts.length > 0 ? allowedConcepts : topics;

  return (
    <Surface className="p-5 space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 font-mono">
          Assessment Map
        </h3>
        <span className="text-[11px] font-mono text-zinc-400">
          {demonstratedConcepts.length}/{displayItems.length} Verified
        </span>
      </div>

      {/* Conceptual verification list matching requested prompt */}
      <div className="space-y-2">
        {displayItems.map((concept) => {
          const isDemonstrated = demonstratedConcepts.some(
            (c) => c.toLowerCase() === concept.toLowerCase() || concept.toLowerCase().includes(c.toLowerCase())
          );
          const isPartial =
            !isDemonstrated &&
            partialConcepts.some(
              (c) => c.toLowerCase() === concept.toLowerCase() || concept.toLowerCase().includes(c.toLowerCase())
            );

          return (
            <div
              key={concept}
              className="flex items-center justify-between text-xs py-1 border-b border-zinc-50 last:border-b-0"
            >
              <span className={`font-medium ${isDemonstrated ? 'text-zinc-900' : 'text-zinc-600'}`}>
                {concept}
              </span>
              <span className="font-mono text-xs">
                {isDemonstrated ? (
                  <span className="text-emerald-600 font-bold">✓</span>
                ) : isPartial ? (
                  <span className="text-amber-600 font-bold">~</span>
                ) : (
                  <span className="text-zinc-300">•</span>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </Surface>
  );
}
