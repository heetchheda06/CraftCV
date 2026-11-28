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
    <div className="bg-white p-10 text-[#1C1917]" style={{ width: '794px', fontFamily: 'Inter, sans-serif' }}>
      {/* CraftCV Branded Header */}
      <header className="flex items-center justify-between border-b-2 border-[#6366F1] pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6366F1] text-white">
            <FileText className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-semibold text-[#1C1917]">CraftCV – ATS Compatibility Report</h1>
            <p className="text-xs text-[#78716C]">
              Candidate: <strong className="text-[#1C1917]">{fullName}</strong> · Mode:{' '}
              {resume.mode === 'cv' ? 'Multi-Page CV' : '1-Page Resume'} · Generated{' '}
              {new Date(report.evaluatedAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-2 text-center">
          <p className="text-2xl font-semibold text-[#4F46E5]">{report.overallScore}/100</p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6366F1]">
            Estimated Score
          </p>
        </div>
      </header>

      <p className="mt-3 text-[11px] text-[#A8A29E]">
        Note: This score is an estimate based on common applicant tracking system parsing and keyword standards; actual employer ATS rules vary.
      </p>

      {/* Category Breakdown */}
      <section className="mt-5">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#6366F1]">
          Weighted Category Breakdown
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          {report.categories
            .filter((c) => c.weight > 0)
            .map((cat) => (
              <div
                key={cat.id}
                className="rounded-lg border border-[#E7E5E4] px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between font-medium text-[#1C1917]">
                  <span>{cat.label}</span>
                  <span>
                    {cat.score}% ({cat.earnedPoints}/{cat.weight} pts)
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#78716C]">{cat.description}</p>
              </div>
            ))}
        </div>
      </section>

      {/* Job Keywords */}
      {report.keywordMatch.hasJobDescription && (
        <section className="mt-5">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#6366F1]">
            Job Description Keyword Match ({report.keywordMatch.matchPercentage}%)
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-teal-200 bg-teal-50/50 p-3">
              <p className="font-medium text-teal-900">
                Matched ({report.keywordMatch.matched.length})
              </p>
              <p className="mt-1 leading-relaxed text-teal-800">
                {report.keywordMatch.matched.map((k) => k.term).join(', ') || 'None'}
              </p>
            </div>
            <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-3">
              <p className="font-medium text-rose-900">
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
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#6366F1]">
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
                className="rounded-lg border border-[#E7E5E4] px-3 py-2"
              >
                <span className="font-medium text-[#1C1917]">
                  {fix.label} (+{fix.potentialGain} pts est.):{' '}
                </span>
                <span className="text-[#57534E]">{fix.message}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="mt-8 border-t border-[#E7E5E4] pt-3 text-center text-[10px] text-[#A8A29E]">
        Generated locally by CraftCV — 100% private client-side ATS analysis
      </footer>
    </div>
  );
}
