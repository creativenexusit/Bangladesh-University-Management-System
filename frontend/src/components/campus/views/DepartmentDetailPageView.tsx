import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Users,
  BookOpen,
  GraduationCap,
  Calendar,
  Mail,
  Phone,
  Building2,
  Award,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Briefcase,
  Search,
  ChevronRight,
  ChevronLeft,
  Facebook,
  Youtube,
  Globe,
} from 'lucide-react';
import { CampusRole, ROLE_THEMES, getActiveCampusRole } from '../CampusTypes';
import {
  BU_DEPARTMENTS_DATA,
  DepartmentHubItem,
  getDepartmentOffices,
} from '../data/departmentHubData';
import {
  useGetDepartmentsQuery,
  useGetAllBatchesQuery,
  useGetCurriculumQuery,
  Batch,
  Department,
} from '../../../features/infrastructure/infrastructureApi';
import { useGetStudentsQuery, useGetTeachersQuery } from '../../../features/identity/identityApi';
import {
  DepartmentClubItem,
  DepartmentOfficeStaffItem,
  getDepartmentClubsFromStore,
  getDepartmentOfficesFromStore,
  getDepartmentCurriculumCourses,
} from '../../../features/admin/adminEntityStore';
import { getDepartmentCustomInfo } from '../../../pages/department/details';

interface DepartmentDetailPageViewProps {
  role?: CampusRole;
  onBack?: () => void;
}

export type DepartmentTabType =
  | 'info'
  | 'offices'
  | 'clubs'
  | 'teachers'
  | 'batches'
  | 'curriculum';

export const DepartmentDetailPageView: React.FC<DepartmentDetailPageViewProps> = ({
  role,
  onBack,
}) => {
  const navigate = useNavigate();
  const params = useParams<{ deptCode?: string; deptmentshort?: string; tab?: string }>();
  const location = useLocation();

  const isDeptmentPortal = location.pathname.startsWith('/deptment/') || location.pathname.startsWith('/dept-head/');

  const currentRole = role || getActiveCampusRole();
  const theme = ROLE_THEMES[currentRole];

  // Resolve target department ID from URL
  const targetDeptParam =
    params.deptCode ||
    params.deptmentshort ||
    (isDeptmentPortal ? location.pathname.split('/')[2] : '') ||
    (location.pathname.startsWith('/dept/') ? location.pathname.split('/')[2] : '') ||
    (location.pathname.startsWith('/department/') ? location.pathname.split('/')[2] : '') ||
    'cse';

  const department: DepartmentHubItem = useMemo(() => {
    const clean = targetDeptParam.toLowerCase().trim();
    return (
      BU_DEPARTMENTS_DATA.find(
        (d) =>
          d.id.toLowerCase() === clean ||
          d.code.toLowerCase() === clean ||
          (clean === 'css' && d.id === 'cse') ||
          (clean === 'architecture' && d.id === 'arch') ||
          (clean === 'arch' && d.id === 'arch') ||
          (clean === 'pharmacy' && d.id === 'pharm') ||
          (clean === 'pharma' && d.id === 'pharm') ||
          (clean === 'pharm' && d.id === 'pharm') ||
          (clean === 'mathematics' && d.id === 'math') ||
          (clean === 'math' && d.id === 'math') ||
          (clean === 'english' && d.id === 'eng') ||
          (clean === 'eng' && d.id === 'eng') ||
          (clean === 'economics' && d.id === 'econ') ||
          (clean === 'econ' && d.id === 'econ') ||
          (clean === 'sociology' && d.id === 'soc') ||
          (clean === 'soc' && d.id === 'soc')
      ) || BU_DEPARTMENTS_DATA[0]
    );
  }, [targetDeptParam]);

  // Live DB Queries
  const { data: deptsData } = useGetDepartmentsQuery(undefined);
  const matchedDbDept = useMemo(() => {
    const list: Department[] = (deptsData as any)?.departments || (deptsData as any)?.data || [];
    return list.find(
      (d) =>
        (d.shortCode && d.shortCode.toLowerCase() === department.code.toLowerCase()) ||
        (d.name && d.name.toLowerCase().includes(department.code.toLowerCase()))
    );
  }, [deptsData, department]);

  const { data: batchesData, isLoading: isBatchesLoading } = useGetAllBatchesQuery(
    matchedDbDept?._id ? { departmentId: matchedDbDept._id } : { deptCode: department.code }
  );

  const { data: studentsData } = useGetStudentsQuery(
    { deptCode: department.code },
    { refetchOnMountOrArgChange: true }
  );

  const { data: teachersData, isLoading: isTeachersLoading } = useGetTeachersQuery(
    matchedDbDept?._id,
    { skip: !matchedDbDept?._id }
  );

  const { data: curriculumData, isLoading: isCurriculumLoading } = useGetCurriculumQuery(
    matchedDbDept?._id || department.code,
    { skip: !matchedDbDept?._id && !department.code }
  );

  const [customInfo, setCustomInfo] = useState(() =>
    getDepartmentCustomInfo(department.code, matchedDbDept)
  );

  useEffect(() => {
    setCustomInfo(getDepartmentCustomInfo(department.code, matchedDbDept));
  }, [department.code, matchedDbDept]);

  // Determine current active subpage (tab) or null for main overview
  const rawTab = (
    params.tab ||
    (location.pathname.includes('/details/') ? location.pathname.split('/details/')[1] : '') ||
    (isDeptmentPortal ? location.pathname.split('/')[3] : '') ||
    (location.pathname.startsWith('/dept/') ? location.pathname.split('/')[3] : '') ||
    (location.pathname.startsWith('/department/') ? location.pathname.split('/')[3] : '') ||
    ''
  ).toLowerCase().replace(/\/.*$/, '');

  const normalizedRawTab =
    rawTab === 'club' ? 'clubs' : rawTab === 'dept-info' || rawTab === 'details' ? 'info' : rawTab;

  const validTabs: DepartmentTabType[] = [
    'info',
    'offices',
    'clubs',
    'teachers',
    'batches',
    'curriculum',
  ];

  const activeTab: DepartmentTabType | null = validTabs.includes(normalizedRawTab as DepartmentTabType)
    ? (normalizedRawTab as DepartmentTabType)
    : null;

  // Search filter for Faculty page
  const [facultyQuery, setFacultyQuery] = useState('');

  // Live Store lists
  const [clubsList, setClubsList] = useState<DepartmentClubItem[]>(() =>
    getDepartmentClubsFromStore(department.code)
  );

  const [officeStaffList, setOfficeStaffList] = useState<DepartmentOfficeStaffItem[]>(() =>
    getDepartmentOfficesFromStore(department.code)
  );

  // Sync custom info, clubs, office staff, and curriculum when store updates or storage events fire
  const [storeRevision, setStoreRevision] = useState(0);

  useEffect(() => {
    const refreshData = () => {
      setCustomInfo(getDepartmentCustomInfo(department.code, matchedDbDept));
      setClubsList(getDepartmentClubsFromStore(department.code));
      setOfficeStaffList(getDepartmentOfficesFromStore(department.code));
      setStoreRevision((v) => v + 1);
    };
    refreshData();
    window.addEventListener('bu-admin-store-updated', refreshData);
    window.addEventListener('bu-dept-info-updated', refreshData);
    window.addEventListener('storage', refreshData);
    return () => {
      window.removeEventListener('bu-admin-store-updated', refreshData);
      window.removeEventListener('bu-dept-info-updated', refreshData);
      window.removeEventListener('storage', refreshData);
    };
  }, [department.code, matchedDbDept]);

  // Navigate to subpage or back to hub
  const handleOpenSubpage = (tab: DepartmentTabType) => {
    if (isDeptmentPortal) {
      const code = (params.deptmentshort || params.deptCode || location.pathname.split('/')[2] || 'cse').toLowerCase();
      navigate(`/deptment/${code}/details/${tab}`);
      return;
    }
    const cleanDept = (params.deptCode || department.id || 'cse').toLowerCase();
    navigate(`/dept/${cleanDept}/${tab}`);
  };

  const handleBackToHub = () => {
    if (isDeptmentPortal) {
      const code = (params.deptmentshort || params.deptCode || location.pathname.split('/')[2] || 'cse').toLowerCase();
      navigate(`/deptment/${code}/details`);
      return;
    }
    const cleanDept = (params.deptCode || department.id || 'cse').toLowerCase();
    navigate(`/dept/${cleanDept}`);
  };

  const handleBackToDirectory =
    onBack ||
    (() => {
      if (isDeptmentPortal) {
        const code = (params.deptmentshort || params.deptCode || location.pathname.split('/')[2] || 'cse').toLowerCase();
        navigate(`/deptment/${code}`);
        return;
      }
      navigate('/dept');
    });

  const handleOpenRoutine = (batchNum?: string | number) => {
    if (batchNum) {
      navigate(`/routine?dept=${department.id}&batch=${batchNum}&section=A`);
    } else {
      navigate(`/routine?dept=${department.id}`);
    }
  };

  // Static fallback office room info
  const officeInfo = useMemo(() => getDepartmentOffices(department), [department]);

  // Live Teachers list from Database (NO demo data)
  const liveTeachers = useMemo(() => {
    const rawList = teachersData?.teachers;
    if (Array.isArray(rawList) && rawList.length > 0) {
      return rawList.map((t: any) => {
        const userName = t.userId?.name || t.name || 'Faculty Member';
        const initials =
          t.initials ||
          userName
            .split(' ')
            .filter(Boolean)
            .map((n: string) => n[0])
            .join('')
            .slice(0, 3)
            .toUpperCase();
        return {
          id: t._id,
          name: userName,
          designation: t.designation || 'Faculty Member',
          initials,
          room: t.roomNumber || '',
          email: t.officialEmail || t.userId?.email || '',
          phone: t.phone || '',
          role: t.category || t.userId?.departmentRole || '',
          avatar: t.avatar || '',
        };
      });
    }
    return [];
  }, [teachersData]);

  // Filtered teachers list based on search query
  const filteredTeachers = useMemo(() => {
    if (!facultyQuery.trim()) return liveTeachers;
    const q = facultyQuery.toLowerCase();
    return liveTeachers.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.designation.toLowerCase().includes(q) ||
        t.room.toLowerCase().includes(q) ||
        t.initials.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q)
    );
  }, [liveTeachers, facultyQuery]);

  // Unified Live Batches (Only real DB batches, strictly NO demo fallback)
  const liveBatches = useMemo(() => {
    const dbList: Batch[] = (batchesData as any)?.batches || [];
    if (dbList && dbList.length > 0) {
      return dbList.map((b) => {
        const cleanCode = b.batchCode || b.batchName.replace(/[^0-9]/g, '');
        return {
          id: b._id,
          batchNumber: cleanCode,
          name: b.batchName,
          currentSemester: `${b.currentSemester}${
            ['th', 'st', 'nd', 'rd'][(b.currentSemester % 100 - 20) % 10] ||
            ['th', 'st', 'nd', 'rd'][b.currentSemester % 100] ||
            'th'
          } Semester`,
          sections: b.sections && b.sections.length > 0 ? b.sections : ['A'],
          advisorName: (b as any).advisorName || (b as any).advisor || '',
        };
      });
    }
    return [];
  }, [batchesData]);

  // Live Students & CR lookup
  const liveStudents: any[] = useMemo(() => {
    return (
      studentsData?.students ||
      (studentsData as any)?.data ||
      (Array.isArray(studentsData) ? studentsData : [])
    );
  }, [studentsData]);

  // Get CRs for a batch strictly from real enrolled students
  const getBatchCRStudents = (batchNumber: string) => {
    const cleanNum = batchNumber.replace(/[^0-9]/g, '');
    const crList = liveStudents.filter((s) => {
      const bObj = s.currentBatchId || s.admissionBatchId || {};
      const bCode = (bObj.batchCode || bObj.batchName || s.batch || '').replace(/[^0-9]/g, '');
      return bCode === cleanNum && s.isCR === true;
    });

    if (crList.length > 0) {
      return crList.map((s) => {
        const user = s.userId || {};
        return {
          id: s._id,
          name: user.name || 'CR',
          role: `Batch ${batchNumber} CR`,
          phone: s.phone || '',
          section: s.currentSection || 'A',
        };
      });
    }

    return [];
  };

  // Live Curriculum grouped by semesters - Uses real database curriculum or store courses
  const liveCurriculumSemesters = useMemo(() => {
    // 1. Primary source: Database Curriculum (Only show semesters that have actual courses)
    const dbStructure = curriculumData?.curriculum?.structure;
    if (Array.isArray(dbStructure) && dbStructure.length > 0) {
      return dbStructure
        .filter((sem) => Array.isArray(sem.courses) && sem.courses.length > 0)
        .map((sem) => {
          const totalCreds = (sem.courses || []).reduce((acc, c) => acc + (Number(c.credit) || 0), 0);
          return {
            semesterNumber: sem.semesterNumber,
            semesterName: sem.semesterTitle || `Semester ${sem.semesterNumber}`,
            totalCredits: Math.round(totalCreds * 10) / 10,
            courses: (sem.courses || []).map((c) => ({
              code: c.code,
              title: c.title,
              credit: c.credit,
              type: c.type === 'LAB' ? 'Lab' : c.type === 'THEORY' ? 'Theory' : c.type || 'Theory',
              prerequisite: c.prerequisite || undefined,
              syllabusOverview: c.syllabusOverview || undefined,
            })),
          };
        });
    }

    // 2. Secondary source: Admin Entity Store courses (if any configured)
    const rawCourses = getDepartmentCurriculumCourses(department.code);
    if (rawCourses && rawCourses.length > 0) {
      const groups = new Map<string, {
        semesterNumber: number;
        semesterName: string;
        totalCredits: number;
        courses: {
          code: string;
          title: string;
          credit: number;
          type: string;
          prerequisite?: string;
          syllabusOverview?: string;
        }[];
      }>();

      rawCourses.forEach((c) => {
        const key = c.semesterName || `Semester ${c.semesterNumber || 1}`;
        if (!groups.has(key)) {
          groups.set(key, {
            semesterNumber: c.semesterNumber || 1,
            semesterName: key,
            totalCredits: 0,
            courses: [],
          });
        }
        const g = groups.get(key)!;
        g.courses.push({
          code: c.courseCode,
          title: c.courseTitle,
          credit: c.credits,
          type: c.type || 'Theory',
          prerequisite: Array.isArray(c.prerequisites) ? c.prerequisites.join(', ') : undefined,
          syllabusOverview: c.syllabusOverview,
        });
        g.totalCredits = Math.round((g.totalCredits + (Number(c.credits) || 0)) * 10) / 10;
      });

      return Array.from(groups.values())
        .filter((g) => g.courses.length > 0)
        .sort((a, b) => a.semesterNumber - b.semesterNumber);
    }

    // Strictly NO demo data fallback!
    return [];
  }, [curriculumData, department.code, storeRevision]);

  // Real curriculum total credits
  const totalCurriculumCredits = useMemo(() => {
    if (curriculumData?.curriculum?.totalCredits) {
      return curriculumData.curriculum.totalCredits;
    }
    const sum = liveCurriculumSemesters.reduce((acc, sem) => acc + sem.totalCredits, 0);
    return sum > 0 ? Math.round(sum * 10) / 10 : (department.totalCredits || 0);
  }, [curriculumData, liveCurriculumSemesters, department.totalCredits]);

  // Clean modules cards list - NO SUBTITLES
  const categoryModules = [
    { id: 'info' as DepartmentTabType, title: 'Info', icon: Building2 },
    { id: 'offices' as DepartmentTabType, title: 'Offices', icon: Briefcase },
    { id: 'clubs' as DepartmentTabType, title: 'Club', icon: Award },
    { id: 'teachers' as DepartmentTabType, title: 'Teachers', icon: Users },
    { id: 'batches' as DepartmentTabType, title: 'Batches & CRs', icon: GraduationCap },
    { id: 'curriculum' as DepartmentTabType, title: 'Curriculum', icon: BookOpen },
  ];

  const currentModule = activeTab ? categoryModules.find((m) => m.id === activeTab) : null;

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans pb-28">
      {/* 1. STICKY SUB NAVBAR (Docks below desktop fixed navbar at sm:top-16, Full width max-w-7xl) */}
      <div className="sticky top-0 sm:top-16 z-30 bg-white border-b border-slate-200 shadow-sm">
        {/* Top Header Row */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={activeTab ? handleBackToHub : handleBackToDirectory}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors border border-slate-200 shrink-0 cursor-pointer"
              title={activeTab ? `Back to ${department.name} Overview` : 'All Departments'}
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{activeTab ? 'Overview' : 'All Departments'}</span>
            </button>

            <div className="min-w-0 flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-[#990000] bg-red-50 px-2.5 py-1 rounded border border-red-200 shrink-0">
                {department.code}
              </span>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {department.name}
                {currentModule ? (
                  <span className="font-normal text-slate-500 ml-1.5 hidden sm:inline">
                    / {currentModule.title}
                  </span>
                ) : null}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleOpenRoutine()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white font-semibold text-xs bg-[#990000] hover:bg-[#7a0000] transition-colors cursor-pointer shadow-sm"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Routine</span>
            </button>
          </div>
        </div>

        {/* Subpage Tabs Navigation Strip - Full width max-w-7xl */}
        <div className="border-t border-slate-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1.5 overflow-x-auto py-2 no-scrollbar">
            <button
              onClick={handleBackToHub}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                !activeTab
                  ? 'bg-[#990000] text-white shadow-sm ring-1 ring-[#990000]'
                  : 'text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <span>Overview</span>
            </button>

            {categoryModules.map((item) => (
              <button
                key={item.id}
                onClick={() => handleOpenSubpage(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-[#990000] text-white shadow-sm ring-1 ring-[#990000]'
                    : 'text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                <span>{item.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. BODY CONTENT (Full layout width max-w-7xl) */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5 flex-1">
        {/* If on Main Overview (/dept/cse) */}
        {!activeTab && (
          <>
            {/* EXECUTIVE DEPARTMENT HERO CARD */}
            <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 space-y-3.5 shadow-sm">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#990000] bg-red-50 px-2 py-0.5 rounded border border-red-200">
                  {department.code} Department
                </span>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug mt-1.5">
                  {department.fullName}
                </h2>
              </div>

              {/* Quick Key Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                {/* Head of Department */}
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Head of Dept</span>
                  <strong className="text-slate-800 text-xs truncate block mt-0.5">
                    {customInfo.headName || matchedDbDept?.headName || 'Not appointed'}
                  </strong>
                  {(customInfo.headPhone || matchedDbDept?.headContact) ? (
                    <a
                      href={`tel:${customInfo.headPhone || matchedDbDept?.headContact}`}
                      className="font-mono font-bold text-[11px] text-[#990000] hover:underline flex items-center gap-1 mt-1 truncate"
                    >
                      <Phone className="w-3 h-3 shrink-0" />
                      <span className="truncate">{customInfo.headPhone || matchedDbDept?.headContact}</span>
                    </a>
                  ) : (
                    <span className="text-[11px] text-slate-400 italic block mt-1">No phone</span>
                  )}
                </div>

                {/* Office Location */}
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Office</span>
                  <span className="text-slate-800 text-xs font-semibold block mt-0.5 truncate">
                    {(customInfo.officeRoom || matchedDbDept?.officeRoom || 'Room 401').split(',')[0]}
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium block mt-1 truncate">
                    {customInfo.building || matchedDbDept?.building || officeInfo.building}
                  </span>
                </div>

                {/* Total Credits */}
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Academics</span>
                  <span className="text-slate-800 text-xs font-bold block mt-0.5">{totalCurriculumCredits} Credits</span>
                  <span className="text-[10px] text-emerald-700 font-bold block mt-1">
                    {liveCurriculumSemesters.length || department.totalSemesters} Semesters
                  </span>
                </div>

                {/* Faculty & Batches */}
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Faculty & Batches</span>
                  <span className="text-slate-800 text-xs font-semibold block mt-0.5 truncate">
                    {liveTeachers.length} Faculty Members
                  </span>
                  <span className="text-[10px] text-[#990000] font-bold block mt-1">
                    {liveBatches.length} Batches
                  </span>
                </div>
              </div>
            </div>

            {/* CATEGORY MODULE CARDS GRID */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {categoryModules.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleOpenSubpage(item.id)}
                    className="group bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200 hover:border-[#990000]/50 hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between gap-3 shadow-sm"
                  >
                    <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-200 text-[#990000] flex items-center justify-center shrink-0 group-hover:bg-[#990000] group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="flex items-center justify-between gap-1">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#990000] transition-colors truncate">
                        {item.title}
                      </h4>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#990000] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
          {/* =============================================================== */}
          {/* SUBPAGE 0: DEPARTMENT INFO                                      */}
          {/* =============================================================== */}
          {activeTab === 'info' && (
            <div className="space-y-4">
              {/* About Department Card */}
              <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-2.5">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                  <Building2 className="w-4 h-4 text-[#990000]" />
                  <span>About {department.fullName}</span>
                </div>
                {customInfo.description ? (
                  <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line font-medium">
                    {customInfo.description}
                  </p>
                ) : (
                  <p className="text-xs text-slate-400 italic">
                    No description added yet.
                  </p>
                )}
              </div>

              {/* Head of Department Card */}
              <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 text-[#990000] flex items-center justify-center font-bold text-base">
                      {((customInfo.headName || matchedDbDept?.headName || 'H').charAt(0)).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        {customInfo.headName || matchedDbDept?.headName || 'Head of Department'}
                      </h3>
                      <p className="text-xs text-slate-600 font-medium">
                        {customInfo.headDesignation || (matchedDbDept?.headName ? 'Head of Department' : 'Not appointed')}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {/* Phone */}
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Phone className="w-4 h-4 text-[#990000] shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-500 font-semibold block">Phone</span>
                        {(customInfo.headPhone || matchedDbDept?.headContact) ? (
                          <a
                            href={`tel:${customInfo.headPhone || matchedDbDept?.headContact}`}
                            className="font-mono font-bold text-slate-800 hover:text-[#990000] truncate block"
                          >
                            {customInfo.headPhone || matchedDbDept?.headContact}
                          </a>
                        ) : (
                          <span className="text-slate-400 text-xs italic">Not provided</span>
                        )}
                      </div>
                    </div>
                    {(customInfo.headPhone || matchedDbDept?.headContact) && (
                      <div className="flex items-center gap-1 shrink-0">
                        <a
                          href={`tel:${customInfo.headPhone || matchedDbDept?.headContact}`}
                          className="w-7 h-7 rounded bg-white hover:bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200 transition-colors"
                          title="Call"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                        <a
                          href={`https://wa.me/88${(customInfo.headPhone || matchedDbDept?.headContact || '').replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-7 h-7 rounded bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition-colors"
                          title="WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Email */}
                  <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <Mail className="w-4 h-4 text-[#990000] shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-500 font-semibold block">Email</span>
                      {(customInfo.headEmail || matchedDbDept?.email) ? (
                        <a
                          href={`mailto:${customInfo.headEmail || matchedDbDept?.email}`}
                          className="font-mono font-semibold text-slate-800 hover:text-[#990000] truncate block"
                        >
                          {customInfo.headEmail || matchedDbDept?.email}
                        </a>
                      ) : (
                        <span className="text-slate-400 text-xs italic">Not provided</span>
                      )}
                    </div>
                  </div>

                  {/* Office Room */}
                  <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <MapPin className="w-4 h-4 text-[#990000] shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-500 font-semibold block">Office Room</span>
                      <span className="font-semibold text-slate-800 truncate block">
                        {customInfo.officeRoom || matchedDbDept?.officeRoom || 'Not specified'}
                      </span>
                    </div>
                  </div>

                  {/* Building */}
                  <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <Building2 className="w-4 h-4 text-[#990000] shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-500 font-semibold block">Building</span>
                      <span className="font-semibold text-slate-800 truncate block">
                        {customInfo.building || matchedDbDept?.building || 'Main Academic Building'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Location & Office Hours */}
              <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-2.5">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Location &amp; Office Hours
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-semibold block">Office Location</span>
                    <span className="font-bold text-slate-900 block mt-0.5">
                      {customInfo.officeRoom || matchedDbDept?.officeRoom || 'Department Office'}, {customInfo.building || matchedDbDept?.building || 'Main Building'}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-semibold block">Working Hours</span>
                    <span className="font-bold text-slate-900 block mt-0.5">
                      {officeInfo.officeHours.split('(')[0]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Academic Snapshot Card */}
              <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Academic Structure
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-[10px] uppercase text-slate-500 font-semibold block">Total Credits</span>
                    <span className="text-base font-black text-slate-900">{totalCurriculumCredits}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-[10px] uppercase text-slate-500 font-semibold block">Semesters</span>
                    <span className="text-base font-black text-emerald-700">{liveCurriculumSemesters.length || department.totalSemesters}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-[10px] uppercase text-slate-500 font-semibold block">Faculty</span>
                    <span className="text-base font-black text-slate-900">{liveTeachers.length}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-[10px] uppercase text-slate-500 font-semibold block">Batches</span>
                    <span className="text-base font-black text-[#990000]">{liveBatches.length}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SUBPAGE 1: TEACHERS & FACULTY (REAL DB DATA)                     */}
          {/* =============================================================== */}
          {activeTab === 'teachers' && (
            <div className="space-y-3">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={facultyQuery}
                  onChange={(e) => setFacultyQuery(e.target.value)}
                  placeholder="Search faculty by name, initials or designation..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#990000] focus:border-[#990000] transition-colors shadow-sm"
                />
              </div>

              {/* Faculty Cards */}
              <div className="space-y-2">
                {isTeachersLoading ? (
                  <div className="p-8 text-center bg-white rounded-xl border border-slate-200">
                    <p className="text-xs font-medium text-slate-500">Loading faculty members from database...</p>
                  </div>
                ) : filteredTeachers.length === 0 ? (
                  <div className="p-8 text-center bg-white rounded-xl border border-slate-200 space-y-2">
                    <Users className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="text-xs font-bold text-slate-700">
                      {facultyQuery ? 'No faculty members matching your search.' : 'No faculty members found for this department.'}
                    </p>
                  </div>
                ) : (
                  filteredTeachers.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => {
                        const slug = t.name
                          .toLowerCase()
                          .trim()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/(^-|-$)+/g, '');
                        const desigSlug = t.designation
                          .toLowerCase()
                          .trim()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/(^-|-$)+/g, '');
                        navigate(`/${department.id}/${slug}/${desigSlug}`);
                      }}
                      className="group bg-white rounded-xl p-3 sm:p-3.5 border border-slate-200 hover:border-[#990000]/40 transition-colors flex items-center justify-between gap-3 cursor-pointer shadow-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-lg flex items-center justify-center font-mono font-bold text-xs shrink-0 border border-red-200 bg-red-50 text-[#990000]">
                          {t.initials}
                        </div>

                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#990000] transition-colors truncate">
                            {t.name}
                          </h4>
                          <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5 flex-wrap">
                            <span>{t.designation}</span>
                            {t.room && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="font-mono">{t.room}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                        {t.phone && (
                          <a
                            href={`tel:${t.phone}`}
                            className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors"
                            title={`Call ${t.name}`}
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {t.email && (
                          <a
                            href={`mailto:${t.email}`}
                            className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors"
                            title={`Email ${t.name}`}
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          onClick={() => {
                            const slug = t.name
                              .toLowerCase()
                              .trim()
                              .replace(/[^a-z0-9]+/g, '-')
                              .replace(/(^-|-$)+/g, '');
                            const desigSlug = t.designation
                              .toLowerCase()
                              .trim()
                              .replace(/[^a-z0-9]+/g, '-')
                              .replace(/(^-|-$)+/g, '');
                            navigate(`/${department.id}/${slug}/${desigSlug}`);
                          }}
                          className="w-7 h-7 rounded text-white flex items-center justify-center transition-colors bg-[#990000] hover:bg-[#7a0000] cursor-pointer ml-0.5"
                          title="View Routine"
                        >
                          <Calendar className="w-3.5 h-3.5 text-white" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SUBPAGE 2: BATCHES & CLASS REPRESENTATIVES (REAL DB DATA)        */}
          {/* =============================================================== */}
          {activeTab === 'batches' && (
            <div className="space-y-3">
              {isBatchesLoading ? (
                <div className="p-8 text-center bg-white rounded-xl border border-slate-200">
                  <p className="text-xs font-medium text-slate-500">Loading batches from database...</p>
                </div>
              ) : liveBatches.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border border-slate-200 space-y-2">
                  <GraduationCap className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">No batches registered yet for this department.</p>
                </div>
              ) : (
                liveBatches.map((batch) => {
                  const batchCRs = getBatchCRStudents(batch.batchNumber);
                  return (
                    <div
                      key={batch.batchNumber}
                      className="bg-white rounded-xl p-4 border border-slate-200 space-y-3 shadow-sm"
                    >
                      {/* Batch Header */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-lg flex items-center justify-center font-mono font-bold text-xs shrink-0 border border-red-200 bg-red-50 text-[#990000]">
                            B{batch.batchNumber}
                          </div>
                          <div>
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                              {batch.name}
                            </h4>
                            <p className="text-[11px] text-slate-500 font-medium">
                              {batch.currentSemester}
                              {batch.advisorName ? (
                                <>
                                  {' '}• Advisor: <strong className="text-slate-700">{batch.advisorName}</strong>
                                </>
                              ) : null}
                            </p>
                          </div>
                        </div>

                        <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded border border-slate-200 shrink-0">
                          {batch.sections.length} {batch.sections.length === 1 ? 'Section' : 'Sections'}
                        </span>
                      </div>

                      {/* CRs Per Batch */}
                      <div>
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-amber-600" />
                          <span>Class Representatives (CR)</span>
                        </div>

                        {batchCRs.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {batchCRs.map((cr) => (
                              <div
                                key={cr.id}
                                className="bg-amber-50/50 rounded-lg p-2.5 border border-amber-200/80 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1">
                                    <span className="text-[9px] font-bold font-mono px-1 py-0.2 rounded border border-amber-300 bg-amber-100 text-amber-900">
                                      CR • Sec {cr.section || 'A'}
                                    </span>
                                    <span className="text-xs font-bold text-slate-900 truncate">
                                      {cr.name}
                                    </span>
                                  </div>
                                  <span className="text-[11px] font-mono text-slate-600 block mt-0.5">
                                    {cr.phone || 'No phone'}
                                  </span>
                                </div>

                                {cr.phone && (
                                  <div className="flex items-center gap-1 shrink-0">
                                    <a
                                      href={`tel:${cr.phone}`}
                                      className="w-7 h-7 rounded bg-white hover:bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200 transition-colors"
                                      title={`Call ${cr.name}`}
                                    >
                                      <Phone className="w-3.5 h-3.5" />
                                    </a>
                                    <a
                                      href={`https://wa.me/88${cr.phone.replace(/[^0-9]/g, '')}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="w-7 h-7 rounded bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition-colors"
                                      title={`WhatsApp ${cr.name}`}
                                    >
                                      <MessageCircle className="w-3.5 h-3.5" />
                                    </a>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-2.5 rounded-lg border border-dashed border-slate-200 bg-slate-50 text-center text-xs text-slate-400">
                            No CR selected yet for Batch {batch.batchNumber}.
                          </div>
                        )}
                      </div>

                      {/* Section Quick Links */}
                      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                        <span className="text-[11px] text-slate-400 font-medium">Sections:</span>
                        <div className="flex gap-1.5">
                          {batch.sections.map((sec) => (
                            <button
                              key={sec}
                              onClick={() =>
                                navigate(
                                  `/routine/dept-${department.id.toLowerCase()}/batch-${batch.batchNumber}/section-${sec}`
                                )
                              }
                              className="px-2.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold border border-slate-200 text-[11px] transition-colors cursor-pointer"
                            >
                              Sec {sec}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* =============================================================== */}
          {/* SUBPAGE 3: ACADEMIC CURRICULUM (REAL DB DATA)                    */}
          {/* =============================================================== */}
          {activeTab === 'curriculum' && (
            <div className="space-y-3.5">
              {isCurriculumLoading ? (
                <div className="p-8 text-center bg-white rounded-xl border border-slate-200">
                  <p className="text-xs font-medium text-slate-500">Loading curriculum from database...</p>
                </div>
              ) : liveCurriculumSemesters.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border border-slate-200 space-y-2">
                  <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">No curriculum courses found for this department.</p>
                </div>
              ) : (
                liveCurriculumSemesters.map((sem) => (
                  <div
                    key={sem.semesterName}
                    className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5 shadow-sm"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                        {sem.semesterName}
                      </h4>
                      <span className="text-xs font-bold text-emerald-700 font-mono">
                        {sem.totalCredits} Cr
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {sem.courses.map((course, idx) => (
                        <div
                          key={`${course.code}_${idx}`}
                          className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50 last:border-0 gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-xs text-[#990000] shrink-0">
                                {course.code}
                              </span>
                              <span className="text-slate-800 truncate font-semibold text-xs">
                                {course.title}
                              </span>
                            </div>
                            {course.syllabusOverview && (
                              <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                {course.syllabusOverview}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0 font-mono text-xs">
                            <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${
                              course.type === 'Lab'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}>
                              {course.type}
                            </span>
                            <span className="font-bold text-slate-700">
                              {course.credit} Cr
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* =============================================================== */}
          {/* SUBPAGE 4: CLUBS (PUBLIC VIEW)                                  */}
          {/* =============================================================== */}
          {activeTab === 'clubs' && (
            <div className="space-y-3.5">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide px-1">
                Department Clubs
              </h4>

              <div className="space-y-3">
                {clubsList.length === 0 ? (
                  <div className="p-8 text-center bg-white rounded-xl border border-slate-200 space-y-2">
                    <Award className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="text-xs font-bold text-slate-700">No clubs registered yet.</p>
                  </div>
                ) : (
                  clubsList.map((club) => (
                    <div
                      key={club.id}
                      className="bg-white rounded-xl p-4 border border-slate-200 space-y-3 hover:border-slate-300 transition-colors shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 leading-snug">
                            {club.name}
                          </h4>

                          {/* Social Links Bar */}
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            {club.facebookUrl && (
                              <a
                                href={club.facebookUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors"
                              >
                                <Facebook className="w-3.5 h-3.5 text-blue-600" />
                                <span>Facebook</span>
                              </a>
                            )}
                            {club.youtubeUrl && (
                              <a
                                href={club.youtubeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors"
                              >
                                <Youtube className="w-3.5 h-3.5 text-red-600" />
                                <span>YouTube</span>
                              </a>
                            )}
                            {club.websiteUrl && (
                              <a
                                href={club.websiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                              >
                                <Globe className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Website</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Contacts Display */}
                      {(club.contact1?.name || club.contact2?.name) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                          {club.contact1?.name && (
                            <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <span className="text-xs font-bold text-slate-800 truncate block">
                                  {club.contact1.name}
                                </span>
                                <span className="text-[11px] font-mono text-slate-500 block">
                                  {club.contact1.phone || 'No phone'}
                                </span>
                              </div>

                              {club.contact1.phone && (
                                <div className="flex items-center gap-1 shrink-0">
                                  <a
                                    href={`tel:${club.contact1.phone}`}
                                    className="w-7 h-7 rounded bg-white hover:bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200 transition-colors"
                                  >
                                    <Phone className="w-3.5 h-3.5" />
                                  </a>
                                  <a
                                    href={`https://wa.me/88${club.contact1.phone.replace(/[^0-9]/g, '')}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-7 h-7 rounded bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition-colors"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </a>
                                </div>
                              )}
                            </div>
                          )}

                          {club.contact2?.name && (
                            <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <span className="text-xs font-bold text-slate-800 truncate block">
                                  {club.contact2.name}
                                </span>
                                <span className="text-[11px] font-mono text-slate-500 block">
                                  {club.contact2.phone || 'No phone'}
                                </span>
                              </div>

                              {club.contact2.phone && (
                                <div className="flex items-center gap-1 shrink-0">
                                  <a
                                    href={`tel:${club.contact2.phone}`}
                                    className="w-7 h-7 rounded bg-white hover:bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200 transition-colors"
                                  >
                                    <Phone className="w-3.5 h-3.5" />
                                  </a>
                                  <a
                                    href={`https://wa.me/88${club.contact2.phone.replace(/[^0-9]/g, '')}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-7 h-7 rounded bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition-colors"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </a>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SUBPAGE 5: OFFICES (PUBLIC CLIENT VIEW)                         */}
          {/* =============================================================== */}
          {activeTab === 'offices' && (
            <div className="space-y-3.5">
              {/* Department Main Office Card */}
              <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white shrink-0 bg-[#990000]">
                    <Building2 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                      {department.name} Office
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      {officeInfo.officeRoom} • {officeInfo.building}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-semibold block">Hours</span>
                    <span className="text-slate-800 font-semibold text-xs block mt-0.5">{officeInfo.officeHours.split('(')[0]}</span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-semibold block">Contact</span>
                    <a
                      href={`tel:${officeInfo.contactPhone}`}
                      className="font-mono font-bold hover:underline text-xs block mt-0.5 text-[#990000]"
                    >
                      {officeInfo.contactPhone}
                    </a>
                  </div>
                </div>
              </div>

              {/* Department Office Staff List */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide px-1">
                  Office Staff
                </h4>

                {officeStaffList.length === 0 ? (
                  <div className="p-8 text-center bg-white rounded-xl border border-slate-200 space-y-2">
                    <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="text-xs font-bold text-slate-700">No office staff listed yet.</p>
                  </div>
                ) : (
                  officeStaffList.map((st) => (
                    <div
                      key={st.id}
                      className="bg-white rounded-xl p-3 sm:p-3.5 border border-slate-200 flex items-center justify-between gap-3 hover:border-slate-300 transition-colors shadow-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border border-red-200 bg-red-50 text-[#990000]">
                          <Briefcase className="w-4 h-4 text-[#990000]" />
                        </div>

                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                            {st.name}
                          </h4>
                          <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
                            <span className="text-[#990000] font-semibold">{st.designation}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {st.phone && (
                          <>
                            <a
                              href={`tel:${st.phone}`}
                              className="w-7 h-7 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 flex items-center justify-center border border-emerald-200 transition-colors"
                              title={`Call ${st.name}`}
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </a>
                            <a
                              href={`https://wa.me/88${st.phone.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-7 h-7 rounded bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition-colors"
                              title={`WhatsApp ${st.name}`}
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
      </div>
    </div>
  );
};

export default DepartmentDetailPageView;
