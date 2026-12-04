import React from 'react';
import { Calendar } from 'lucide-react';

interface SemesterManageModalProps {
  isOpen: boolean;
  onClose: () => void;
  semesterSystem: 'tri' | 'bi';
  setSemesterSystem: (sys: 'tri' | 'bi') => void;
  customSemesterInput: string;
  setCustomSemesterInput: (val: string) => void;
  onApplySemester: (val: string) => void;
}

export const SemesterManageModal: React.FC<SemesterManageModalProps> = ({
  isOpen,
  onClose,
  semesterSystem,
  setSemesterSystem,
  customSemesterInput,
  setCustomSemesterInput,
  onApplySemester,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full p-5 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#990000]" />
            <h3 className="text-base font-bold text-slate-900">Manage Semester Routine</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {/* Semester Structure System (Bi vs Tri) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Academic Structure / System
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setSemesterSystem('tri');
                  try {
                    localStorage.setItem('dailycampus_semester_system', 'tri');
                  } catch {}
                }}
                className={`py-2 px-3 rounded-lg border text-xs font-bold transition-all text-center cursor-pointer ${
                  semesterSystem === 'tri'
                    ? 'border-[#990000] bg-red-50 text-[#990000] shadow-xs'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div>Tri-Semester</div>
                <div className="text-[10px] font-normal opacity-75">3 Terms / Year (Spring, Summer, Fall)</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSemesterSystem('bi');
                  try {
                    localStorage.setItem('dailycampus_semester_system', 'bi');
                  } catch {}
                }}
                className={`py-2 px-3 rounded-lg border text-xs font-bold transition-all text-center cursor-pointer ${
                  semesterSystem === 'bi'
                    ? 'border-[#990000] bg-red-50 text-[#990000] shadow-xs'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div>Bi-Semester</div>
                <div className="text-[10px] font-normal opacity-75">2 Terms / Year (e.g. Spring, Fall)</div>
              </button>
            </div>
          </div>

          {/* Quick Select Buttons */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Quick Select ({semesterSystem === 'tri' ? 'Tri-Semester' : 'Bi-Semester'})
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(semesterSystem === 'tri'
                ? ['Spring - 2026', 'Summer - 2026', 'Fall - 2026']
                : ['Spring - 2026', 'Fall - 2026', 'Winter - 2026', 'Summer - 2026']
              ).map(preset => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCustomSemesterInput(preset)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold border transition-all cursor-pointer ${
                    customSemesterInput === preset
                      ? 'bg-[#990000] text-white border-[#990000]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Semester Name (Custom / Edit)
            </label>
            <input
              type="text"
              value={customSemesterInput}
              onChange={e => setCustomSemesterInput(e.target.value)}
              placeholder="e.g. Fall - 2026, Summer - 2026, Winter - 2026"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              This name will display on the top banner, spreadsheet headers, CSV downloads, and print pages.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 border border-slate-300 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onApplySemester(customSemesterInput)}
              className="px-4 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              Save & Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

