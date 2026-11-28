import { Award, Plus, Trash2 } from 'lucide-react';
import { getDomainPreset } from '../../../data/domains';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { CertificationItem } from '../../../types/resume';

function makeId() {
  return `cert-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function CertificationsForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const preset = getDomainPreset(activeResume.domain);
  const items = activeResume.data.certifications;

  const addItem = () => {
    const newItem: CertificationItem = {
      id: makeId(),
      name: '',
      issuer: '',
      issueDate: '',
      expiryDate: '',
      credentialId: '',
    };
    updateSectionData('certifications', [...items, newItem]);
  };

  const updateItem = (id: string, patch: Partial<CertificationItem>) => {
    updateSectionData(
      'certifications',
      items.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'certifications',
      items.filter((c) => c.id !== id)
    );
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Add all certificates, courses, licenses &amp; credentials you achieved
        </span>
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Certification
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <Award className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            No certifications added yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {preset.placeholders.certificationExample}
          </p>
          <button
            type="button"
            onClick={addItem}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-800 dark:text-indigo-300"
          >
            <Plus className="h-3.5 w-3.5" />
            Add your first certificate
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Certification or License Name *
                    </label>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => updateItem(item.id, { name: e.target.value })}
                      placeholder={preset.placeholders.certificationExample}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Issuing Body / Board
                    </label>
                    <input
                      type="text"
                      value={item.issuer}
                      onChange={(e) => updateItem(item.id, { issuer: e.target.value })}
                      placeholder="e.g., State Licensing Board"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Credential / License ID
                    </label>
                    <input
                      type="text"
                      value={item.credentialId}
                      onChange={(e) => updateItem(item.id, { credentialId: e.target.value })}
                      placeholder="e.g., LIC-298412"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Issued (YYYY-MM)
                    </label>
                    <input
                      type="text"
                      value={item.issueDate}
                      onChange={(e) => updateItem(item.id, { issueDate: e.target.value })}
                      placeholder="2023-05"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Expires (Optional)
                    </label>
                    <input
                      type="text"
                      value={item.expiryDate}
                      onChange={(e) => updateItem(item.id, { expiryDate: e.target.value })}
                      placeholder="2027-05"
                      className={inputClass}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Delete certification"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
