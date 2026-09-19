import React from 'react';
import { useValidation } from '../../context/ValidationContext';
import { OrchestratorDecision } from '../../types/validation';
import { Surface } from '../common/Primitives';

export function DecisionTracePanel() {
  const { activeSession } = useValidation();

  if (!activeSession) return null;

  const decisions = activeSession.decisions;
  const latestDecision: OrchestratorDecision | undefined = decisions[decisions.length - 1];

  if (!latestDecision) return null;

  return (
    <Surface className="p-5 space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 font-mono">
          AI Decision
        </h3>
        <span className="text-[10px] font-mono uppercase text-zinc-400">
          Adaptive Probe
        </span>
      </div>

      <div className="space-y-2 text-xs">
        <p className="text-zinc-700 leading-relaxed">
          {latestDecision.reason ||
            latestDecision.previousEvaluationSummary ||
            'Your previous response has been analyzed against the course syllabus. This question evaluates depth of understanding.'}
        </p>

        {latestDecision.nextFocus && (
          <div className="text-[11px] text-zinc-500 font-mono pt-1">
            Focus: <span className="text-zinc-800 font-semibold">{latestDecision.nextFocus}</span>
          </div>
        )}
      </div>
    </Surface>
  );
}
