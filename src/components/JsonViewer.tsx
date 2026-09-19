import React, { useState } from 'react';
import { Copy, Check, Download, ShieldCheck, FileJson, CheckCircle2 } from 'lucide-react';
import { TalentIntelligenceResult } from '../types';

interface JsonViewerProps {
  data: TalentIntelligenceResult | null;
  rawJsonString?: string;
  isAnalyzing: boolean;
}

export const JsonViewer: React.FC<JsonViewerProps> = ({
  data,
  rawJsonString,
  isAnalyzing,
}) => {
  const [copied, setCopied] = useState(false);

  const formattedJson = rawJsonString || (data ? JSON.stringify(data, null, 2) : '');

  const handleCopy = async () => {
    if (!formattedJson) return;
    try {
      await navigator.clipboard.writeText(formattedJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy JSON:', err);
    }
  };

  const handleDownload = () => {
    if (!formattedJson) return;
    const blob = new Blob([formattedJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `talent-intelligence-${data?.employeeSummary?.analyzedRole.toLowerCase().replace(/\s+/g, '-') || 'analysis'}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-950 rounded-xl border border-slate-800 shadow-lg flex flex-col h-full overflow-hidden text-slate-100">
      {/* JSON Viewer Header */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileJson className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-mono font-semibold text-slate-200">
            Structured JSON Output (RFC 8259)
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-950/60 text-emerald-400 border border-emerald-800/60">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            Schema Validated
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="copy-json-btn"
            type="button"
            onClick={handleCopy}
            disabled={!formattedJson || isAnalyzing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy JSON</span>
              </>
            )}
          </button>

          <button
            id="download-json-btn"
            type="button"
            onClick={handleDownload}
            disabled={!formattedJson || isAnalyzing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Metric badges */}
      {data && (
        <div className="px-4 py-2 border-b border-slate-800/80 bg-slate-900/40 flex flex-wrap gap-2 text-[11px] font-mono text-slate-400">
          <span className="px-2 py-0.5 rounded bg-slate-800/60 text-slate-300">
            Explicit: <strong className="text-blue-400">{data.explicitTechnicalSkills?.length || 0}</strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-800/60 text-slate-300">
            Domain: <strong className="text-teal-400">{data.domainSkills?.length || 0}</strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-800/60 text-slate-300">
            Hidden Inferred: <strong className="text-amber-400">{data.hiddenSkillsInferred?.length || 0}</strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-800/60 text-slate-300">
            Transferable: <strong className="text-indigo-400">{data.transferableSkills?.length || 0}</strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-800/60 text-slate-300">
            Strengths: <strong className="text-emerald-400">{data.employeeStrengths?.length || 0}</strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-800/60 text-slate-300">
            Capabilities: <strong className="text-purple-400">{data.potentialFutureCapabilities?.length || 0}</strong>
          </span>
        </div>
      )}

      {/* Code Container */}
      <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed bg-slate-950">
        {isAnalyzing ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400 space-y-3">
            <div className="w-6 h-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="font-mono text-xs">Generating strict structured JSON from employee evidence...</p>
          </div>
        ) : formattedJson ? (
          <pre className="text-slate-300 selection:bg-indigo-900 selection:text-white whitespace-pre font-mono">
            {formattedJson}
          </pre>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 text-slate-500 space-y-2">
            <ShieldCheck className="w-8 h-8 text-slate-600" />
            <p className="text-xs">No analysis generated yet.</p>
            <p className="text-[11px] text-slate-600">
              Click &quot;Execute Talent Intelligence Analysis&quot; to synthesize evidence into structured JSON.
            </p>
          </div>
        )}
      </div>

      {/* Compliance Footer */}
      {data?.complianceNotice && (
        <div className="px-4 py-2 bg-slate-900 border-t border-slate-800 text-[11px] font-mono text-slate-400 flex items-center justify-between">
          <span className="truncate">{data.complianceNotice}</span>
          <span className="text-slate-500 shrink-0 ml-2">Phase 1 Protocol Active</span>
        </div>
      )}
    </div>
  );
};
