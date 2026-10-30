import React, { useState } from 'react';
import { ChevronDown, Plus, BookOpen } from 'lucide-react';

export interface CurriculumCourseItem {
  courseCode: string;
  courseTitle: string;
  creditHours: number;
  courseType?: 'THEORY' | 'LAB' | 'PROJECT';
  prerequisites?: string[];
}

export interface CurriculumTermItem {
  termNumber: number;
  termName: string;
  year: number;
  courses: CurriculumCourseItem[];
}

export interface CurriculumData {
  departmentName: string;
  degreeName: string;
  systemType: 'BI_SEMESTER' | 'TRI_SEMESTER';
  totalCredits: number;
  terms: CurriculumTermItem[];
}

interface CurriculumAccordionProps {
  curriculum: CurriculumData;
  canEdit?: boolean;
  onEditTerm?: (term: CurriculumTermItem) => void;
  onAddCourse?: (termNumber: number) => void;
}

export const CurriculumAccordion: React.FC<CurriculumAccordionProps> = ({
  curriculum,
  canEdit = false,
  onAddCourse,
}) => {
  const [activeYear, setActiveYear] = useState<number>(1);
  const [openTerms, setOpenTerms] = useState<Record<number, boolean>>({ 1: true });

  const toggleTerm = (termNum: number) => {
    setOpenTerms(prev => ({ ...prev, [termNum]: !prev[termNum] }));
  };

  const years = [1, 2, 3, 4];
  const termsInActiveYear = curriculum.terms.filter(t => t.year === activeYear);

  return (
    <div className="space-y-3">
      {/* Header Info */}
      <div className="bg-white border border-slate-200 rounded p-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono text-[#990000] font-bold bg-red-50 px-2 py-0.5 rounded border border-red-200">
            {curriculum.systemType === 'BI_SEMESTER' ? 'Bi-Semester System' : 'Tri-Semester System'}
          </span>
          <span className="text-xs font-mono text-slate-700 font-bold bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
            Total {curriculum.totalCredits} Credits
          </span>
        </div>

        {/* Year Filter Tabs */}
        <div className="grid grid-cols-4 gap-1 mt-3 bg-slate-100 p-0.5 rounded border border-slate-200">
          {years.map(yr => (
            <button
              key={yr}
              onClick={() => setActiveYear(yr)}
              className={`py-1 text-xs font-semibold rounded transition-colors ${
                activeYear === yr
                  ? 'bg-[#990000] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Year {yr}
            </button>
          ))}
        </div>
      </div>

      {/* Terms Accordion */}
      <div className="space-y-2.5">
        {termsInActiveYear.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 bg-white rounded border border-slate-200">
            No terms defined for Year {activeYear}
          </div>
        ) : (
          termsInActiveYear.map(term => {
            const isOpen = !!openTerms[term.termNumber];
            const termTotalCredits = term.courses.reduce((sum, c) => sum + (c.creditHours || 0), 0);

            return (
              <div
                key={term.termNumber}
                className="bg-white border border-slate-200 rounded overflow-hidden"
              >
                {/* Term Header */}
                <button
                  type="button"
                  onClick={() => toggleTerm(term.termNumber)}
                  className="w-full flex items-center justify-between p-3.5 text-left hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded bg-red-50 border border-red-200 text-[#990000] font-bold text-xs flex items-center justify-center">
                      T{term.termNumber}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{term.termName}</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 font-mono font-medium">
                      {termTotalCredits} Credits
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </div>
                </button>

                {/* Term Courses List */}
                {isOpen && (
                  <div className="px-3.5 pb-3.5 border-t border-slate-100 pt-3 space-y-2">
                    {term.courses.map((course, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between bg-slate-50 p-2.5 rounded border border-slate-200"
                      >
                        <div className="flex-1 min-w-0 pr-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold text-[#990000]">
                              {course.courseCode}
                            </span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold border ${
                              course.courseType === 'LAB'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}>
                              {course.courseType || 'THEORY'}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-slate-800 truncate mt-0.5">{course.courseTitle}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className="text-xs font-bold text-slate-900">{course.creditHours}</span>
                          <span className="text-[10px] text-slate-500 ml-0.5">Cr</span>
                        </div>
                      </div>
                    ))}

                    {canEdit && (
                      <button
                        onClick={() => onAddCourse && onAddCourse(term.termNumber)}
                        className="w-full py-2 mt-1 text-xs font-semibold text-[#990000] bg-red-50 hover:bg-red-100 border border-red-200 rounded transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Course to Term</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
