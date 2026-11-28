import { FileText } from 'lucide-react';
import type { ResumeDocument } from '../../types/resume';
import type { AtsAnalysisReport } from './types';

interface AtsReportPrintableProps {
  resume: ResumeDocument;
  report: AtsAnalysisReport;
}

export function AtsReportPrintable({ resume, report }: AtsReportPrintableProps) {
  const fullName = resume.data.personalInfo.fullName || resume.name || 'Candidate';

  return (
    <div className="bg-white p-10 text-slate-900" style={{ width: '794px', fontFamily: 'Inter, sans-serif' }}>
      {/* CraftCV Branded Header */}
      <header className="flex items-center justify-between border-b-2 border-indigo-600 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <FileText className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-slate-900">CraftCV — ATS Compatibility Report</h1>
            <p className="text-xs text-slate-500">
              Candidate: <strong className="text-slate-800">{fullName}</strong> · Mode:{' '}
              {resume.mode === 'cv' ? 'Multi-Page CV' : '1-Page Resume'} · Generated{' '}
              {new Date(report.evaluatedAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-center">
          <p className="text-2xl font-bold text-indigo-700">{report.overallScore}/100</p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">
            Estimated Score
          </p>
        </div>
      </header>

      <p className="mt-3 text-[11px] text-slate-500">
        Note: This score is an estimate based on common applicant tracking system parsing and keyword standards; actual employer ATS rules vary.
      </p>

      {/* Category Breakdown */}
      <section className="mt-5">
        <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
          Weighted Category Breakdown
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          {report.categories
            .filter((c) => c.weight > 0)
            .map((cat) => (
              <div
                key={cat.id}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between font-semibold text-slate-900">
                  <span>{cat.label}</span>
                  <span>
                    {cat.score}% ({cat.earnedPoints}/{cat.weight} pts)
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">{cat.description}</p>
              </div>
            ))}
        </div>
      </section>

      {/* Job Keywords */}
      {report.keywordMatch.hasJobDescription && (
        <section className="mt-5">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
            Job Description Keyword Match ({report.keywordMatch.matchPercentage}%)
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-teal-200 bg-teal-50/50 p-3">
              <p className="font-semibold text-teal-900">
                Matched ({report.keywordMatch.matched.length})
              </p>
              <p className="mt-1 leading-relaxed text-teal-800">
                {report.keywordMatch.matched.map((k) => k.term).join(', ') || 'None'}
              </p>
            </div>
            <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-3">
              <p className="font-semibold text-rose-900">
                Missing ({report.keywordMatch.missing.length})
              </p>
              <p className="mt-1 leading-relaxed text-rose-800">
                {report.keywordMatch.missing.map((k) => k.term).join(', ') || 'None'}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Top Prioritized Fixes */}
      <section className="mt-5">
        <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
          Top Recommended Improvements
        </h2>
        {report.topFixes.length === 0 ? (
          <p className="text-xs text-teal-700">
            No critical issues found — your resume meets all core CraftCV ATS checks.
          </p>
        ) : (
          <ul className="space-y-1.5 text-xs">
            {report.topFixes.map((fix) => (
              <li
                key={fix.id}
                className="rounded-lg border border-slate-200 px-3 py-2"
              >
                <span className="font-semibold text-slate-900">
                  {fix.label} (+{fix.potentialGain} pts est.):{' '}
                </span>
                <span className="text-slate-600">{fix.message}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="mt-8 border-t border-slate-200 pt-3 text-center text-[10px] text-slate-400">
        Generated locally by CraftCV — 100% private client-side ATS analysis
      </footer>
    </div>
  );
}
