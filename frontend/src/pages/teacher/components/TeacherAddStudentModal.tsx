import React, { useState, useMemo } from 'react';
import {
  UserPlus,
  Search,
  X,
  Check,
  AlertCircle,
  GraduationCap,
  Sparkles,
  RefreshCw,
  BookOpen,
} from 'lucide-react';
import { useGetStudentsQuery } from '../../../features/identity/identityApi';
import { useAddStudentByRollMutation } from '../../../features/academics/academicsApi';

interface TeacherAddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseCode: string;
  courseTitle: string;
  batch: string;
  section: string;
  teacherDeptCode: string;
  courseAssignmentId?: string;
  onStudentAdded?: (student: any) => void;
}

export const TeacherAddStudentModal: React.FC<TeacherAddStudentModalProps> = ({
  isOpen,
  onClose,
  courseCode,
  courseTitle,
  batch,
  section,
  teacherDeptCode,
  courseAssignmentId,
  onStudentAdded,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [registrationType, setRegistrationType] = useState<
    'RETAKE' | 'RECOURSE' | 'IMPROVEMENT' | 'REGULAR'
  >('RETAKE');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // 1. Live Student Search across institutional DB
  const { data: searchApiData, isFetching: isSearching } = useGetStudentsQuery(
    {
      search: searchQuery.trim(),
    },
    { skip: searchQuery.trim().length < 1 }
  );

  const [addStudentMutation, { isLoading: isSubmitting }] = useAddStudentByRollMutation();

  const searchResults = useMemo(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 1) return [];
    const list: any[] = searchApiData?.students || [];
    return list.slice(0, 10); // Top 10 matches
  }, [searchApiData, searchQuery]);

  if (!isOpen) return null;

  const handleSelectCandidate = (student: any) => {
    setSelectedStudent(student);
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleEnroll = async () => {
    if (!selectedStudent) {
      setErrorMessage('Please search and select a student first.');
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');

    try {
      const roll = (selectedStudent.studentId || selectedStudent.roll || '').toString().trim();
      const res = await addStudentMutation({
        courseAssignmentId,
        studentIdRoll: roll,
        registrationType,
        courseCode,
        batch,
        section,
        deptCode: teacherDeptCode,
      }).unwrap();

      const studentName =
        selectedStudent.userId?.name || selectedStudent.name || `Student ${roll}`;
      const originalBatch =
        selectedStudent.admissionBatchId?.batchName ||
        selectedStudent.admissionBatchId?.batchCode ||
        selectedStudent.currentBatchId?.batchName ||
        selectedStudent.currentBatchId?.batchCode ||
        '';

      setSuccessMessage(
        res.message || `Student ${studentName} successfully added as ${registrationType}!`
      );

      if (onStudentAdded) {
        onStudentAdded({
          id: selectedStudent._id,
          roll,
          name: studentName,
          batch,
          section,
          originalBatch,
          registrationType,
          status: 'APPROVED',
          registrationId: res.registration?._id || res.registration?.registrationId,
        });
      }

      setTimeout(() => {
        onClose();
        setSelectedStudent(null);
        setSearchQuery('');
        setSuccessMessage('');
      }, 1200);
    } catch (err: any) {
      setErrorMessage(
        err?.data?.message || err?.message || 'Failed to enroll student. Please check database connection.'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-lg bg-white rounded-lg border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Strip */}
        <div className="bg-slate-50 border-b border-slate-200 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-red-100/80 border border-red-200 flex items-center justify-center text-[#990000]">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <span>Add Student to Course</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 font-bold uppercase">
                  Retake / Recourse
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                {courseCode} • Batch {batch} ({section})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 space-y-4 overflow-y-auto flex-1">
          {/* Target Course Info Box */}
          <div className="p-2.5 rounded bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-4 h-4 text-[#990000] shrink-0" />
              <div className="min-w-0">
                <span className="font-bold text-slate-800 block truncate">{courseTitle}</span>
                <span className="text-[11px] text-slate-500 font-mono">
                  Target: {courseCode} • Section {section}
                </span>
              </div>
            </div>
            <span className="shrink-0 font-mono font-bold text-slate-700 text-[11px] bg-white border border-slate-200 px-2 py-0.5 rounded">
              Batch {batch}
            </span>
          </div>

          {/* Registration Type Switcher */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              Enrollment Registration Type:
            </label>
            <div className="grid grid-cols-4 gap-1.5 text-xs font-semibold">
              {(['RETAKE', 'RECOURSE', 'IMPROVEMENT', 'REGULAR'] as const).map((type) => {
                const isActive = registrationType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setRegistrationType(type)}
                    className={`py-1.5 px-2 rounded text-center transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-[#990000] text-white border-[#990000] shadow-2xs font-bold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-500">
              {registrationType === 'RETAKE' && 'For students repeating this course from a previous batch.'}
              {registrationType === 'RECOURSE' && 'For students retaking the full course with new classes & attendance.'}
              {registrationType === 'IMPROVEMENT' && 'For students looking to improve their existing grade.'}
              {registrationType === 'REGULAR' && 'Standard regular enrollment for this section.'}
            </p>
          </div>

          {/* Search Box */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              Search Student (By Roll ID or Name):
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedStudent(null);
                  setErrorMessage('');
                }}
                placeholder="Type Student Roll (e.g. 20220104012) or Name..."
                className="w-full pl-8 pr-8 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#990000] focus:ring-1 focus:ring-[#990000]"
                autoFocus
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedStudent(null);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Live Search Results List */}
          {searchQuery.trim().length >= 1 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>Search Results:</span>
                {isSearching && (
                  <span className="flex items-center gap-1 text-[#990000]">
                    <RefreshCw className="w-3 h-3 animate-spin" /> Searching...
                  </span>
                )}
              </div>

              {searchResults.length === 0 && !isSearching ? (
                <div className="p-4 rounded border border-dashed border-slate-200 text-center text-xs text-slate-500 space-y-1">
                  <AlertCircle className="w-4 h-4 text-slate-400 mx-auto" />
                  <p>No student found matching "{searchQuery}"</p>
                  <p className="text-[10px] text-slate-400">
                    Verify the Student Roll number or spelling of the name.
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {searchResults.map((student) => {
                    const roll = student.studentId || student.roll || '';
                    const name = student.userId?.name || student.name || `Student ${roll}`;
                    const originalBatch =
                      student.admissionBatchId?.batchName ||
                      student.admissionBatchId?.batchCode ||
                      student.currentBatchId?.batchName ||
                      student.currentBatchId?.batchCode ||
                      student.batch ||
                      '';
                    const dept = student.departmentId?.shortCode || teacherDeptCode;
                    const sec = student.currentSection || student.section || 'A';
                    const isSelected = selectedStudent?.studentId === roll || selectedStudent?._id === student._id;

                    return (
                      <div
                        key={student._id || roll}
                        onClick={() => handleSelectCandidate(student)}
                        className={`p-2.5 rounded border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-red-50/60 border-[#990000] shadow-2xs'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-7 h-7 rounded flex items-center justify-center font-bold text-xs ${
                              isSelected
                                ? 'bg-[#990000] text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            <GraduationCap className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-slate-900 truncate">
                                {name}
                              </span>
                              <span className="font-mono font-bold text-[11px] text-[#990000] bg-red-50 px-1 rounded border border-red-200">
                                {roll}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono mt-0.5">
                              <span>Dept: {dept}</span>
                              <span>•</span>
                              <span>Orig: {originalBatch} ({sec})</span>
                            </div>
                          </div>
                        </div>

                        {isSelected ? (
                          <span className="p-1 rounded-full bg-[#990000] text-white shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-slate-500 group-hover:text-slate-900 shrink-0">
                            Select &rarr;
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Selected Student Confirmation Pill */}
          {selectedStudent && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1">
              <div className="flex items-center justify-between text-emerald-800 text-xs font-bold">
                <span className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Ready to enroll {registrationType}:
                </span>
                <span className="font-mono text-[11px]">{selectedStudent.studentId}</span>
              </div>
              <p className="text-xs text-slate-700">
                <strong className="text-slate-900">
                  {selectedStudent.userId?.name || selectedStudent.name}
                </strong>{' '}
                will be enrolled into{' '}
                <span className="font-mono font-bold text-[#990000]">{courseCode}</span> (Batch {batch}, Section {section}).
              </p>
            </div>
          )}

          {/* Messages */}
          {errorMessage && (
            <div className="p-2.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-2.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-200 p-3.5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-3.5 py-1.5 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleEnroll}
            disabled={!selectedStudent || isSubmitting}
            className="px-4 py-1.5 rounded bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Enrolling...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-3.5 h-3.5" />
                <span>Enroll Student ({registrationType})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TeacherAddStudentModal;
