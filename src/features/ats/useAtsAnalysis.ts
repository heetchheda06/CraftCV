import { useEffect, useState } from 'react';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import { evaluateAts } from './atsEngine';
import { getAtsScoreHistory, recordAtsScoreSnapshot } from './historyStorage';
import type { AtsAnalysisReport, AtsScoreSnapshot } from './types';

/**
 * Debounced (~500ms) ATS evaluation hook so typing in the form stays smooth.
 * Also persists score history snapshots in localStorage under `craftcv:ats-history`.
 */
export function useAtsAnalysis(): {
  report: AtsAnalysisReport;
  history: AtsScoreSnapshot[];
  isEvaluating: boolean;
} {
  const activeResume = useActiveResume();
  const atsPageCount = useResumeStore((s) => s.atsPageCount);
  const jobDescription = activeResume.jobDescription ?? '';

  const [report, setReport] = useState<AtsAnalysisReport>(() =>
    evaluateAts(activeResume, jobDescription, atsPageCount)
  );
  const [history, setHistory] = useState<AtsScoreSnapshot[]>(() =>
    getAtsScoreHistory(activeResume.id)
  );
  const [isEvaluating, setIsEvaluating] = useState(false);

  useEffect(() => {
    setIsEvaluating(true);
    const timer = window.setTimeout(() => {
      const nextReport = evaluateAts(activeResume, jobDescription, atsPageCount);
      setReport(nextReport);
      const nextHistory = recordAtsScoreSnapshot(
        activeResume.id,
        nextReport.overallScore,
        nextReport.keywordMatch.hasJobDescription
      );
      setHistory(nextHistory);
      setIsEvaluating(false);
    }, 500);

    return () => window.clearTimeout(timer);
  }, [activeResume, jobDescription, atsPageCount]);

  return { report, history, isEvaluating };
}
