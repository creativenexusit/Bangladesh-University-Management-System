import React, { useMemo } from 'react';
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
  const routeParams = useParams<{
    deptCode?: string;
    batch?: string;
    section?: string;
    '*'?: string;
  }>();

  // Smart resolution of Dept, Batch, and Section from:
  // 1. Path params: /routine/:deptCode/:batch/:section
  // 2. Key-value path segments: /routine/dept=cse/batch=56/section=A
  // 3. Query string params: /routine?dept=cse&batch=56&section=A
  const { cleanDept, cleanBatch, cleanSection } = useMemo(() => {
    const sp = new URLSearchParams(location.search);
    let dept = sp.get('dept') || '';
    let batch = sp.get('batch') || '';
    let section = sp.get('section') || sp.get('sec') || '';

    // Parse all segments from URL pathname
    const pathnameWithoutRoutine = location.pathname.replace(/^\/routine\/?/i, '');
    const segments = pathnameWithoutRoutine ? pathnameWithoutRoutine.split('/').filter(Boolean) : [];

    // Check for key=value or key-value patterns in path segments (e.g., dept=cse, dept-cse, batch=56, batch-56, section=A, section-A)
    for (const seg of segments) {
      if (/^dept[=-]/i.test(seg)) {
        dept = seg.replace(/^dept[=-]/i, '');
      } else if (/^batch[=-]/i.test(seg)) {
        batch = seg.replace(/^batch[=-]/i, '');
      } else if (/^(section|sec)[=-]/i.test(seg)) {
        section = seg.replace(/^(section|sec)[=-]/i, '');
      }
    }

    // Fallback to routeParams or positional segments if not explicitly set
    if (!dept) {
      dept = routeParams.deptCode || segments[0] || '';
    }
    if (!batch) {
      batch = routeParams.batch || (segments[1] && !/^(dept|batch|section|sec)[=-]/i.test(segments[1]) ? segments[1] : '') || '';
    }
    if (!section) {
      section = routeParams.section || (segments[2] && !/^(dept|batch|section|sec)[=-]/i.test(segments[2]) ? segments[2] : '') || '';
    }

    // Clean formatting
    const normDept = dept.replace(/^dept[=-]/i, '').trim();
    const normBatch = batch.replace(/^batch[=-]?/i, '').trim();
    const normSection = section.replace(/^(section|sec)[=-]?/i, '').trim().toUpperCase();

    return {
      cleanDept: normDept,
      cleanBatch: normBatch,
      cleanSection: normSection,
    };
  }, [location.pathname, location.search, routeParams]);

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
            onSelectDepartment={(code) => navigate(`/routine/dept-${code.toLowerCase()}`)}
            onBack={onBack ? onBack : () => navigate('/')}
          />
        ) : cleanDept && cleanBatch && cleanSection ? (
          /* LEVEL 3: ROUTINE SCHEDULE VIEW */
          <RoutineScheduleView
            deptCode={cleanDept}
            batch={cleanBatch}
            section={cleanSection}
            onSelectSection={(sec) =>
              navigate(`/routine/dept-${cleanDept.toLowerCase()}/batch-${cleanBatch}/section-${sec}`)
            }
            onBack={() => navigate(`/routine/dept-${cleanDept.toLowerCase()}`)}
          />
        ) : cleanDept ? (
          /* LEVEL 2: BATCH & SECTION LIST VIEW */
          <BatchSectionListView
            deptCode={cleanDept}
            onSelectBatchSection={(batchNum, sec) =>
              navigate(`/routine/dept-${cleanDept.toLowerCase()}/batch-${batchNum}/section-${sec}`)
            }
            onBack={() => navigate('/routine')}
          />
        ) : (
          /* LEVEL 1: DEPARTMENT LIST VIEW */
          <DepartmentListView
            onSelectDepartment={(code) => navigate(`/routine/dept-${code.toLowerCase()}`)}
            onBack={onBack ? onBack : () => navigate('/')}
          />
        )}
      </div>
    </div>
  );
};

export default RoutinePageView;
