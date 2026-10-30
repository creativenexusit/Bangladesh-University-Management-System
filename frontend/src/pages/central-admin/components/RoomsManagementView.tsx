import React, { useState, useEffect, useMemo } from 'react';
import {
  CampusRoomItem,
  saveAdminRoom,
  deleteAdminRoom,
} from '../../../features/admin/adminEntityStore';
import {
  useGetRoomsQuery,
  useCreateRoomMutation,
  useUpdateRoomMutation,
  useDeleteRoomMutation,
  useGetDepartmentsQuery,
  Room,
  Department,
} from '../../../features/infrastructure/infrastructureApi';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  X,
  LayoutGrid,
  Table,
  RefreshCw,
  Building,
} from 'lucide-react';

interface RoomsManagementViewProps {
  initialDeptFilter?: string;
  isDeptView?: boolean;
  deptShortName?: string;
}

const AVAILABLE_FACILITIES = [
  'Projector',
  'Air Conditioner',
  'Smart Board',
  'Sound System',
  'High-end PCs',
  'Wi-Fi',
  'Dual Projectors',
  'Oscilloscopes',
  'Circuit Trainers',
  'Moot Court Setup',
  'Lab Equipment',
  'Safety Hood',
];

export const BUILDING_OPTIONS = [
  'Main Academic Building',
  'Health Science Complex',
  'Engineering Complex',
  'Academic Block A',
  'Academic Block B',
  'Academic Block C',
];

export const ROOM_TYPES: CampusRoomItem['type'][] = [
  'Classroom',
  'Lab',
  'Electronics Lab',
  'Computer Lab',
  'Moot Court',
  'Seminar Hall',
  'Auditorium',
  'Conference Room',
];

const FLOOR_OPTIONS = [
  { value: 'Level-1', label: 'Level-1' },
  { value: 'Level-2', label: 'Level-2' },
  { value: 'Level-3', label: 'Level-3' },
  { value: 'Ground', label: 'Ground Floor' },
  { value: 'Basement', label: 'Basement' },
];

const DEFAULT_BU_DEPTS: { code: string; label: string }[] = [
  { code: 'Central Pool', label: 'Central Pool (General)' },
  { code: 'CSE', label: 'CSE - Dept. of Computer Science & Engineering' },
  { code: 'BBA', label: 'BBA - Dept. of Business Administration' },
  { code: 'EEE', label: 'EEE - Dept. of Electrical & Electronic Engineering' },
  { code: 'PHARM', label: 'PHARM - Dept. of Pharmacy' },
  { code: 'LAW', label: 'LAW - Dept. of Law' },
  { code: 'ARCH', label: 'ARCH - Dept. of Architecture' },
  { code: 'ENG', label: 'ENG - Dept. of English' },
  { code: 'ECO', label: 'ECO - Dept. of Economics' },
  { code: 'MATH', label: 'MATH - Dept. of Mathematics' },
  { code: 'SOC', label: 'SOC - Dept. of Sociology' },
];

const formatFloor = (floor: number | string | undefined): string => {
  if (!floor) return 'Level-1';
  const str = String(floor).trim();
  if (str.startsWith('Level-')) return str;
  if (str === '0' || str.toLowerCase() === 'ground') return 'Ground Floor';
  return `Level-${str}`;
};

// Convert API Room to UI CampusRoomItem
const mapApiToEntity = (r: Room): CampusRoomItem => ({
  id: r._id,
  roomCode: r.roomNumber || r.roomCode || '',
  title: r.title || r.roomNumber || '',
  building: r.building || r.buildingName || 'Main Academic Building',
  floor: r.floor || 'Level-1',
  type: r.type || r.roomType || 'Classroom',
  capacity: r.capacity || 60,
  facilities: Array.isArray(r.facilities) ? r.facilities : [],
  department: r.department || 'Central Pool',
  status: (r.status as CampusRoomItem['status']) || 'Available',
  notes: r.notes || '',
});

export const RoomsManagementView: React.FC<RoomsManagementViewProps> = ({
  initialDeptFilter,
  isDeptView = false,
  deptShortName,
}) => {
  const [rooms, setRooms] = useState<CampusRoomItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBuilding, setSelectedBuilding] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedFloor, setSelectedFloor] = useState<string>('ALL');
  const [selectedDept, setSelectedDept] = useState<string>(initialDeptFilter || 'ALL');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('table');

  // RTK Query API Hooks - Direct Live Database Connection (No Mock/Seed)
  const {
    data: apiData,
    isLoading: isApiLoading,
    isFetching: isApiFetching,
    refetch: refetchRooms,
    error: apiError,
  } = useGetRoomsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const [createRoomApi, { isLoading: isCreating }] = useCreateRoomMutation();
  const [updateRoomApi, { isLoading: isUpdating }] = useUpdateRoomMutation();
  const [deleteRoomApi, { isLoading: isDeleting }] = useDeleteRoomMutation();

  // Dynamic Departments directly from MongoDB (/admin/departments)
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

  // Dynamically constructed from live database departments
  const departmentOptions = useMemo(() => {
    const opts: { code: string; label: string }[] = [];

    // Central Pool is default for general / shared academic rooms
    opts.push({ code: 'Central Pool', label: 'Central Pool (General)' });

    if (liveDepartments && liveDepartments.length > 0) {
      liveDepartments.forEach(d => {
        const code = (d.shortCode || d.code || '').trim();
        if (code && !opts.some(o => o.code.toUpperCase() === code.toUpperCase())) {
          opts.push({
            code,
            label: d.name ? `${code} - ${d.name}` : code,
          });
        }
      });
    } else {
      DEFAULT_BU_DEPTS.forEach(d => {
        if (!opts.some(o => o.code.toUpperCase() === d.code.toUpperCase())) {
          opts.push(d);
        }
      });
    }

    // In case existing rooms have a department code not in DB yet, preserve it
    rooms.forEach(r => {
      if (r.department && !opts.some(o => o.code.toUpperCase() === r.department.toUpperCase())) {
        opts.push({ code: r.department, label: r.department });
      }
    });

    return opts;
  }, [liveDepartments, rooms]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<CampusRoomItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  // Form State
  const [formRoomCode, setFormRoomCode] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formBuilding, setFormBuilding] = useState('Main Academic Building');
  const [formFloor, setFormFloor] = useState<string | number>('Level-1');
  const [formType, setFormType] = useState<CampusRoomItem['type']>('Classroom');
  const [formCapacity, setFormCapacity] = useState<number>(60);
  const [formFacilities, setFormFacilities] = useState<string[]>([
    'Projector',
    'Air Conditioner',
    'Wi-Fi',
  ]);
  const [formDept, setFormDept] = useState<string>(deptShortName || 'Central Pool');
  const [formStatus, setFormStatus] = useState<CampusRoomItem['status']>('Available');
  const [formNotes, setFormNotes] = useState('');

  // Directly bind state to the live MongoDB Atlas API response
  useEffect(() => {
    const rawList: Room[] | undefined =
      apiData?.rooms ||
      (apiData as any)?.data ||
      (Array.isArray(apiData) ? (apiData as Room[]) : undefined);

    if (rawList && Array.isArray(rawList)) {
      const mapped = rawList.map(mapApiToEntity);
      setRooms(mapped);
      // Synchronize memory mirror for routine selectors
      mapped.forEach(r => saveAdminRoom(r));
    }
  }, [apiData]);

  const showToast = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(prev => (prev?.message === message ? null : prev));
    }, 4500);
  };

  // Collect building options from default list + rooms
  const allBuildingOptions = useMemo(() => {
    const list = [...BUILDING_OPTIONS];
    rooms.forEach(r => {
      if (r.building && !list.includes(r.building)) {
        list.push(r.building);
      }
    });
    return list;
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    return rooms.filter(room => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        q === '' ||
        room.roomCode.toLowerCase().includes(q) ||
        room.title.toLowerCase().includes(q) ||
        room.building.toLowerCase().includes(q) ||
        room.type.toLowerCase().includes(q) ||
        room.department.toLowerCase().includes(q) ||
        String(room.floor).toLowerCase().includes(q);

      const matchesBuilding = selectedBuilding === 'ALL' || room.building === selectedBuilding;
      const matchesType = selectedType === 'ALL' || room.type === selectedType;
      const matchesStatus = selectedStatus === 'ALL' || room.status === selectedStatus;
      const matchesFloor = selectedFloor === 'ALL' || room.floor === selectedFloor;
      const matchesDept =
        selectedDept === 'ALL' ||
        room.department.toUpperCase() === selectedDept.toUpperCase();

      return matchesSearch && matchesBuilding && matchesType && matchesStatus && matchesFloor && matchesDept;
    });
  }, [rooms, searchQuery, selectedBuilding, selectedType, selectedStatus, selectedFloor, selectedDept]);

  const handleOpenCreateModal = () => {
    setEditingRoom(null);
    setFormRoomCode('');
    setFormTitle('');
    setFormBuilding('Main Academic Building');
    setFormFloor('Level-1');
    setFormType('Classroom');
    setFormCapacity(60);
    setFormFacilities(['Projector', 'Air Conditioner', 'Wi-Fi']);
    setFormDept(deptShortName || 'Central Pool');
    setFormStatus('Available');
    setFormNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (room: CampusRoomItem) => {
    setEditingRoom(room);
    setFormRoomCode(room.roomCode);
    setFormTitle(room.title);
    setFormBuilding(room.building || 'Main Academic Building');
    setFormFloor(room.floor || 'Level-1');
    setFormType(room.type || 'Classroom');
    setFormCapacity(room.capacity || 60);
    setFormFacilities(room.facilities || []);
    setFormDept(room.department || 'Central Pool');
    setFormStatus(room.status || 'Available');
    setFormNotes(room.notes || '');
    setIsModalOpen(true);
  };

  const handleToggleFacility = (facility: string) => {
    if (formFacilities.includes(facility)) {
      setFormFacilities(formFacilities.filter(f => f !== facility));
    } else {
      setFormFacilities([...formFacilities, facility]);
    }
  };

  const handleSubmitRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRoomCode.trim()) {
      showToast('Please provide a Room Code/Number', 'warning');
      return;
    }

    const payload = {
      roomNumber: formRoomCode.trim(),
      roomCode: formRoomCode.trim(),
      title: formTitle.trim() || `${formType} ${formRoomCode.trim()}`,
      building: formBuilding.trim() || 'Main Academic Building',
      buildingName: formBuilding.trim() || 'Main Academic Building',
      floor: String(formFloor).trim() || 'Level-1',
      type: formType,
      roomType: formType,
      capacity: Number(formCapacity) || 60,
      facilities: formFacilities,
      department: formDept,
      status: formStatus,
      notes: formNotes.trim(),
    };

    try {
      if (editingRoom) {
        await updateRoomApi({ id: editingRoom.id, ...payload }).unwrap();
        setIsModalOpen(false);
        showToast(`🎉 Room ${formRoomCode} updated in database!`, 'success');
        refetchRooms();
      } else {
        await createRoomApi(payload).unwrap();
        setIsModalOpen(false);
        showToast(`🎉 Room ${formRoomCode} created in database!`, 'success');
        refetchRooms();
      }
    } catch (err: any) {
      console.error('Database Error:', err);
      showToast(err?.data?.message || err?.message || 'Failed to save room to database', 'error');
    }
  };

  const handleDeleteRoom = async (id: string, code: string) => {
    try {
      await deleteRoomApi(id).unwrap();
      deleteAdminRoom(id);
      setDeleteConfirmId(null);
      showToast(`Room ${code} deleted from database.`, 'success');
      refetchRooms();
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Could not delete room from database', 'error');
    }
  };

  const accentColor = 'text-[#8E040D]';
  const barColor = 'bg-[#8E040D]';
  const borderBarColor = 'border-l-[#8E040D]';
  const btnColor = 'bg-[#8E040D] hover:bg-[#720209] text-white';

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Toast Notification (Bottom Right, Clean & Dynamic) */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[9999] max-w-md bg-white text-slate-800 p-4 rounded-xl shadow-2xl border text-xs font-medium flex items-start gap-3 transition-all animate-in fade-in slide-in-from-bottom-3 duration-200 ${
            toast.type === 'error'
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
              className={`font-bold block text-xs ${
                toast.type === 'error'
                  ? 'text-red-700'
                  : toast.type === 'warning'
                  ? 'text-amber-700'
                  : 'text-slate-900'
              }`}
            >
              {toast.type === 'error' ? 'Notice Error' : toast.type === 'warning' ? 'Warning' : 'Success'}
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
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg sm:text-xl font-bold text-[#8E040D] tracking-tight">
              {isDeptView && deptShortName
                ? `${deptShortName} Department Allocated Rooms & Labs`
                : 'Rooms & Laboratories'}
            </h1>
            <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
              ({rooms.length})
            </span>
          </div>
          <div className="h-0.5 w-12 bg-[#8E040D] mt-1" />
        </div>

        {/* Action Controls: Refresh + View Mode Toggle + Add Room */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Refresh Button */}
          <button
            onClick={() => refetchRooms()}
            disabled={isApiFetching}
            className="p-1.5 text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh rooms from database"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isApiFetching ? 'animate-spin text-[#8E040D]' : ''}`} />
          </button>

          <div className="flex items-center bg-white border border-slate-200 rounded-lg p-0.5 shadow-2xs">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'cards'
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
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'table'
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
            <span>Add Room</span>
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
              placeholder="Search by Room Code (e.g. 1001 CSE, 101-BUS, P.Lab-02)..."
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
            {/* Floor / Level Filter */}
            <select
              value={selectedFloor}
              onChange={e => setSelectedFloor(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Levels</option>
              <option value="Level-1">Level-1</option>
              <option value="Level-2">Level-2</option>
              <option value="Level-3">Level-3</option>
            </select>

            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Types</option>
              {ROOM_TYPES.map(t => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            {!isDeptView && (
              <select
                value={selectedDept}
                onChange={e => setSelectedDept(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer max-w-[200px]"
              >
                <option value="ALL">All Depts</option>
                {departmentOptions.map(d => (
                  <option key={d.code} value={d.code}>
                    {d.label}
                  </option>
                ))}
              </select>
            )}

            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Occupied">Occupied</option>
              <option value="Maintenance">Maintenance</option>
            </select>

            {(selectedBuilding !== 'ALL' ||
              selectedType !== 'ALL' ||
              selectedStatus !== 'ALL' ||
              selectedFloor !== 'ALL' ||
              (selectedDept !== 'ALL' && !isDeptView) ||
              searchQuery) && (
              <button
                onClick={() => {
                  setSelectedBuilding('ALL');
                  setSelectedType('ALL');
                  setSelectedStatus('ALL');
                  setSelectedFloor('ALL');
                  setSelectedDept(initialDeptFilter || 'ALL');
                  setSearchQuery('');
                }}
                className={`text-xs ${accentColor} hover:underline font-bold px-2 py-1 cursor-pointer`}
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
          <p className="text-xs font-semibold text-slate-600">Loading rooms directly from MongoDB Atlas...</p>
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
            onClick={() => refetchRooms()}
            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 1. CARD VIEW */}
      {!isApiLoading && !apiError && viewMode === 'cards' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className={`text-[11px] font-bold ${accentColor} tracking-wider uppercase font-mono`}>
              INVENTORY ITEMS ({filteredRooms.length})
            </span>
          </div>

          {filteredRooms.length === 0 ? (
            <div className="p-8 text-center text-slate-400 bg-white border border-slate-200 rounded-xl">
              No rooms match the criteria
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredRooms.map(room => (
                <div
                  key={room.id}
                  className={`border border-slate-200 border-l-4 ${borderBarColor} rounded-xl p-4 bg-white flex flex-col justify-between gap-3 shadow-2xs hover:shadow-xs transition-all`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-bold text-sm text-slate-900">
                          {room.roomCode}
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono">
                          {formatFloor(room.floor)}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          room.status === 'Available'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : room.status === 'Occupied'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {room.status}
                      </span>
                    </div>

                    <div className="text-xs font-medium text-slate-800">
                      {room.title}
                    </div>

                    <div className="text-[11px] text-slate-500 flex items-center gap-2">
                      <span>{room.type}</span>
                      <span>•</span>
                      <span>{room.department}</span>
                      <span>•</span>
                      <span>{room.capacity} seats</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-mono">
                      {room.building}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEditModal(room)}
                        className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                        title="Edit Room"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(room.id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 border border-slate-200 transition-colors cursor-pointer"
                        title="Delete Room"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
                  <th className="py-3 px-4 font-mono">Room Code</th>
                  <th className="py-3 px-4">Room Title</th>
                  <th className="py-3 px-4">Floor / Level</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Capacity</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRooms.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No rooms found matching filter
                    </td>
                  </tr>
                ) : (
                  filteredRooms.map(room => (
                    <tr key={room.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">{room.roomCode}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{room.title}</td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {formatFloor(room.floor)}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-slate-800">{room.department}</td>
                      <td className="py-3 px-4 text-slate-700">{room.type}</td>
                      <td className="py-3 px-4 font-mono text-slate-800">{room.capacity} seats</td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            room.status === 'Available'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : room.status === 'Occupied'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {room.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditModal(room)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(room.id)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 border border-slate-200 transition-colors cursor-pointer"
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

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl p-5 max-h-[92vh] overflow-y-auto no-scrollbar shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className={`w-1.5 h-5 ${barColor} rounded-xs`} />
                <h3 className="text-base font-bold text-slate-900">
                  {editingRoom ? `Edit Room (${editingRoom.roomCode})` : 'Add New Campus Room'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitRoom} className="py-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Room Code */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Room Code / Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 1001 CSE, 101-BUS, P.Lab-02"
                    value={formRoomCode}
                    onChange={e => setFormRoomCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white"
                  />
                </div>

                {/* Room Title */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Room Title / Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 1001 CSE Classroom"
                    value={formTitle}
                    onChange={e => setFormTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white"
                  />
                </div>

                {/* Floor / Level */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Floor / Level *
                  </label>
                  <select
                    value={formFloor}
                    onChange={e => setFormFloor(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white cursor-pointer"
                  >
                    {FLOOR_OPTIONS.map(f => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Department Allocation */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Department Allocation
                  </label>
                  <select
                    value={formDept}
                    onChange={e => setFormDept(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white cursor-pointer"
                  >
                    {departmentOptions.map(d => (
                      <option key={d.code} value={d.code}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Room Type */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Room Classification
                  </label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white cursor-pointer"
                  >
                    {ROOM_TYPES.map(t => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Capacity */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Seating Capacity
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={formCapacity}
                    onChange={e => setFormCapacity(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white"
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={e => setFormStatus(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white cursor-pointer"
                  >
                    <option value="Available">Available</option>
                    <option value="Occupied">Occupied</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>

                {/* Building */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Building
                  </label>
                  <input
                    type="text"
                    value={formBuilding}
                    onChange={e => setFormBuilding(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white"
                  />
                </div>
              </div>

              {/* Facilities multi-toggle */}
              <div>
                <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1.5">
                  Room Facilities & Features
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {AVAILABLE_FACILITIES.map(fac => {
                    const isSelected = formFacilities.includes(fac);
                    return (
                      <button
                        type="button"
                        key={fac}
                        onClick={() => handleToggleFacility(fac)}
                        className={`text-xs px-2.5 py-1 rounded-md font-medium border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#8E040D] text-white border-[#8E040D]'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {fac}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                  Operational Notes
                </label>
                <input
                  type="text"
                  placeholder="e.g. Equipped with high-speed Wi-Fi and sound system"
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#8E040D] hover:bg-[#720209] text-white cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {editingRoom ? (isUpdating ? 'Updating...' : 'Update Room') : (isCreating ? 'Saving...' : 'Save Room')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-sm p-5 shadow-xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Delete Room?</h4>
                <p className="text-xs text-slate-500">
                  This room will be permanently removed from MongoDB database.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={isDeleting}
                onClick={() => {
                  const target = rooms.find(r => r.id === deleteConfirmId);
                  if (target) handleDeleteRoom(target.id, target.roomCode);
                }}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white cursor-pointer disabled:opacity-50"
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

export default RoomsManagementView;
