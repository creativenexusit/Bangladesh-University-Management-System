import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users } from 'lucide-react';
import { FacultyRoutineListView } from './routine/FacultyRoutineListView';
import { MyClassRoutineTeacher, TargetFaculty } from './routine/MyClassRoutineTeacher';

interface FacultyPageViewProps {
  onBack?: () => void;
}

export const FacultyPageView: React.FC<FacultyPageViewProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const [selectedFaculty, setSelectedFaculty] = useState<TargetFaculty | null>(null);

  const handleBack = onBack || (() => navigate('/'));

  // If viewing a specific faculty's full weekly class routine
  if (selectedFaculty) {
    return (
      <div className="w-full min-h-[calc(100vh-64px)] bg-[#f8fafc] flex flex-col font-sans select-none pb-24 md:pb-12">
        <div className="w-full max-w-5xl mx-auto px-4 py-6 flex-1">
          <MyClassRoutineTeacher
            targetTeacher={selectedFaculty}
            onBack={() => setSelectedFaculty(null)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[calc(100vh-64px)] bg-[#f8fafc] flex flex-col font-sans select-none pb-24 md:pb-12">
      <div className="w-full max-w-5xl mx-auto px-4 py-6 flex-1 space-y-4">
        {/* Header: Left Back button, Right Title */}
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors shadow-2xs cursor-pointer"
            title="Back to Home"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4 text-slate-700" />
            <span className="text-xs font-bold text-slate-700">Back</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-red-50 text-[#990000] border border-red-200 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4 text-[#990000]" />
            </div>
            <div className="text-right">
              <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-none">
                Faculty Directory
              </h1>

            </div>
          </div>
        </div>

        {/* Faculty Routine & Directory List */}
        <FacultyRoutineListView
          onSelectFaculty={(faculty) => setSelectedFaculty(faculty)}
        />
      </div>
    </div>
  );
};

export default FacultyPageView;
