import React from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { CampusRole } from '../CampusTypes';
import { DepartmentListView } from './routine/DepartmentListView';
import { BatchSectionListView } from './routine/BatchSectionListView';
import { RoutineScheduleView } from './routine/RoutineScheduleView';
import { MyClassRoutine } from './routine/MyClassRoutine';
import { MyClassRoutineTeacher } from './routine/MyClassRoutineTeacher';

interface RoutinePageViewProps {
  role?: CampusRole;
  onBack?: () => void;
}

export const RoutinePageView: React.FC<RoutinePageViewProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { deptCode, batch, section } = useParams<{
    deptCode?: string;
    batch?: string;
    section?: string;
  }>();

  // Normalize batch and section from params if present
  const cleanBatch = batch ? batch.replace(/^batch-?/i, '').trim() : '';
  const cleanSection = section ? section.replace(/^section-?/i, '').trim().toUpperCase() : '';
  const cleanDept = deptCode ? deptCode.trim() : '';

  // Determine special views
  const isMyRoutine = location.pathname.startsWith('/routine/my') || cleanDept.toLowerCase() === 'my';
  const isTeacherRoutine =
    location.pathname.startsWith('/routine/teacher') ||
    cleanDept.toLowerCase() === 'teacher';
  const isFacultyDirectory =
    location.pathname.startsWith('/routine/faculty') ||
    cleanDept.toLowerCase() === 'faculty';

  return (
    <div className="w-full min-h-[calc(100vh-64px)] bg-[#f8fafc] flex flex-col font-sans select-none pb-24">
      <div className="w-full max-w-5xl mx-auto px-4 py-6 flex-1">
        {isMyRoutine ? (
          /* PERSONAL STUDENT ROUTINE VIEW */
          <MyClassRoutine onBack={() => navigate('/routine')} />
        ) : isTeacherRoutine ? (
          /* TEACHER CLASS ROUTINE VIEW */
          <MyClassRoutineTeacher onBack={() => navigate('/routine')} />
        ) : isFacultyDirectory ? (
          /* PUBLIC FACULTY ROUTINE DIRECTORY VIEW */
          <DepartmentListView
            initialTab="faculty"
            onSelectDepartment={(code) => navigate(`/routine/${code.toLowerCase()}`)}
            onBack={onBack ? onBack : () => navigate('/')}
          />
        ) : cleanDept && cleanBatch && cleanSection ? (
          /* LEVEL 3: ROUTINE SCHEDULE VIEW */
          <RoutineScheduleView
            deptCode={cleanDept}
            batch={cleanBatch}
            section={cleanSection}
            onSelectSection={(sec) =>
              navigate(`/routine/${cleanDept.toLowerCase()}/batch-${cleanBatch}/section-${sec}`)
            }
            onBack={() => navigate(`/routine/${cleanDept.toLowerCase()}`)}
          />
        ) : cleanDept ? (
          /* LEVEL 2: BATCH & SECTION LIST VIEW */
          <BatchSectionListView
            deptCode={cleanDept}
            onSelectBatchSection={(batchNum, sec) =>
              navigate(`/routine/${cleanDept.toLowerCase()}/batch-${batchNum}/section-${sec}`)
            }
            onBack={() => navigate('/routine')}
          />
        ) : (
          /* LEVEL 1: DEPARTMENT LIST VIEW */
          <DepartmentListView
            onSelectDepartment={(code) => navigate(`/routine/${code.toLowerCase()}`)}
            onBack={onBack ? onBack : () => navigate('/')}
          />
        )}
      </div>
    </div>
  );
};

export default RoutinePageView;
