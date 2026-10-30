import React, { useState, useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Users,
  BookOpen,
  GraduationCap,
  Calendar,
  Mail,
  Phone,
  ChevronRight,
  Building2,
  Sparkles,
  Award,
  Clock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Briefcase,
  Search,
  ChevronLeft,
} from 'lucide-react';
import { CampusRole, ROLE_THEMES, getActiveCampusRole } from '../CampusTypes';
import {
  BU_DEPARTMENTS_DATA,
  DepartmentHubItem,
  getDepartmentCRs,
  getDepartmentOffices,
  getDepartmentEvents,
  getDepartmentClubs,
} from '../data/departmentHubData';

interface DepartmentDetailPageViewProps {
  role?: CampusRole;
  onBack?: () => void;
}

export type DepartmentTabType =
  | 'teachers'
  | 'curriculum'
  | 'batches'
  | 'offices'
  | 'events'
  | 'clubs';

export const DepartmentDetailPageView: React.FC<DepartmentDetailPageViewProps> = ({
  role,
  onBack,
}) => {
  const navigate = useNavigate();
  const params = useParams<{ deptCode?: string; tab?: string }>();
  const location = useLocation();

  const currentRole = role || getActiveCampusRole();
  const theme = ROLE_THEMES[currentRole];

  // Resolve target department ID from URL
  const targetDeptParam =
    params.deptCode ||
    location.pathname.split('/')[2] ||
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

  // Determine current active subpage (tab) or overview hub
  const rawTab = (params.tab || location.pathname.split('/')[3] || '').toLowerCase();
  const validTabs: DepartmentTabType[] = [
    'teachers',
    'curriculum',
    'batches',
    'offices',
    'events',
    'clubs',
  ];

  const activeTab: DepartmentTabType | null = validTabs.includes(rawTab as DepartmentTabType)
    ? (rawTab as DepartmentTabType)
    : null;

  // Search filter for Faculty page
  const [facultyQuery, setFacultyQuery] = useState('');

  // Helper base path
  const getBasePath = () => {
    return location.pathname.startsWith('/dept/')
      ? '/dept'
      : location.pathname.startsWith('/departments/')
      ? '/departments'
      : '/department';
  };

  const handleOpenSubpage = (tab: DepartmentTabType) => {
    navigate(`${getBasePath()}/${department.id}/${tab}`);
  };

  const handleBackToHub = () => {
    navigate(`${getBasePath()}/${department.id}`);
  };

  const handleBackToDirectory =
    onBack ||
    (() => {
      const listPath = location.pathname.startsWith('/dept/') ? '/dept' : '/department';
      navigate(listPath);
    });

  const handleOpenRoutine = (batchNum?: number) => {
    if (batchNum) {
      navigate(`/routine?dept=${department.id}&batch=${batchNum}&section=A`);
    } else {
      navigate(`/routine?dept=${department.id}`);
    }
  };

  // Helper data getters
  const officeInfo = useMemo(() => getDepartmentOffices(department), [department]);
  const eventList = useMemo(() => getDepartmentEvents(department), [department]);
  const clubList = useMemo(() => getDepartmentClubs(department), [department]);

  // Filtered teachers list
  const filteredTeachers = useMemo(() => {
    if (!facultyQuery.trim()) return department.teachers;
    const q = facultyQuery.toLowerCase();
    return department.teachers.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.designation.toLowerCase().includes(q) ||
        t.room.toLowerCase().includes(q) ||
        t.initials.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q)
    );
  }, [department.teachers, facultyQuery]);

  // Simple category list without long descriptions or verbose subtitles
  const categoryModules = [
    {
      id: 'teachers' as DepartmentTabType,
      title: 'Teachers',
      icon: Users,
      badge: `${department.teachers.length} Faculty`,
    },
    {
      id: 'batches' as DepartmentTabType,
      title: 'Batches & CRs',
      icon: GraduationCap,
      badge: `${department.batches.length} Batches`,
    },
    {
      id: 'curriculum' as DepartmentTabType,
      title: 'Curriculum',
      icon: BookOpen,
      badge: `${department.totalCredits} Cr`,
    },
    {
      id: 'clubs' as DepartmentTabType,
      title: 'Clubs',
      icon: Award,
      badge: `${clubList.length} Clubs`,
    },
    {
      id: 'offices' as DepartmentTabType,
      title: 'Offices',
      icon: Building2,
      badge: `${officeInfo.staff.length} Staff`,
    },
    {
      id: 'events' as DepartmentTabType,
      title: 'Events',
      icon: Sparkles,
      badge: `${eventList.length} Events`,
    },
  ];

  // =========================================================================
  // VIEW MODE 1: DEDICATED SUBPAGE ("onno new page e open hobe")
  // =========================================================================
  if (activeTab) {
    const currentModule = categoryModules.find((m) => m.id === activeTab)!;

    return (
      <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans select-none pb-28">
        {/* Subpage Sticky Header */}
        <div className="sticky top-0 z-30 bg-white border-b border-slate-200">
          <div className="max-w-3xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={handleBackToHub}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors border border-slate-200 shrink-0 cursor-pointer"
                title={`Back to ${department.name}`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back to {department.code}</span>
              </button>

              <div className="min-w-0 flex items-center gap-1.5">
                <span className="text-slate-300">/</span>
                <h1 className="text-sm font-bold text-slate-900 truncate">
                  {currentModule.title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleOpenRoutine()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded text-white font-semibold text-xs bg-[#990000] hover:bg-[#7a0000] transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Routine</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dedicated Subpage Body Content */}
        <div className="w-full max-w-3xl mx-auto px-4 py-4 flex-1">
          {/* =============================================================== */}
          {/* SUBPAGE 1: TEACHERS & FACULTY                                    */}
          {/* =============================================================== */}
          {activeTab === 'teachers' && (
            <div className="space-y-2.5 animate-smooth-fade">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={facultyQuery}
                  onChange={(e) => setFacultyQuery(e.target.value)}
                  placeholder="Search faculty by name, designation, room..."
                  className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#990000] transition-colors font-medium"
                />
                {facultyQuery && (
                  <button
                    onClick={() => setFacultyQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Faculty Cards */}
              <div className="space-y-2">
                {filteredTeachers.length === 0 ? (
                  <div className="text-center py-8 bg-white rounded border border-slate-200 text-xs text-slate-400">
                    No faculty found matching "{facultyQuery}"
                  </div>
                ) : (
                  filteredTeachers.map((teacher) => (
                    <div
                      key={teacher.id}
                      className="bg-white rounded p-3 border border-slate-200 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded flex items-center justify-center shrink-0 border border-red-200 bg-red-50">
                            <span className="text-xs font-bold font-mono text-[#990000]">
                              {teacher.initials}
                            </span>
                          </div>

                          <div className="min-w-0">
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                              {teacher.name}
                            </h4>
                            <p className="text-[11px] text-slate-500 font-medium truncate">
                              {teacher.designation} • {teacher.room}
                            </p>
                          </div>
                        </div>

                        <a
                          href={`tel:${teacher.phone}`}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-mono font-bold text-xs border border-emerald-200 shrink-0 transition-colors"
                          title={`Call: ${teacher.phone}`}
                        >
                          <Phone className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Call</span>
                        </a>
                      </div>

                      <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                        <a
                          href={`mailto:${teacher.email}`}
                          className="flex items-center gap-1 hover:underline truncate font-mono text-[11px] text-[#990000]"
                        >
                          <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{teacher.email}</span>
                        </a>
                        <span className="text-[10px] font-semibold text-slate-400 shrink-0 ml-2">
                          {teacher.room}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SUBPAGE 2: BATCHES & CLASS REPRESENTATIVES (CR 1 & CR 2)        */}
          {/* =============================================================== */}
          {activeTab === 'batches' && (
            <div className="space-y-2.5">
              {department.batches.map((batch) => {
                const batchCRs = getDepartmentCRs(department.code, batch.batchNumber, batch.crs);
                return (
                  <div
                    key={batch.batchNumber}
                    className="bg-white rounded p-3.5 border border-slate-200 space-y-2.5"
                  >
                    {/* Batch Header */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded flex items-center justify-center font-mono font-bold text-xs shrink-0 border border-red-200 bg-red-50 text-[#990000]">
                          B{batch.batchNumber}
                        </div>
                        <div>
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                            {batch.name}
                          </h4>
                          <p className="text-[11px] text-slate-500 font-medium">
                            {batch.currentSemester} • Advisor: <strong className="text-slate-700">{batch.advisorName}</strong>
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleOpenRoutine(batch.batchNumber)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded text-white font-bold text-xs bg-[#990000] hover:bg-[#7a0000] transition-colors shrink-0 cursor-pointer"
                      >
                        <span>Routine</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>

                    {/* 2 CRs Per Batch */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {batchCRs.map((cr) => (
                        <div
                          key={cr.id}
                          className="bg-slate-50 rounded p-2.5 border border-slate-200 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="text-[9px] font-bold font-mono px-1 py-0.2 rounded border border-red-200 bg-red-50 text-[#990000]">
                                {cr.role}
                              </span>
                              <span className="text-xs font-bold text-slate-900 truncate">
                                {cr.name}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
                              {cr.phone}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <a
                              href={`tel:${cr.phone}`}
                              className="w-7 h-7 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 flex items-center justify-center border border-emerald-200 transition-colors"
                              title={`Call ${cr.name}`}
                            >
                              <Phone className="w-3 h-3" />
                            </a>
                            <a
                              href={`https://wa.me/88${cr.phone.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-7 h-7 rounded bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition-colors"
                              title={`WhatsApp ${cr.name}`}
                            >
                              <MessageCircle className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Section Quick Links */}
                    <div className="flex items-center justify-between text-xs pt-0.5">
                      <span className="text-[11px] text-slate-400 font-medium">Sections:</span>
                      <div className="flex gap-1">
                        {batch.sections.map((sec) => (
                          <button
                            key={sec}
                            onClick={() =>
                              navigate(
                                `/routine?dept=${department.id}&batch=${batch.batchNumber}&section=${sec}`
                              )
                            }
                            className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold border border-slate-200 text-[11px] transition-colors cursor-pointer"
                          >
                            Sec {sec}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* =============================================================== */}
          {/* SUBPAGE 3: ACADEMIC CURRICULUM                                   */}
          {/* =============================================================== */}
          {activeTab === 'curriculum' && (
            <div className="space-y-2.5">
              {department.curriculum.map((sem) => (
                <div
                  key={sem.semesterNumber}
                  className="bg-white rounded p-3.5 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                    <h4 className="text-xs font-bold text-slate-900">
                      Semester {sem.semesterNumber} ({sem.semesterName})
                    </h4>
                    <span className="text-[11px] font-bold text-emerald-700 font-mono">
                      {sem.totalCredits} Cr
                    </span>
                  </div>

                  <div className="space-y-1">
                    {sem.courses.map((course, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-100 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono font-bold text-slate-700 shrink-0">
                            {course.code}
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="font-medium text-slate-900 truncate">
                            {course.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 ml-2">
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                              course.type === 'Lab'
                                ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}
                          >
                            {course.type}
                          </span>
                          <span className="font-mono font-bold text-slate-700">
                            {course.credit.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* =============================================================== */}
          {/* SUBPAGE 4: CLUBS & RUNNING EXECUTIVE COMMITTEE                   */}
          {/* =============================================================== */}
          {activeTab === 'clubs' && (
            <div className="space-y-3">
              {clubList.map((club) => (
                <div
                  key={club.id}
                  className="bg-white rounded p-3.5 border border-slate-200 space-y-3"
                >
                  {/* Club Header */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded flex items-center justify-center text-white shrink-0 font-bold font-mono text-xs bg-[#990000]">
                        {club.shortName}
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-slate-900 leading-tight">
                          {club.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 font-medium">
                          Advisor: <strong className="text-slate-700">{club.advisorName}</strong>
                        </p>
                      </div>
                    </div>

                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded border border-red-200 bg-red-50 text-[#990000] shrink-0">
                      Est. {club.foundedYear}
                    </span>
                  </div>

                  {/* Running Executive Committee */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                      <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>চলতি কার্যনির্বাহী কমিটি ({club.committeeTerm})</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {club.executiveCommittee.map((leader) => (
                        <div
                          key={leader.id}
                          className="bg-slate-50 rounded p-2.5 border border-slate-200 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded inline-block border border-red-200 bg-red-50 text-[#990000]">
                              {leader.designation}
                            </span>
                            <h5 className="text-xs font-bold text-slate-900 truncate mt-0.5">
                              {leader.name}
                            </h5>
                            <span className="text-[10px] text-slate-500 font-mono block">
                              {leader.batch} • {leader.studentId}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <a
                              href={`tel:${leader.phone}`}
                              className="w-7 h-7 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 flex items-center justify-center border border-emerald-200 transition-colors"
                              title={`Call ${leader.name}`}
                            >
                              <Phone className="w-3 h-3" />
                            </a>
                            <a
                              href={`https://wa.me/88${leader.phone.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-7 h-7 rounded bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition-colors"
                              title={`WhatsApp ${leader.name}`}
                            >
                              <MessageCircle className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* =============================================================== */}
          {/* SUBPAGE 5: OFFICES & DEPARTMENT ADMINISTRATION                  */}
          {/* =============================================================== */}
          {activeTab === 'offices' && (
            <div className="space-y-2.5">
              {/* Department Main Office Card */}
              <div className="bg-white rounded p-3.5 border border-slate-200 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded flex items-center justify-center text-white shrink-0 bg-[#990000]">
                    <Building2 className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                      {department.name} Office
                    </h3>
                    <p className="text-[11px] text-slate-500 font-medium">
                      {officeInfo.officeRoom} • {officeInfo.building}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-100">
                  <div className="bg-slate-50 p-2 rounded border border-slate-200">
                    <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Hours</span>
                    <span className="text-slate-800 font-semibold text-[11px] block mt-0.5">{officeInfo.officeHours.split('(')[0]}</span>
                  </div>

                  <div className="bg-slate-50 p-2 rounded border border-slate-200">
                    <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Contact</span>
                    <a
                      href={`tel:${officeInfo.contactPhone}`}
                      className="font-mono font-bold hover:underline text-[11px] block mt-0.5 text-[#990000]"
                    >
                      {officeInfo.contactPhone}
                    </a>
                  </div>
                </div>
              </div>

              {/* Department Office Staff List */}
              <div className="space-y-2">
                {officeInfo.staff.map((st) => (
                  <div
                    key={st.id}
                    className="bg-white rounded p-3 border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded flex items-center justify-center shrink-0 border border-red-200 bg-red-50">
                        <Briefcase className="w-4 h-4 text-[#990000]" />
                      </div>

                      <div className="min-w-0">
                        <h5 className="text-xs font-bold text-slate-900 truncate">
                          {st.name}
                        </h5>
                        <p className="text-[11px] text-slate-500 font-medium truncate">
                          {st.designation} • {st.room}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <a
                        href={`tel:${st.phone}`}
                        className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-mono font-bold text-xs border border-emerald-200 flex items-center gap-1 transition-colors"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Call</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SUBPAGE 6: EVENTS & SEMINARS                                    */}
          {/* =============================================================== */}
          {activeTab === 'events' && (
            <div className="space-y-2.5">
              {eventList.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white rounded p-3.5 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        ev.status === 'Upcoming'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : ev.status === 'Ongoing'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {ev.status}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {ev.date}
                    </span>
                  </div>

                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                    {ev.title}
                  </h4>

                  <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="flex items-center gap-1 text-slate-700 font-medium">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>{ev.venue}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{ev.time}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW MODE 2: EXECUTIVE DEPARTMENT HUB OVERVIEW (http://localhost:5173/department/cse)
  // =========================================================================
  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans select-none pb-28">
      {/* 1. TOP HEADER */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={handleBackToDirectory}
              className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 shrink-0 cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded border border-red-200 bg-red-50 text-[#990000]">
                  {department.code}
                </span>
                <h1 className="text-base font-bold text-slate-900 leading-none truncate">
                  {department.name}
                </h1>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleOpenRoutine()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-white font-semibold text-xs bg-[#990000] hover:bg-[#7a0000] transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Routine</span>
            </button>
          </div>
        </div>
      </div>

      <div className="w-full max-w-3xl mx-auto px-4 py-4 space-y-3.5 flex-1">
        {/* 2. EXECUTIVE DEPARTMENT HERO CARD */}
        <div className="bg-white rounded p-4 border border-slate-200 space-y-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {department.fullName}
            </h2>
          </div>

          {/* Quick Key Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {/* Head of Department */}
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Head of Dept</span>
              <strong className="text-slate-800 text-xs truncate block mt-0.5">{department.headName}</strong>
              <a
                href={`tel:${department.headPhone}`}
                className="font-mono font-bold text-[11px] text-[#990000] hover:underline flex items-center gap-1 mt-1"
              >
                <Phone className="w-3 h-3" />
                <span>{department.headPhone}</span>
              </a>
            </div>

            {/* Office Location */}
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Office</span>
              <span className="text-slate-800 text-xs font-semibold block mt-0.5 truncate">{department.officeRoom.split(',')[0]}</span>
              <span className="text-[10px] text-slate-500 font-medium block mt-1 truncate">{officeInfo.officeHours.split('(')[0]}</span>
            </div>

            {/* Total Credits */}
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Academics</span>
              <span className="text-slate-800 text-xs font-bold block mt-0.5">{department.totalCredits} Credits</span>
              <span className="text-[10px] text-emerald-700 font-bold block mt-1">{department.totalSemesters} Semesters</span>
            </div>

            {/* Faculty */}
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Faculty</span>
              <span className="text-slate-800 text-xs font-semibold block mt-0.5 truncate">{department.facultyName.replace(/^Faculty of\s+/i, '')}</span>
              <span className="text-[10px] text-slate-500 font-medium block mt-1">{department.systemType.split('(')[0]}</span>
            </div>
          </div>
        </div>

        {/* 3. CATEGORY PORTAL MODULES */}
        <div className="grid grid-cols-2 gap-2.5">
          {categoryModules.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                onClick={() => handleOpenSubpage(item.id)}
                className="group bg-white rounded p-3 sm:p-3.5 border border-slate-200 hover:border-[#990000]/40 transition-colors cursor-pointer flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded bg-red-50 border border-red-200 text-[#990000] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#990000] transition-colors truncate">
                      {item.title}
                    </h4>
                    <span className="text-[10px] font-semibold text-slate-500 font-mono block">
                      {item.badge}
                    </span>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#990000] group-hover:translate-x-0.5 transition-all shrink-0" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DepartmentDetailPageView;
