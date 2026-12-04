import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DepartmentEntityItem,
  saveAdminDepartment,
  deleteAdminDepartment,
} from '../../../features/admin/adminEntityStore';
import {
  useGetDepartmentsQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
  Department,
} from '../../../features/infrastructure/infrastructureApi';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  AlertTriangle,
  Sparkles,
  X,
  LayoutGrid,
  Table,
  User,
  MapPin,
  Users,
  ArrowUpRight,
  RefreshCw,
  CheckCircle2,
  Layers,
} from 'lucide-react';

const STATUS_OPTIONS: DepartmentEntityItem['status'][] = ['Active', 'Accredited', 'Under Review'];

// Convert backend API Department to UI DepartmentEntityItem
const mapApiToEntity = (d: Department): DepartmentEntityItem => ({
  id: d._id,
  code: d.shortCode || d.code || '',
  name: d.name,
  headName: d.headName || 'Head of Department',
  headEmail: d.email || d.headEmail || `${(d.shortCode || d.code || 'dept').toLowerCase()}.head@dailycampus.edu`,
  studentsCount: d.studentsCount ?? 0,
  batchesCount: d.batchesCount ?? 0,
  facultyCount: d.facultyCount ?? 0,
  roomsCount: d.roomsCount ?? 0,
  officeLocation: d.officeRoom || d.officeLocation || 'Main Campus',
  building: d.building || '',
  status: (d.status as DepartmentEntityItem['status']) || 'Active',
});

export const DepartmentsManagementView: React.FC = () => {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState<DepartmentEntityItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // RTK Query API Hooks - Direct live Connection (No Mock/Seed)
  const {
    data: apiData,
    isLoading: isApiLoading,
    isFetching: isApiFetching,
    refetch: refetchDepts,
    error: apiError,
  } = useGetDepartmentsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const [createDepartmentApi, { isLoading: isCreating }] = useCreateDepartmentMutation();
  const [updateDepartmentApi, { isLoading: isUpdating }] = useUpdateDepartmentMutation();
  const [deleteDepartmentApi, { isLoading: isDeleting }] = useDeleteDepartmentMutation();

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<DepartmentEntityItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form State
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formHeadName, setFormHeadName] = useState('');
  const [formHeadEmail, setFormHeadEmail] = useState('');
  const [formStudentsCount, setFormStudentsCount] = useState<number>(300);
  const [formFacultyCount, setFormFacultyCount] = useState<number>(18);
  const [formRoomsCount, setFormRoomsCount] = useState<number>(8);
  const [formOfficeLocation, setFormOfficeLocation] = useState('Academic Block A, Level 4');
  const [formBuilding, setFormBuilding] = useState('Academic Block A');
  const [formStatus, setFormStatus] = useState<DepartmentEntityItem['status']>('Active');
  const [formSystemType, setFormSystemType] = useState<'BI_SEMESTER' | 'TRI_SEMESTER'>('BI_SEMESTER');

  // Directly bind state to the live MongoDB Atlas API response
  useEffect(() => {
    if (apiData?.departments) {
      const mapped = apiData.departments.map(mapApiToEntity);
      setDepartments(mapped);
      // Synchronize to storage mirror for routine selectors
      mapped.forEach(d => saveAdminDepartment(d));
    }
  }, [apiData]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const filteredDepartments = useMemo(() => {
    return departments.filter(d => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        d.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.headName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.officeLocation.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = selectedStatus === 'ALL' || d.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [departments, searchQuery, selectedStatus]);

  const handleOpenCreateModal = () => {
    setEditingDept(null);
    setFormCode('');
    setFormName('');
    setFormHeadName('');
    setFormHeadEmail('');
    setFormStudentsCount(250);
    setFormFacultyCount(16);
    setFormRoomsCount(8);
    setFormOfficeLocation('Academic Block A, Level 3');
    setFormBuilding('Academic Block A');
    setFormStatus('Active');
    setFormSystemType('BI_SEMESTER');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (dept: DepartmentEntityItem) => {
    setEditingDept(dept);
    setFormCode(dept.code);
    setFormName(dept.name);
    setFormHeadName(dept.headName);
    setFormHeadEmail(dept.headEmail);
    setFormStudentsCount(dept.studentsCount || 0);
    setFormFacultyCount(dept.facultyCount || 0);
    setFormRoomsCount(dept.roomsCount || 0);
    setFormOfficeLocation(dept.officeLocation);
    setFormBuilding(dept.building || 'Academic Block A');
    setFormStatus(dept.status);
    setFormSystemType('BI_SEMESTER');
    setIsModalOpen(true);
  };

  const handleSubmitDept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCode.trim() || !formName.trim()) {
      alert('Please fill out Department Code and Department Name');
      return;
    }

    const cleanCode = formCode.trim().toUpperCase();
    const cleanName = formName.trim();

    const payload: Omit<DepartmentEntityItem, 'id'> & { id?: string } = {
      id: editingDept ? editingDept.id : undefined,
      code: cleanCode,
      name: cleanName,
      headName: formHeadName.trim() || 'Head of Department',
      headEmail: formHeadEmail.trim() || `${cleanCode.toLowerCase()}.head@dailycampus.edu`,
      studentsCount: Number(formStudentsCount) || 100,
      batchesCount: editingDept?.batchesCount || 4,
      facultyCount: Number(formFacultyCount) || 5,
      roomsCount: Number(formRoomsCount) || 4,
      officeLocation: formOfficeLocation.trim() || 'Main Campus',
      building: formBuilding.trim() || 'Academic Block A',
      status: formStatus,
    };

    try {
      if (editingDept) {
        const res = await updateDepartmentApi({
          id: editingDept.id,
          name: payload.name,
          shortCode: payload.code,
          code: payload.code,
          headName: payload.headName,
          email: payload.headEmail,
          headEmail: payload.headEmail,
          officeRoom: payload.officeLocation,
          officeLocation: payload.officeLocation,
          building: payload.building,
          status: payload.status,
          studentsCount: payload.studentsCount,
          facultyCount: payload.facultyCount,
          roomsCount: payload.roomsCount,
          batchesCount: payload.batchesCount,
          systemType: formSystemType,
        }).unwrap();

        const updatedItem: DepartmentEntityItem = {
          ...payload,
          id: res.department?._id || editingDept.id,
        };

        setDepartments(prev =>
          prev.map(d => (d.id === editingDept.id || d.code === cleanCode ? updatedItem : d))
        );
        setIsModalOpen(false);
        showToast(`🎉 Department ${cleanCode} updated in database!`);
        refetchDepts();
      } else {
        await createDepartmentApi({
          name: payload.name,
          shortCode: payload.code,
          code: payload.code,
          headName: payload.headName,
          email: payload.headEmail,
          headEmail: payload.headEmail,
          officeRoom: payload.officeLocation,
          officeLocation: payload.officeLocation,
          building: payload.building,
          status: payload.status,
          studentsCount: payload.studentsCount,
          facultyCount: payload.facultyCount,
          roomsCount: payload.roomsCount,
          batchesCount: payload.batchesCount,
          systemType: formSystemType,
        }).unwrap();

        setIsModalOpen(false);
        showToast(`🎉 Department ${cleanCode} created in database!`);
        refetchDepts();
      }
    } catch (err: any) {
      console.error('Database Error:', err);
      const errMsg = err?.data?.message || err?.message || 'Failed to save to database. Please check connection.';
      alert(`Database Error: ${errMsg}`);
    }
  };

  const handleDeleteDept = async (id: string, code: string) => {
    try {
      await deleteDepartmentApi(id).unwrap();
      deleteAdminDepartment(id);
      setDeleteConfirmId(null);
      showToast(`Department ${code} deleted from database.`);
      refetchDepts();
    } catch (err: any) {
      alert(`Database Delete Error: ${err?.data?.message || err?.message || 'Could not delete from database'}`);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Toast Notification (Bottom Right, Simple & Clean) */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[9999] bg-white text-slate-800 px-4 py-2.5 rounded-xl shadow-lg border border-slate-200 text-xs font-medium flex items-center gap-2.5 transition-all animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/60">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
          <span className="text-slate-800 font-medium">{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Header - Mobile First */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg sm:text-xl font-bold text-[#8E040D] tracking-tight">
              Academic Departments
            </h1>
            <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
              ({departments.length})
            </span>
          </div>
          <div className="h-0.5 w-12 bg-[#8E040D] mt-1" />
        </div>

        {/* Action Controls: Refresh + View Mode Toggle + Add Department */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Refresh Button */}
          <button
            onClick={() => refetchDepts()}
            disabled={isApiFetching}
            className="p-1.5 text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh departments"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isApiFetching ? 'animate-spin text-[#8E040D]' : ''}`} />
          </button>

          <div className="flex items-center bg-white border border-slate-200 rounded-lg p-0.5 shadow-2xs">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${viewMode === 'cards'
                  ? 'bg-[#8E040D] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
              title="Card View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${viewMode === 'table'
                  ? 'bg-[#8E040D] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
              title="Table View"
            >
              <Table className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-white text-xs font-semibold bg-[#8E040D] hover:bg-[#720209] active:scale-[0.98] transition-all cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Department</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 sm:p-3.5 space-y-2.5 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 shrink-0" />
            <input
              type="text"
              placeholder="Search by code, name, head, or location..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-8 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#990000] focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="flex-1 sm:flex-none bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#990000] transition-colors"
            >
              <option value="ALL">All Statuses</option>
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {(selectedStatus !== 'ALL' || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedStatus('ALL');
                  setSearchQuery('');
                }}
                className="text-xs text-[#990000] hover:text-[#7a0000] font-bold px-2 py-1.5 transition-colors cursor-pointer shrink-0"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Direct Database Connection Loading */}
      {isApiLoading && (
        <div className="p-10 text-center bg-white border border-slate-200 rounded-xl space-y-2">
          <RefreshCw className="w-5 h-5 text-[#8E040D] animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-600">Loading departments directly from MongoDB Atlas...</p>
        </div>
      )}

      {/* Direct Database Error Banner */}
      {apiError && !isApiLoading && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <p className="text-xs text-red-800 font-medium">Could not connect to MongoDB database.</p>
          </div>
          <button
            onClick={() => refetchDepts()}
            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 1. CARD VIEW (RESPONSIVE MOBILE FIRST) */}
      {!isApiLoading && !apiError && viewMode === 'cards' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-bold text-slate-500 tracking-wider uppercase font-mono">
              DEPARTMENTS LIST ({filteredDepartments.length})
            </span>
          </div>

          {filteredDepartments.length === 0 ? (
            <div className="p-8 text-center text-slate-400 bg-white border border-slate-200 rounded-xl">
              No departments match your search
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-3.5">
              {filteredDepartments.map(dept => (
                <div
                  key={dept.id}
                  className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-2xs hover:shadow-xs transition-all duration-200 overflow-hidden flex flex-col justify-between"
                >
                  {/* Card Content */}
                  <div className="p-3.5 sm:p-4 space-y-2.5">
                    {/* Top row: Code badge + Full name + Status */}
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-2.5 py-1 rounded-md bg-red-50 border border-red-200 text-[#990000] font-mono font-bold text-xs shrink-0">
                          {dept.code}
                        </span>
                        <h2 className="text-sm font-bold text-slate-900 leading-snug truncate">
                          {dept.name}
                        </h2>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${dept.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : dept.status === 'Accredited'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                      >
                        {dept.status}
                      </span>
                    </div>

                    {/* Meta Details */}
                    <div className="space-y-1.5 pt-0.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">
                          <strong className="text-slate-800 font-medium">{dept.headName}</strong>{' '}
                          <span className="text-slate-500">({dept.headEmail})</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate text-slate-600">{dept.officeLocation}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-semibold text-slate-800 truncate">
                          {dept.studentsCount.toLocaleString()} Students • {dept.facultyCount.toLocaleString()} Faculty • {(dept.batchesCount ?? 0).toLocaleString()} Batches
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Actions Footer */}
                  <div className="px-3.5 sm:px-4 py-2.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => navigate(`/deptment/${dept.code.toLowerCase()}`)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#990000] hover:bg-[#7a0000] active:scale-[0.98] text-white font-semibold text-xs transition-all cursor-pointer"
                    >
                      <span>View Portal</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-80" />
                    </button>

                    <button
                      onClick={() => handleOpenEditModal(dept)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
                      title="Edit Department"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => setDeleteConfirmId(dept.id)}
                      className="p-2 rounded-lg bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 text-slate-400 hover:text-red-700 transition-colors cursor-pointer"
                      title="Delete Department"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. TABLE VIEW */}
      {!isApiLoading && !apiError && viewMode === 'table' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-semibold">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Department Name</th>
                  <th className="py-3 px-4">Head / Coordinator</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Students</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDepartments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No departments found
                    </td>
                  </tr>
                ) : (
                  filteredDepartments.map(dept => (
                    <tr key={dept.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">{dept.code}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{dept.name}</td>
                      <td className="py-3 px-4 text-slate-700">{dept.headName}</td>
                      <td className="py-3 px-4 text-slate-600">{dept.officeLocation}</td>
                      <td className="py-3 px-4 font-mono text-slate-800">{dept.studentsCount}</td>
                      <td className="py-3 px-4 text-center text-slate-800 font-medium">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${dept.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : dept.status === 'Accredited'
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                        >
                          {dept.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => navigate(`/deptment/${dept.code.toLowerCase()}`)}
                            className="p-1.5 rounded text-red-700 hover:bg-red-50 border border-slate-200 transition-colors cursor-pointer"
                            title="View Portal"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenEditModal(dept)}
                            className="p-1.5 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(dept.id)}
                            className="p-1.5 rounded text-slate-400 hover:text-red-700 hover:bg-red-50 border border-slate-200 transition-colors cursor-pointer"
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

      {/* CREATE / EDIT MODAL (BOTTOM SHEET ON MOBILE, CENTERED ON DESKTOP) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-t-2xl sm:rounded-xl w-full max-w-lg p-4 sm:p-5 max-h-[92vh] overflow-y-auto shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-5 bg-[#990000] rounded-xs" />
                <h3 className="text-base font-bold text-slate-900">
                  {editingDept ? `Edit Department (${editingDept.code})` : 'Add Department'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitDept} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Department Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CSE, EEE, ARCH"
                    value={formCode}
                    onChange={e => setFormCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#990000] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={e => setFormStatus(e.target.value as DepartmentEntityItem['status'])}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
                  >
                    {STATUS_OPTIONS.map(s => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Department Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Computer Science & Engineering"
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#990000] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Head of Department
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Mahmudul Hasan"
                    value={formHeadName}
                    onChange={e => setFormHeadName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Head Email
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. cse.head@dailycampus.edu"
                    value={formHeadEmail}
                    onChange={e => setFormHeadEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Office Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Block A, Level 4"
                    value={formOfficeLocation}
                    onChange={e => setFormOfficeLocation(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Building / Campus Block
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Academic Block A"
                    value={formBuilding}
                    onChange={e => setFormBuilding(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Academic System Type
                  </label>
                  <select
                    value={formSystemType}
                    onChange={e => setFormSystemType(e.target.value as 'BI_SEMESTER' | 'TRI_SEMESTER')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#990000]"
                  >
                    <option value="BI_SEMESTER">Bi-Semester (8 Terms - 4 Years)</option>
                    <option value="TRI_SEMESTER">Tri-Semester (12 Terms - 4 Years)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Students Count
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formStudentsCount}
                    onChange={e => setFormStudentsCount(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#990000]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Faculty Count
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formFacultyCount}
                    onChange={e => setFormFacultyCount(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#990000]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Dedicated Rooms Count
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formRoomsCount}
                    onChange={e => setFormRoomsCount(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#990000]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg text-slate-700 text-xs font-semibold hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-lg bg-[#990000] hover:bg-[#7a0000] active:scale-[0.98] text-white text-xs font-semibold transition-all cursor-pointer shadow-xs disabled:opacity-60 flex items-center justify-center gap-1.5"
                >
                  {(isCreating || isUpdating) && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingDept ? (isUpdating ? 'Updating...' : 'Update Department') : (isCreating ? 'Saving...' : 'Save Department')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteConfirmId && (() => {
        const targetDept = departments.find(d => d.id === deleteConfirmId);
        return (
          <div
            onClick={() => setDeleteConfirmId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn"
          >
            <div
              onClick={e => e.stopPropagation()}
              className="relative bg-white border border-slate-200 rounded-2xl max-w-sm sm:max-w-md w-full p-5 sm:p-6 shadow-2xl text-center space-y-3.5 animate-fadeIn"
            >
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="absolute right-3.5 top-3.5 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Danger Icon */}
              <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto shadow-2xs">
                <Trash2 className="w-5 h-5 stroke-[2.2]" />
              </div>

              {/* Title & Warning */}
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Delete Department?
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Are you sure you want to delete this department? This action is permanent and cannot be undone.
                </p>
              </div>

              {/* Target Preview Box */}
              {targetDept && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-left flex items-start gap-2.5">
                  <span className="px-2.5 py-1 rounded-md bg-red-100/70 border border-red-200 text-[#990000] font-mono font-bold text-xs shrink-0 mt-0.5">
                    {targetDept.code}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-slate-900 truncate">
                      {targetDept.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                      Head: {targetDept.headName} • {targetDept.officeLocation}
                    </p>
                    <p className="text-[11px] text-slate-600 font-semibold mt-1">
                      {targetDept.studentsCount.toLocaleString()} Enrolled Students
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 font-semibold text-xs border border-slate-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (targetDept) handleDeleteDept(targetDept.id, targetDept.code);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white font-semibold text-xs shadow-xs hover:shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Confirm Delete</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default DepartmentsManagementView;
