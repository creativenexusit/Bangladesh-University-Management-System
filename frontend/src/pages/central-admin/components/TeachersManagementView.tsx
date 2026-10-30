import React, { useState, useEffect, useMemo } from 'react';
import {
  TeacherFacultyItem,
  saveAdminTeacher,
  deleteAdminTeacher,
} from '../../../features/admin/adminEntityStore';
import {
  useGetTeachersQuery,
  useCreateTeacherMutation,
  useUpdateTeacherMutation,
  useDeleteTeacherMutation,
  useToggleTeacherStatusMutation,
} from '../../../features/identity/identityApi';
import {
  useGetDepartmentsQuery,
  Department,
} from '../../../features/infrastructure/infrastructureApi';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  AlertTriangle,
  Mail,
  Phone,
  X,
  LayoutGrid,
  Table,
  Copy,
  Check,
  CheckCircle2,
  RefreshCw,
  Building2,
  ArrowUpDown,
} from 'lucide-react';

interface TeachersManagementViewProps {
  initialDeptFilter?: string;
  isDeptView?: boolean;
  deptShortName?: string;
}

const DESIGNATION_OPTIONS: TeacherFacultyItem['designation'][] = [
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Senior Lecturer',
  'Lecturer',
  'Adjunct Faculty',
];

export const FACULTY_CATEGORIES = [
  'ALL',
  'Professor & Head Of The Department',
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Lecturer',
  'Part Time',
  'On Study Leave',
  'Ex Faculty',
] as const;

export const getCategoryBadge = (category?: string, role?: string) => {
  const cat = (category || '').trim();
  if (cat.toLowerCase().includes('head') || role === 'HEAD') {
    return (
      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-900 border border-purple-200 shrink-0">
        D. Head
      </span>
    );
  }
  if (cat === 'Professor') {
    return (
      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-900 border border-red-200 shrink-0">
        Professor
      </span>
    );
  }
  if (cat === 'Associate Professor') {
    return (
      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-pink-100 text-pink-900 border border-pink-200 shrink-0">
        Associate Professor
      </span>
    );
  }
  if (cat === 'Assistant Professor') {
    return (
      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-200 shrink-0">
        Assistant Professor
      </span>
    );
  }
  if (cat === 'Part Time') {
    return (
      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200 shrink-0">
        Part Time
      </span>
    );
  }
  if (cat === 'On Study Leave') {
    return (
      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-900 border border-orange-200 shrink-0">
        On Study Leave
      </span>
    );
  }
  if (cat === 'Ex Faculty') {
    return (
      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-300 italic shrink-0">
        Ex Faculty
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
      Lecturer
    </span>
  );
};

const getDesignationRank = (t: TeacherFacultyItem): number => {
  const isHead = t.category === 'Professor & Head Of The Department' || t.departmentRole === 'HEAD';
  if (isHead) return 1;
  const d = (t.category || t.designation || '').toLowerCase();
  if (d.includes('head')) return 1;
  if (d.includes('professor') && !d.includes('associate') && !d.includes('assistant')) return 2;
  if (d.includes('associate professor')) return 3;
  if (d.includes('assistant professor')) return 4;
  if (d.includes('senior lecturer')) return 5;
  if (d.includes('lecturer')) return 6;
  if (d.includes('adjunct') || d.includes('part time')) return 7;
  return 8;
};

const DEFAULT_BU_DEPTS = [
  { code: 'CSE', name: 'Department of Computer Science & Engineering' },
  { code: 'BBA', name: 'Department of Business Administration' },
  { code: 'EEE', name: 'Department of Electrical & Electronic Engineering' },
  { code: 'PHARM', name: 'Department of Pharmacy' },
  { code: 'LAW', name: 'Department of Law' },
  { code: 'ARCH', name: 'Department of Architecture' },
  { code: 'ENG', name: 'Department of English' },
  { code: 'ECO', name: 'Department of Economics' },
  { code: 'MATH', name: 'Department of Mathematics' },
  { code: 'SOC', name: 'Department of Sociology' },
];

const formatPhone = (phone: string | undefined): string => {
  if (!phone) return '';
  return phone.replace(/^\+880?\s?/, '0').trim();
};

const mapApiTeacherToEntity = (t: any): TeacherFacultyItem => {
  const user = t.userId || {};
  const dept = t.departmentId || {};
  const deptCode = (dept.shortCode || dept.code || (typeof dept === 'string' ? dept : 'CSE')).trim();
  const deptName = dept.name || `${deptCode} Department`;
  const facultyCode = t.facultyCode || (t.initials ? `FAC-${deptCode}-${t.initials}` : `FAC-${deptCode}`);

  let status: TeacherFacultyItem['status'] = 'Active';
  if (user.status === 'ON_LEAVE' || t.category === 'On Study Leave') {
    status = 'On Leave';
  } else if (user.status === 'BANNED' || user.status === 'INACTIVE' || t.category === 'Ex Faculty') {
    status = 'On Leave';
  }

  const category = t.category || '';
  const isHead = category === 'Professor & Head Of The Department' || user.departmentRole === 'HEAD';

  return {
    id: t._id,
    facultyCode,
    name: user.name || t.officialEmail || 'Unnamed Faculty',
    designation: (t.designation as TeacherFacultyItem['designation']) || 'Lecturer',
    department: deptName,
    deptCode,
    email: t.officialEmail || user.email || '',
    phone: t.phone || '',
    officeRoom: t.roomNumber || '',
    assignedCoursesCount: 0,
    assignedSectionsCount: 0,
    status,
    departmentRole: isHead ? 'HEAD' : (user.departmentRole || 'NONE'),
    role: user.role || 'TEACHER',
    category,
  };
};

export const TeachersManagementView: React.FC<TeachersManagementViewProps> = ({
  initialDeptFilter,
  isDeptView = false,
  deptShortName,
}) => {
  const [teachers, setTeachers] = useState<TeacherFacultyItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>(initialDeptFilter || 'ALL');
  const [selectedDesignation, setSelectedDesignation] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [sortField, setSortField] = useState<'default' | 'dept' | 'name' | 'designation' | 'code'>('default');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Synchronize department when prop changes (e.g. user navigates between department URLs)
  useEffect(() => {
    if (initialDeptFilter) {
      setSelectedDept(initialDeptFilter);
    }
  }, [initialDeptFilter]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherFacultyItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);
  const [copiedField, setCopiedField] = useState<{ id: string; type: 'email' | 'phone' } | null>(null);

  // Form State (Cleaned of course/section counters)
  const [formName, setFormName] = useState('');
  const [formFacultyCode, setFormFacultyCode] = useState('');
  const [formDesignation, setFormDesignation] = useState<TeacherFacultyItem['designation']>('Lecturer');
  const [formCategory, setFormCategory] = useState<string>('Lecturer');
  const [formDeptCode, setFormDeptCode] = useState<string>(deptShortName || 'CSE');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formOfficeRoom, setFormOfficeRoom] = useState('');
  const [formStatus, setFormStatus] = useState<TeacherFacultyItem['status']>('Active');
  const [formDepartmentRole, setFormDepartmentRole] = useState<'NONE' | 'HEAD' | 'COORDINATOR'>('NONE');
  const [formPassword, setFormPassword] = useState('teacher123');

  useEffect(() => {
    if (deptShortName) {
      setFormDeptCode(deptShortName);
    }
  }, [deptShortName]);

  // RTK Query: Live MongoDB Database Connection
  const {
    data: teachersApiData,
    isLoading: isTeachersLoading,
    isFetching: isTeachersFetching,
    refetch: refetchTeachers,
    error: teachersError,
  } = useGetTeachersQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const [createTeacherApi, { isLoading: isCreating }] = useCreateTeacherMutation();
  const [updateTeacherApi, { isLoading: isUpdating }] = useUpdateTeacherMutation();
  const [deleteTeacherApi, { isLoading: isDeleting }] = useDeleteTeacherMutation();
  const [toggleTeacherStatusApi, { isLoading: isToggling }] = useToggleTeacherStatusMutation();

  // Dynamic Departments query from database (http://localhost:5173/admin/departments)
  const { data: deptsApiData } = useGetDepartmentsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const liveDepartments = useMemo(() => {
    const list: Department[] =
      deptsApiData?.departments ||
      (deptsApiData as any)?.data ||
      (Array.isArray(deptsApiData) ? (deptsApiData as Department[]) : []);
    return list;
  }, [deptsApiData]);

  const departmentOptions = useMemo(() => {
    if (liveDepartments && liveDepartments.length > 0) {
      return liveDepartments.map(d => ({
        code: (d.shortCode || d.code || '').trim().toUpperCase(),
        name: d.name || `${d.shortCode} Department`,
      }));
    }
    return DEFAULT_BU_DEPTS;
  }, [liveDepartments]);

  const allDeptCodes = useMemo(() => {
    const codesMap = new Map<string, string>();
    departmentOptions.forEach(d => {
      const code = (d.code || '').trim().toUpperCase();
      if (code) {
        codesMap.set(code, d.name || `${code} Department`);
      }
    });
    teachers.forEach(t => {
      const code = (t.deptCode || '').trim().toUpperCase();
      if (code && !codesMap.has(code)) {
        codesMap.set(code, t.department || `${code} Department`);
      }
    });
    return Array.from(codesMap.keys()).sort();
  }, [departmentOptions, teachers]);

  const deptCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: teachers.length };
    teachers.forEach(t => {
      const c = (t.deptCode || '').trim().toUpperCase();
      if (c) {
        counts[c] = (counts[c] || 0) + 1;
      }
    });
    return counts;
  }, [teachers]);

  // Synchronize state with live MongoDB Atlas API response
  useEffect(() => {
    const rawTeachers =
      teachersApiData?.teachers ||
      (teachersApiData as any)?.data ||
      (Array.isArray(teachersApiData) ? teachersApiData : null);

    if (rawTeachers && Array.isArray(rawTeachers)) {
      const mapped = rawTeachers.map(mapApiTeacherToEntity);
      setTeachers(mapped);
      // Synchronize memory mirror for routine selectors
      mapped.forEach(t => saveAdminTeacher(t));
    }
  }, [teachersApiData]);

  const showToast = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(prev => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const handleCopyText = (text: string, type: 'email' | 'phone', teacherId: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField({ id: teacherId, type });
    showToast(`Copied ${label}: ${text}`);
    setTimeout(() => {
      setCopiedField(prev => (prev?.id === teacherId && prev?.type === type ? null : prev));
    }, 2000);
  };

  const filteredTeachers = useMemo(() => {
    const filtered = teachers.filter(t => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        q === '' ||
        t.name.toLowerCase().includes(q) ||
        t.facultyCode.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.department.toLowerCase().includes(q) ||
        t.deptCode.toLowerCase().includes(q);

      const matchesDept =
        selectedDept === 'ALL' || t.deptCode.toUpperCase() === selectedDept.toUpperCase();

      const matchesDesignation =
        selectedDesignation === 'ALL' || t.designation === selectedDesignation;

      const matchesStatus = selectedStatus === 'ALL' || t.status === selectedStatus;

      const matchesCategory =
        selectedCategory === 'ALL' ||
        (t.category && t.category.toLowerCase() === selectedCategory.toLowerCase()) ||
        (!t.category && t.designation.toLowerCase() === selectedCategory.toLowerCase());

      return matchesSearch && matchesDept && matchesDesignation && matchesStatus && matchesCategory;
    });

    return [...filtered].sort((a, b) => {
      if (sortField === 'dept') {
        const cmp = (a.deptCode || '').localeCompare(b.deptCode || '');
        if (cmp !== 0) return sortOrder === 'asc' ? cmp : -cmp;
        return a.name.localeCompare(b.name);
      }
      if (sortField === 'name') {
        const cmp = a.name.localeCompare(b.name);
        return sortOrder === 'asc' ? cmp : -cmp;
      }
      if (sortField === 'designation') {
        const rankA = getDesignationRank(a);
        const rankB = getDesignationRank(b);
        if (rankA !== rankB) return sortOrder === 'asc' ? rankA - rankB : rankB - rankA;
        return a.name.localeCompare(b.name);
      }
      if (sortField === 'code') {
        const cmp = a.facultyCode.localeCompare(b.facultyCode);
        return sortOrder === 'asc' ? cmp : -cmp;
      }
      // 'default': Designation Hierarchy Rank, then Name A-Z
      const rankA = getDesignationRank(a);
      const rankB = getDesignationRank(b);
      if (rankA !== rankB) return rankA - rankB;
      return a.name.localeCompare(b.name);
    });
  }, [
    teachers,
    searchQuery,
    selectedDept,
    selectedDesignation,
    selectedStatus,
    selectedCategory,
    sortField,
    sortOrder,
  ]);

  const handleOpenCreateModal = () => {
    setEditingTeacher(null);
    const defaultDept = deptShortName || (departmentOptions[0] ? departmentOptions[0].code : 'CSE');
    const codePrefix = `FAC-${defaultDept}-`;
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    setFormFacultyCode(`${codePrefix}${randomSuffix}`);
    setFormName('');
    setFormDesignation('Lecturer');
    setFormCategory('Lecturer');
    setFormDeptCode(defaultDept);
    setFormEmail('');
    setFormPhone('017');
    setFormOfficeRoom('Room-401, Block A');
    setFormStatus('Active');
    setFormDepartmentRole('NONE');
    setFormPassword('teacher123');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (t: TeacherFacultyItem) => {
    setEditingTeacher(t);
    setFormFacultyCode(t.facultyCode);
    setFormName(t.name);
    setFormDesignation(t.designation);
    setFormCategory(t.category || t.designation || 'Lecturer');
    setFormDeptCode(t.deptCode);
    setFormEmail(t.email);
    setFormPhone(t.phone);
    setFormOfficeRoom(t.officeRoom);
    setFormStatus(t.status);
    setFormDepartmentRole(t.departmentRole || 'NONE');
    setFormPassword('');
    setIsModalOpen(true);
  };

  const handleSubmitTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      showToast('Please provide faculty full name', 'warning');
      return;
    }

    const isHead = formCategory === 'Professor & Head Of The Department' || formDepartmentRole === 'HEAD';
    const finalDeptRole = isHead ? 'HEAD' : formDepartmentRole;
    const assignedRole = finalDeptRole === 'NONE' ? 'TEACHER' : 'DEPT_ADMIN';
    const finalEmail = (formEmail.trim() || `${formName.toLowerCase().replace(/[^a-z0-9]/g, '')}@dailycampus.edu`).toLowerCase();

    // Strict Unique Email Validation: Email is used as the login credential
    const duplicateTeacher = teachers.find(
      t => t.email.toLowerCase() === finalEmail && t.id !== editingTeacher?.id
    );
    if (duplicateTeacher) {
      showToast(
        `The email "${finalEmail}" is already registered to ${duplicateTeacher.name}. Since email & password are used for login, every account must have a unique email.`,
        'error'
      );
      return;
    }

    let calculatedStatus = 'ACTIVE';
    if (formCategory === 'On Study Leave') {
      calculatedStatus = 'ON_LEAVE';
    } else if (formCategory === 'Ex Faculty') {
      calculatedStatus = 'INACTIVE';
    } else if (formStatus !== 'Active') {
      calculatedStatus = 'ON_LEAVE';
    }

    const payload = {
      name: formName.trim(),
      email: finalEmail,
      departmentId: formDeptCode,
      deptCode: formDeptCode,
      designation: formDesignation,
      category: formCategory,
      phone: formPhone.trim(),
      officeRoom: formOfficeRoom.trim(),
      roomNumber: formOfficeRoom.trim(),
      facultyCode: formFacultyCode.trim(),
      facultyId: formFacultyCode.trim(),
      departmentRole: finalDeptRole,
      role: assignedRole,
      status: calculatedStatus,
      password: formPassword.trim() || 'teacher123',
    };

    try {
      if (editingTeacher) {
        await updateTeacherApi({ id: editingTeacher.id, ...payload }).unwrap();
        setIsModalOpen(false);
        showToast(`🎉 Faculty ${formName} updated in database!`, 'success');
        refetchTeachers();
      } else {
        await createTeacherApi(payload).unwrap();
        setIsModalOpen(false);
        showToast(
          `🎉 Faculty ${formName} registered in database (${formDepartmentRole === 'HEAD'
            ? 'Dept Head'
            : formDepartmentRole === 'COORDINATOR'
              ? 'Coordinator'
              : 'Faculty'
          })!`,
          'success'
        );
        refetchTeachers();
      }
    } catch (err: any) {
      console.error('Teacher Save Error:', err);
      showToast(err?.data?.message || err?.message || 'Failed to save faculty to database', 'error');
    }
  };

  const handleDeleteTeacher = async (id: string, name: string) => {
    try {
      await deleteTeacherApi(id).unwrap();
      deleteAdminTeacher(id);
      setDeleteConfirmId(null);
      showToast(`Faculty member ${name} deleted from database.`, 'success');
      refetchTeachers();
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Could not delete faculty from database', 'error');
    }
  };

  const handleQuickToggleStatus = async (id: string, name: string) => {
    try {
      const res = await toggleTeacherStatusApi(id).unwrap();
      showToast(`${name} marked as ${res.status === 'ACTIVE' ? 'Active' : 'On Leave'}.`, 'success');
      refetchTeachers();
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Failed to toggle status', 'error');
    }
  };

  const accentColor = 'text-[#8E040D]';
  const barColor = 'bg-[#8E040D]';
  const borderBarColor = 'border-l-[#8E040D]';
  const btnColor = 'bg-[#8E040D] hover:bg-[#720209] text-white';

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Toast Notification (Bottom Right, Clean & Dynamic) */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[9999] max-w-md bg-white text-slate-800 p-4 rounded-xl shadow-2xl border text-xs font-medium flex items-start gap-3 transition-all animate-in fade-in slide-in-from-bottom-3 duration-200 ${toast.type === 'error'
            ? 'border-red-300 ring-2 ring-red-100'
            : toast.type === 'warning'
              ? 'border-amber-300 ring-2 ring-amber-100'
              : 'border-emerald-300 ring-2 ring-emerald-100'
            }`}
        >
          {toast.type === 'error' && (
            <div className="w-6 h-6 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0 border border-red-200 mt-0.5">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
          )}
          {toast.type === 'warning' && (
            <div className="w-6 h-6 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200 mt-0.5">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
          )}
          {toast.type === 'success' && (
            <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200 mt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          )}
          <div className="flex-1 min-w-0 pr-1">
            <span
              className={`font-bold block text-xs ${toast.type === 'error'
                ? 'text-red-700'
                : toast.type === 'warning'
                  ? 'text-amber-700'
                  : 'text-slate-900'
                }`}
            >
              {toast.type === 'error' ? 'Unique Email Alert' : toast.type === 'warning' ? 'Notice' : 'Success'}
            </span>
            <span className="text-slate-600 font-normal leading-relaxed text-[11px] mt-0.5 block">
              {toast.message}
            </span>
          </div>
          <button
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer shrink-0"
            title="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#8E040D] tracking-tight">
            {isDeptView && deptShortName
              ? `${deptShortName} Department Faculty`
              : 'Teachers & Faculty Management'}
          </h1>
          <div className="h-0.5 w-12 bg-[#8E040D] mt-1" />
        </div>

        {/* Action Controls: Add New + View Mode Toggle */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => refetchTeachers()}
            disabled={isTeachersFetching}
            className="p-2 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh from MongoDB"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isTeachersFetching ? 'animate-spin text-[#8E040D]' : ''}`} />
          </button>

          <div className="flex items-center bg-white border border-slate-200 rounded-lg p-0.5 shadow-2xs">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${viewMode === 'cards' ? `${btnColor}` : 'text-slate-600 hover:text-slate-900'
                }`}
              title="Card View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${viewMode === 'table' ? `${btnColor}` : 'text-slate-600 hover:text-slate-900'
                }`}
              title="Table View"
            >
              <Table className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer ${btnColor}`}
          >
            <Plus className="w-4 h-4" />
            <span>Add New Teacher</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4 space-y-3 shadow-2xs">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search faculty by name, email, employee code or dept..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Department Short Code Selector - Clean, no Dept: prefix */}
            <select
              value={selectedDept}
              onChange={e => setSelectedDept(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
              title="Filter by Department Short Code"
            >
              <option value="ALL">All</option>
              {allDeptCodes.map(code => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>

            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              {FACULTY_CATEGORIES.filter(c => c !== 'ALL').map(c => (
                <option key={c} value={c}>
                  {c === 'Professor & Head Of The Department' ? 'D. Head' : c}
                </option>
              ))}
            </select>

            <select
              value={selectedDesignation}
              onChange={e => setSelectedDesignation(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Designations</option>
              {DESIGNATION_OPTIONS.map(d => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Sabbatical">Sabbatical</option>
            </select>

            {(selectedDept !== 'ALL' ||
              selectedDesignation !== 'ALL' ||
              selectedCategory !== 'ALL' ||
              selectedStatus !== 'ALL' ||
              searchQuery) && (
                <button
                  onClick={() => {
                    setSelectedDept(initialDeptFilter || 'ALL');
                    setSelectedDesignation('ALL');
                    setSelectedCategory('ALL');
                    setSelectedStatus('ALL');
                    setSearchQuery('');
                  }}
                  className={`text-xs ${accentColor} font-bold px-2 py-1 hover:underline cursor-pointer`}
                >
                  Reset
                </button>
              )}
          </div>
        </div>


      </div>

      {/* Loading from MongoDB Atlas */}
      {isTeachersLoading && (
        <div className="p-10 text-center bg-white border border-slate-200 rounded-xl space-y-2">
          <RefreshCw className="w-5 h-5 text-[#8E040D] animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-600">Loading faculty directly from MongoDB Atlas...</p>
        </div>
      )}

      {/* Database Error Banner */}
      {teachersError && !isTeachersLoading && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <p className="text-xs text-red-800 font-medium">Could not fetch teachers from database.</p>
          </div>
          <button
            onClick={() => refetchTeachers()}
            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 1. CARD VIEW (CLEAN FACULTY CARDS) */}
      {!isTeachersLoading && viewMode === 'cards' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold ${accentColor} tracking-wider uppercase font-mono`}>
              FACULTY MEMBERS ({filteredTeachers.length})
            </span>
          </div>

          {filteredTeachers.length === 0 ? (
            <div className="p-8 text-center text-slate-400 bg-white border border-slate-200 rounded-xl">
              No faculty members match the criteria
            </div>
          ) : (
            filteredTeachers.map(teacher => {
              const isActive = teacher.status === 'Active';

              return (
                <div
                  key={teacher.id}
                  className={`border border-slate-200 border-l-4 ${borderBarColor} rounded-xl p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors shadow-2xs hover:shadow-xs`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-900">
                        {teacher.name}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">
                        ({teacher.facultyCode})
                      </span>
                      <span className="text-xs text-slate-700 font-medium">
                        • {teacher.designation}
                      </span>
                      {getCategoryBadge(teacher.category, teacher.departmentRole)}
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isActive
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                      >
                        {teacher.status}
                      </span>
                      {teacher.departmentRole === 'COORDINATOR' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                          Coordinator
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-slate-600 font-medium flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200 text-[11px]">
                        {teacher.deptCode}
                      </span>
                      <span className="hidden sm:inline">{teacher.department}</span>
                      {teacher.officeRoom ? <span>• Office {teacher.officeRoom}</span> : null}
                    </div>

                    {/* Email and Phone with 1-Click Copy Buttons */}
                    <div className="flex items-center gap-2 flex-wrap pt-0.5">
                      {teacher.email && (
                        <button
                          type="button"
                          onClick={() => handleCopyText(teacher.email, 'email', teacher.id, 'Email')}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-700 font-mono transition-colors cursor-pointer group"
                          title="Click to copy email address"
                        >
                          <Mail className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600" />
                          <span>{teacher.email}</span>
                          {copiedField?.id === teacher.id && copiedField.type === 'email' ? (
                            <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                          ) : (
                            <Copy className="w-3 h-3 text-slate-400 group-hover:text-slate-600 opacity-60 shrink-0" />
                          )}
                        </button>
                      )}

                      {teacher.phone && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(formatPhone(teacher.phone), 'phone', teacher.id, 'Phone')
                          }
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-700 font-mono transition-colors cursor-pointer group"
                          title="Click to copy phone number"
                        >
                          <Phone className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600" />
                          <span>{formatPhone(teacher.phone)}</span>
                          {copiedField?.id === teacher.id && copiedField.type === 'phone' ? (
                            <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                          ) : (
                            <Copy className="w-3 h-3 text-slate-400 group-hover:text-slate-600 opacity-60 shrink-0" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() => handleOpenEditModal(teacher)}
                      className={`text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer ${btnColor}`}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleQuickToggleStatus(teacher.id, teacher.name)}
                      disabled={isToggling}
                      className="text-xs font-medium px-3 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                      title="Toggle Active / On Leave status"
                    >
                      Status
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(teacher.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 border border-transparent hover:border-red-100 transition-colors cursor-pointer"
                      title="Delete faculty"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 2. TABLE VIEW */}
      {!isTeachersLoading && viewMode === 'table' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-semibold select-none">
                  <th
                    onClick={() => {
                      if (sortField === 'name') {
                        setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
                      } else {
                        setSortField('name');
                        setSortOrder('asc');
                      }
                    }}
                    className="py-3 px-4 font-bold cursor-pointer hover:bg-slate-100 transition-colors"
                    title="Click to sort by Name"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Faculty Member</span>
                      {sortField === 'name' && (
                        <ArrowUpDown className="w-3 h-3 text-[#8E040D]" />
                      )}
                    </div>
                  </th>
                  <th
                    onClick={() => {
                      if (sortField === 'designation') {
                        setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
                      } else {
                        setSortField('designation');
                        setSortOrder('asc');
                      }
                    }}
                    className="py-3 px-4 font-bold cursor-pointer hover:bg-slate-100 transition-colors"
                    title="Click to sort by Designation"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Designation</span>
                      {sortField === 'designation' && (
                        <ArrowUpDown className="w-3 h-3 text-[#8E040D]" />
                      )}
                    </div>
                  </th>
                  <th
                    onClick={() => {
                      if (sortField === 'dept') {
                        setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
                      } else {
                        setSortField('dept');
                        setSortOrder('asc');
                      }
                    }}
                    className="py-3 px-4 font-bold cursor-pointer hover:bg-slate-100 transition-colors"
                    title="Click to sort by Department Short Code"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Department</span>
                    </div>
                  </th>
                  <th className="py-3 px-4 font-bold">Contact (Email / Phone)</th>
                  <th className="py-3 px-4 font-bold">Office Room</th>
                  <th className="py-3 px-4 font-bold text-center">Status</th>
                  <th className="py-3 px-4 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTeachers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No faculty members found
                    </td>
                  </tr>
                ) : (
                  filteredTeachers.map(teacher => (
                    <tr key={teacher.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{teacher.name}</div>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <span className="text-slate-500 font-mono text-[11px]">{teacher.facultyCode}</span>
                          {getCategoryBadge(teacher.category, teacher.departmentRole)}
                          {teacher.departmentRole === 'COORDINATOR' && (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                              Coordinator
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-800 font-medium">{teacher.designation}</td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-700">{teacher.deptCode}</td>
                      <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">
                        <div className="flex flex-col gap-1">
                          {teacher.email && (
                            <button
                              onClick={() => handleCopyText(teacher.email, 'email', teacher.id, 'Email')}
                              className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer text-left group"
                              title="Click to copy email"
                            >
                              <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate max-w-[170px]">{teacher.email}</span>
                              {copiedField?.id === teacher.id && copiedField.type === 'email' ? (
                                <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                              ) : (
                                <Copy className="w-3 h-3 text-slate-400 opacity-60 group-hover:opacity-100 shrink-0" />
                              )}
                            </button>
                          )}
                          {teacher.phone && (
                            <button
                              onClick={() =>
                                handleCopyText(formatPhone(teacher.phone), 'phone', teacher.id, 'Phone')
                              }
                              className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 cursor-pointer text-left group"
                              title="Click to copy phone"
                            >
                              <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{formatPhone(teacher.phone)}</span>
                              {copiedField?.id === teacher.id && copiedField.type === 'phone' ? (
                                <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                              ) : (
                                <Copy className="w-3 h-3 text-slate-400 opacity-60 group-hover:opacity-100 shrink-0" />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700">{teacher.officeRoom || '—'}</td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${teacher.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                        >
                          {teacher.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditModal(teacher)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(teacher.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 border border-slate-200 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL (CLEANED OF UNNECESSARY COUNTERS) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-5 max-h-[92vh] overflow-y-auto no-scrollbar shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className={`w-1.5 h-5 ${barColor} rounded-xs`} />
                <h3 className="text-base font-bold text-slate-900">
                  {editingTeacher ? `Edit Faculty (${editingTeacher.name})` : 'Add New Faculty Member'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitTeacher} className="py-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Anisur Rahman"
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Faculty Code / ID *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. FAC-CSE-028"
                    value={formFacultyCode}
                    onChange={e => setFormFacultyCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Faculty Category *
                  </label>
                  <select
                    value={formCategory}
                    onChange={e => {
                      const newCat = e.target.value;
                      setFormCategory(newCat);
                      if (newCat === 'Professor & Head Of The Department') {
                        setFormDepartmentRole('HEAD');
                        setFormDesignation('Professor');
                      } else if (newCat === 'Professor') {
                        setFormDesignation('Professor');
                      } else if (newCat === 'Associate Professor') {
                        setFormDesignation('Associate Professor');
                      } else if (newCat === 'Assistant Professor') {
                        setFormDesignation('Assistant Professor');
                      } else if (newCat === 'Lecturer') {
                        setFormDesignation('Lecturer');
                      } else if (newCat === 'Part Time') {
                        setFormDesignation('Adjunct Faculty');
                      }
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer"
                  >
                    {FACULTY_CATEGORIES.filter(c => c !== 'ALL').map(c => (
                      <option key={c} value={c}>
                        {c === 'Professor & Head Of The Department' ? 'D. Head' : c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Designation *
                  </label>
                  <select
                    value={formDesignation}
                    onChange={e => setFormDesignation(e.target.value as TeacherFacultyItem['designation'])}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer"
                  >
                    {DESIGNATION_OPTIONS.map(d => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Dynamic Departments from Database (Short Form & Same Row) */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Department *
                  </label>
                  <select
                    value={formDeptCode}
                    onChange={e => setFormDeptCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer"
                  >
                    {departmentOptions.map(d => (
                      <option key={d.code} value={d.code}>
                        {d.code}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Role (Short Form & Same Row) */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Role *
                  </label>
                  <select
                    value={formDepartmentRole}
                    onChange={e => setFormDepartmentRole(e.target.value as 'NONE' | 'HEAD' | 'COORDINATOR')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#8E040D] focus:bg-white cursor-pointer"
                  >
                    <option value="NONE">Faculty</option>
                    <option value="HEAD">D. Head</option>
                    <option value="COORDINATOR">Coordinator</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Office Room / Cabin
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Room-408, Block A"
                    value={formOfficeRoom}
                    onChange={e => setFormOfficeRoom(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={e => setFormStatus(e.target.value as TeacherFacultyItem['status'])}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Sabbatical">Sabbatical</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-mono uppercase font-bold text-slate-700">
                      Email (Login ID - Unique) *
                    </label>
                    {formEmail.trim() &&
                      teachers.some(
                        t =>
                          t.email.toLowerCase() === formEmail.trim().toLowerCase() &&
                          t.id !== editingTeacher?.id
                      ) && (
                        <span className="text-[10px] text-red-600 font-bold animate-pulse">
                          ⚠️ Already in use
                        </span>
                      )}
                  </div>
                  <input
                    type="email"
                    required
                    placeholder="e.g. anisur.cse@dailycampus.edu"
                    value={formEmail}
                    onChange={e => setFormEmail(e.target.value)}
                    className={`w-full rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none transition-colors ${formEmail.trim() &&
                      teachers.some(
                        t =>
                          t.email.toLowerCase() === formEmail.trim().toLowerCase() &&
                          t.id !== editingTeacher?.id
                      )
                      ? 'bg-red-50/70 border border-red-300 text-red-900 focus:border-red-500'
                      : 'bg-slate-50 border border-slate-200 text-slate-900 focus:border-slate-400 focus:bg-white'
                      }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 01711-000000"
                    value={formPhone}
                    onChange={e => setFormPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Initial Login Password
                  </label>
                  <input
                    type="text"
                    placeholder="teacher123"
                    value={formPassword}
                    onChange={e => setFormPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white"
                  />
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Default is <span className="font-mono font-bold text-slate-700">teacher123</span>. Faculty logs in with their email & this password.
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-700 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className={`px-4 py-2 rounded-lg text-white text-xs font-semibold transition-colors shadow-xs cursor-pointer ${btnColor}`}
                >
                  {isCreating || isUpdating
                    ? 'Saving to Database...'
                    : editingTeacher
                      ? 'Update Faculty'
                      : 'Save Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-xl max-w-sm w-full p-5 shadow-xl">
            <div className="flex items-center gap-2 text-red-700 mb-2 font-bold text-sm">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span>Remove Faculty Member?</span>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Are you sure you want to permanently delete this faculty member from MongoDB Atlas?
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3.5 py-1.5 rounded-lg text-slate-700 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={isDeleting}
                onClick={() => {
                  const target = teachers.find(t => t.id === deleteConfirmId);
                  if (target) handleDeleteTeacher(target.id, target.name);
                }}
                className="px-4 py-1.5 rounded-lg bg-red-700 text-white text-xs font-semibold hover:bg-red-800 transition-colors shadow-xs cursor-pointer"
              >
                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeachersManagementView;
