import React, { useState, useEffect } from 'react';
import { useAppSelector } from '../../../app/hooks';
import { CurriculumAccordion, CurriculumData, CurriculumTermItem } from '../../../components/reusable/CurriculumAccordion';
import { useGetCurriculumQuery, useCreateCurriculumMutation } from '../../../features/operations';
import { offlineDB } from '../../../services/db';
import { useToast } from '../../../components/common/Toast';
import { X } from 'lucide-react';

const INITIAL_BI_SEMESTER: CurriculumData = {
  departmentName: 'Department of Computer Science & Engineering',
  degreeName: 'B.Sc. in Computer Science & Engineering',
  systemType: 'BI_SEMESTER',
  totalCredits: 148,
  terms: [
    {
      termNumber: 1,
      termName: 'Year 1 Term 1 (Spring)',
      year: 1,
      courses: [
        { courseCode: 'CSE101', courseTitle: 'Structured Programming Language', creditHours: 3.0, courseType: 'THEORY' },
        { courseCode: 'CSE102', courseTitle: 'Structured Programming Language Lab', creditHours: 1.5, courseType: 'LAB' },
        { courseCode: 'MATH101', courseTitle: 'Differential and Integral Calculus', creditHours: 3.0, courseType: 'THEORY' },
        { courseCode: 'ENG101', courseTitle: 'English Communication Skills', creditHours: 3.0, courseType: 'THEORY' },
      ],
    },
    {
      termNumber: 2,
      termName: 'Year 1 Term 2 (Fall)',
      year: 1,
      courses: [
        { courseCode: 'CSE103', courseTitle: 'Discrete Mathematics', creditHours: 3.0, courseType: 'THEORY', prerequisites: ['CSE101'] },
        { courseCode: 'CSE104', courseTitle: 'Object Oriented Programming', creditHours: 3.0, courseType: 'THEORY', prerequisites: ['CSE101'] },
        { courseCode: 'CSE105', courseTitle: 'Object Oriented Programming Lab', creditHours: 1.5, courseType: 'LAB' },
        { courseCode: 'MATH103', courseTitle: 'Linear Algebra and Complex Variables', creditHours: 3.0, courseType: 'THEORY' },
      ],
    },
    {
      termNumber: 3,
      termName: 'Year 2 Term 1 (Spring)',
      year: 2,
      courses: [
        { courseCode: 'CSE201', courseTitle: 'Data Structures', creditHours: 3.0, courseType: 'THEORY', prerequisites: ['CSE101'] },
        { courseCode: 'CSE202', courseTitle: 'Data Structures Lab', creditHours: 1.5, courseType: 'LAB' },
        { courseCode: 'EEE201', courseTitle: 'Electrical Circuits & Devices', creditHours: 3.0, courseType: 'THEORY' },
      ],
    },
    {
      termNumber: 4,
      termName: 'Year 2 Term 2 (Fall)',
      year: 2,
      courses: [
        { courseCode: 'CSE205', courseTitle: 'Algorithms Analysis & Design', creditHours: 3.0, courseType: 'THEORY', prerequisites: ['CSE201'] },
        { courseCode: 'CSE206', courseTitle: 'Algorithms Lab', creditHours: 1.5, courseType: 'LAB' },
        { courseCode: 'CSE207', courseTitle: 'Database Management Systems', creditHours: 3.0, courseType: 'THEORY' },
      ],
    },
    {
      termNumber: 5,
      termName: 'Year 3 Term 1 (Spring)',
      year: 3,
      courses: [
        { courseCode: 'CSE301', courseTitle: 'Operating Systems', creditHours: 3.0, courseType: 'THEORY' },
        { courseCode: 'CSE302', courseTitle: 'Operating Systems Lab', creditHours: 1.5, courseType: 'LAB' },
        { courseCode: 'CSE303', courseTitle: 'Microprocessors & Assembly', creditHours: 3.0, courseType: 'THEORY' },
      ],
    },
    {
      termNumber: 6,
      termName: 'Year 3 Term 2 (Fall)',
      year: 3,
      courses: [
        { courseCode: 'CSE305', courseTitle: 'Computer Networks', creditHours: 3.0, courseType: 'THEORY' },
        { courseCode: 'CSE306', courseTitle: 'Computer Networks Lab', creditHours: 1.5, courseType: 'LAB' },
        { courseCode: 'CSE307', courseTitle: 'Software Engineering', creditHours: 3.0, courseType: 'THEORY' },
      ],
    },
    {
      termNumber: 7,
      termName: 'Year 4 Term 1 (Spring)',
      year: 4,
      courses: [
        { courseCode: 'CSE400A', courseTitle: 'Final Year Capstone Project Part I', creditHours: 2.0, courseType: 'PROJECT' },
        { courseCode: 'CSE401', courseTitle: 'Artificial Intelligence & Machine Learning', creditHours: 3.0, courseType: 'THEORY' },
        { courseCode: 'CSE402', courseTitle: 'AI & Machine Learning Lab', creditHours: 1.5, courseType: 'LAB' },
      ],
    },
    {
      termNumber: 8,
      termName: 'Year 4 Term 2 (Fall)',
      year: 4,
      courses: [
        { courseCode: 'CSE400B', courseTitle: 'Final Year Capstone Project Part II', creditHours: 4.0, courseType: 'PROJECT' },
        { courseCode: 'CSE415', courseTitle: 'Cyber Security & Cryptography', creditHours: 3.0, courseType: 'THEORY' },
      ],
    },
  ],
};

const INITIAL_TRI_SEMESTER: CurriculumData = {
  departmentName: 'Department of Computer Science & Engineering',
  degreeName: 'B.Sc. in CSE (Tri-Semester Model)',
  systemType: 'TRI_SEMESTER',
  totalCredits: 144,
  terms: Array.from({ length: 12 }, (_, i) => {
    const termNum = i + 1;
    const year = Math.ceil(termNum / 3);
    const sub = termNum % 3 === 1 ? 'Spring' : termNum % 3 === 2 ? 'Summer' : 'Fall';
    return {
      termNumber: termNum,
      termName: `Year ${year} Term ${termNum} (${sub})`,
      year,
      courses: [
        { courseCode: `CSE${termNum}01`, courseTitle: `Core Subject Level ${termNum}`, creditHours: 3.0, courseType: 'THEORY' },
        { courseCode: `CSE${termNum}02`, courseTitle: `Practical Lab Level ${termNum}`, creditHours: 1.5, courseType: 'LAB' },
      ],
    };
  }),
};

export const CurriculumViewerPage: React.FC = () => {
  const { user } = useAppSelector(state => state.auth);
  const isCoordinator = user?.role === 'DEPT_ADMIN' || user?.role === 'CENTRAL_ADMIN';

  const [systemType, setSystemType] = useState<'BI_SEMESTER' | 'TRI_SEMESTER'>('BI_SEMESTER');
  const [curriculum, setCurriculum] = useState<CurriculumData>(INITIAL_BI_SEMESTER);
  const [isOfflineCached, setIsOfflineCached] = useState(false);

  // Add Course Modal State
  const [addCourseModal, setAddCourseModal] = useState<{ isOpen: boolean; termNumber: number }>({
    isOpen: false,
    termNumber: 1,
  });
  const [newCode, setNewCode] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newCredits, setNewCredits] = useState('3.0');
  const [newType, setNewType] = useState<'THEORY' | 'LAB' | 'PROJECT'>('THEORY');

  const { data: serverCurriculum } = useGetCurriculumQuery(user?.departmentId || 'CSE');

  useEffect(() => {
    if (systemType === 'BI_SEMESTER') {
      setCurriculum(INITIAL_BI_SEMESTER);
    } else {
      setCurriculum(INITIAL_TRI_SEMESTER);
    }
  }, [systemType]);

  const { showToast } = useToast();

  const handleAddCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode || !newTitle) return;

    setCurriculum(prev => ({
      ...prev,
      terms: prev.terms.map(t => {
        if (t.termNumber === addCourseModal.termNumber) {
          return {
            ...t,
            courses: [
              ...t.courses,
              {
                courseCode: newCode,
                courseTitle: newTitle,
                creditHours: parseFloat(newCredits) || 3.0,
                courseType: newType,
              },
            ],
          };
        }
        return t;
      }),
    }));

    showToast(`Added ${newCode} to Term ${addCourseModal.termNumber}`, 'success');
    setNewCode('');
    setNewTitle('');
    setAddCourseModal({ isOpen: false, termNumber: 1 });
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Curriculum Plan</h2>

        {/* Bi vs Tri Semester Toggle */}
        <div className="flex bg-slate-100 p-0.5 rounded border border-slate-200">
          <button
            onClick={() => setSystemType('BI_SEMESTER')}
            className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
              systemType === 'BI_SEMESTER' ? 'bg-[#990000] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bi-Semester (2/yr)
          </button>
          <button
            onClick={() => setSystemType('TRI_SEMESTER')}
            className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
              systemType === 'TRI_SEMESTER' ? 'bg-[#990000] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tri-Semester (3/yr)
          </button>
        </div>
      </div>

      {/* Accordion Component */}
      <CurriculumAccordion
        curriculum={curriculum}
        canEdit={isCoordinator}
        onAddCourse={termNum => setAddCourseModal({ isOpen: true, termNumber: termNum })}
      />

      {/* Coordinator Add Course Modal */}
      {addCourseModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddCourseSubmit}
            className="bg-white border border-slate-200 w-full max-w-sm rounded p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Add Course to Term {addCourseModal.termNumber}
              </h3>
              <button
                type="button"
                onClick={() => setAddCourseModal({ isOpen: false, termNumber: 1 })}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">
                Course Code
              </label>
              <input
                type="text"
                required
                value={newCode}
                onChange={e => setNewCode(e.target.value)}
                placeholder="e.g. CSE203"
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">
                Course Title
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="e.g. Data Structures & Algorithms"
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">
                  Credit Hours
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={newCredits}
                  onChange={e => setNewCredits(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">
                  Type
                </label>
                <select
                  value={newType}
                  onChange={e => setNewType(e.target.value as any)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:border-[#990000]"
                >
                  <option value="THEORY">THEORY</option>
                  <option value="LAB">LAB</option>
                  <option value="PROJECT">PROJECT</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddCourseModal({ isOpen: false, termNumber: 1 })}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white font-semibold rounded text-xs transition-colors"
              >
                Save Course
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
