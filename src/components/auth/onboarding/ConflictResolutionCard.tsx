import React, { useState } from 'react';
import { AlertTriangle, Check, Edit2 } from 'lucide-react';
import { ConflictItem } from '../../../types/resume';

interface ConflictResolutionCardProps {
  conflict: ConflictItem;
  onResolve: (resolvedValue: string) => void;
}

export function ConflictResolutionCard({
  conflict,
  onResolve,
}: ConflictResolutionCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [customValue, setCustomValue] = useState(conflict.resumeValue);

  const handleSaveCustom = () => {
    if (customValue.trim()) {
      onResolve(customValue.trim());
      setIsEditing(false);
    }
  };

  return (
    <div className="p-4 rounded-xl border border-amber-200/90 bg-amber-50/60 space-y-3">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5 flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
              Different information found &bull; {conflict.fieldLabel}
            </span>
          </div>
          <p className="text-xs text-amber-800">
            You entered a different value earlier than what was found on your resume. Which would you like to use?
          </p>
        </div>
      </div>

      {!isEditing ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <div className="p-3 rounded-lg bg-white border border-amber-200">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
              Existing Value (Manually Entered)
            </span>
            <span className="font-semibold text-slate-800 break-words">
              {conflict.existingValue || '(Empty)'}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-white border border-amber-200">
            <span className="text-[10px] uppercase font-bold text-indigo-600 block mb-1">
              Resume Extracted Value
            </span>
            <span className="font-semibold text-slate-900 break-words">
              {conflict.resumeValue || '(Not found)'}
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-2 p-3 rounded-lg bg-white border border-amber-200">
          <label className="block text-[11px] font-semibold text-slate-700">
            Custom Value for {conflict.fieldLabel}
          </label>
          <input
            type="text"
            value={customValue}
            onChange={(e) => setCustomValue(e.target.value)}
            className="w-full px-3 py-1.5 text-xs rounded-lg border border-stone-300 focus:outline-hidden focus:border-slate-900"
            autoFocus
          />
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleSaveCustom}
              className="px-3 py-1 bg-slate-900 text-white text-xs font-semibold rounded-md hover:bg-slate-800 cursor-pointer"
            >
              Apply Custom Value
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-3 py-1 border border-stone-300 text-slate-700 text-xs rounded-md hover:bg-stone-100 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {!isEditing && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            id={`btn-keep-existing-${conflict.fieldKey}`}
            onClick={() => onResolve(conflict.existingValue)}
            className="px-3 py-1.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 text-xs font-semibold text-amber-900 cursor-pointer transition-colors"
          >
            Keep Existing ({conflict.existingValue})
          </button>

          <button
            type="button"
            id={`btn-use-resume-${conflict.fieldKey}`}
            onClick={() => onResolve(conflict.resumeValue)}
            className="px-3 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold cursor-pointer transition-colors shadow-2xs"
          >
            Use Resume ({conflict.resumeValue})
          </button>

          <button
            type="button"
            id={`btn-edit-${conflict.fieldKey}`}
            onClick={() => setIsEditing(true)}
            className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 text-xs font-medium text-slate-700 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Edit2 className="w-3 h-3" />
            <span>Edit</span>
          </button>
        </div>
      )}
    </div>
  );
}
