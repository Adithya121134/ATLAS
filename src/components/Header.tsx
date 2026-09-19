import React from 'react';
import { BrainCircuit, Code, Cpu, Eye, Layers, Video } from 'lucide-react';

interface HeaderProps {
  workspaceMode: 'analysis' | 'interview';
  setWorkspaceMode: (mode: 'analysis' | 'interview') => void;
  viewMode: 'split' | 'visual' | 'json';
  setViewMode: (mode: 'split' | 'visual' | 'json') => void;
  isAnalyzing: boolean;
  modelSource: string | null;
  analysisMode?: 'gemini' | 'fallback' | null;
}

export const Header: React.FC<HeaderProps> = ({
  workspaceMode,
  setWorkspaceMode,
  viewMode,
  setViewMode,
  isAnalyzing,
  modelSource,
  analysisMode,
}) => {
  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-sm ring-1 ring-slate-900/10">
            <Cpu className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-semibold text-slate-900 tracking-tight">AI Talent Intelligence Engine</h1>
              {analysisMode === 'gemini' && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
                  Gemini — Live
                </span>
              )}
              {analysisMode === 'fallback' && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  <span className="w-1.5 h-1.5 rounded-full border border-amber-500 mr-1.5" />
                  Fallback Mode
                </span>
              )}
              {!analysisMode && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">Active Engine</span>
              )}
            </div>
            <p className="text-xs text-slate-500">Enterprise Internal Talent Discovery &amp; Career Mobility Platform</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-between md:justify-end">
          {(modelSource || isAnalyzing) && workspaceMode === 'analysis' && (
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-600 font-mono">
              <span className="font-sans font-semibold">Engine:</span>
              <span>{isAnalyzing ? 'Analyzing…' : modelSource}</span>
            </div>
          )}

          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-medium text-slate-600 shadow-xs">
            <button
              type="button"
              onClick={() => setWorkspaceMode('analysis')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all ${workspaceMode === 'analysis' ? 'bg-slate-900 text-white shadow-xs font-semibold' : 'hover:text-slate-900'}`}
            >
              <BrainCircuit className="w-3.5 h-3.5" />
              Talent Analysis
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceMode('interview')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all ${workspaceMode === 'interview' ? 'bg-indigo-600 text-white shadow-xs font-semibold' : 'hover:text-slate-900'}`}
            >
              <Video className="w-3.5 h-3.5" />
              Mock Interview
            </button>
          </div>

          {workspaceMode === 'analysis' && (
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-medium text-slate-600">
              <button
                id="view-mode-split"
                type="button"
                onClick={() => setViewMode('split')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all ${viewMode === 'split' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'hover:text-slate-900'}`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Split View</span>
              </button>
              <button
                id="view-mode-visual"
                type="button"
                onClick={() => setViewMode('visual')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all ${viewMode === 'visual' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'hover:text-slate-900'}`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Visual Matrix</span>
              </button>
              <button
                id="view-mode-json"
                type="button"
                onClick={() => setViewMode('json')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all ${viewMode === 'json' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'hover:text-slate-900'}`}
              >
                <Code className="w-3.5 h-3.5" />
                <span>Structured JSON</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
