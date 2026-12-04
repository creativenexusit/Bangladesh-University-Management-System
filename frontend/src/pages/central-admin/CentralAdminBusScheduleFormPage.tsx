import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  useGetBusScheduleByIdQuery,
  useGetBusDriversQuery,
  useCreateBusDriverMutation,
  useCreateBusScheduleMutation,
  useUpdateBusScheduleMutation,
  BusSchedule,
  BusDriver,
} from '../../features/routine/routineApi';
import { useToast } from '../../components/common/Toast';
import {
  ArrowLeft,
  Bus,
  Save,
  Clock,
  MapPin,
  Phone,
  User,
  Plus,
  CheckCircle2,
  Calendar,
} from 'lucide-react';

const WEEK_DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const CentralAdminBusScheduleFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);
  const { showToast } = useToast();

  const { data: scheduleData, isLoading: isFetching } = useGetBusScheduleByIdQuery(
    id as string,
    { skip: !isEditing }
  );

  const { data: driversData } = useGetBusDriversQuery();
  const drivers: BusDriver[] = driversData?.drivers || [];

  const [createBus, { isLoading: isCreating }] = useCreateBusScheduleMutation();
  const [updateBus, { isLoading: isUpdating }] = useUpdateBusScheduleMutation();
  const [createDriver] = useCreateBusDriverMutation();

  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [isAddingNewDriver, setIsAddingNewDriver] = useState<boolean>(false);
  const [isCustomBus, setIsCustomBus] = useState<boolean>(false);

  // 7 Days State
  const [selectedDays, setSelectedDays] = useState<string[]>([
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
  ]);

  const [formData, setFormData] = useState({
    busNumber: 'Bus-01',
    routeTitle: '',
    direction: 'PERMANENT_TO_MAIN' as
      | 'PERMANENT_TO_MAIN'
      | 'MAIN_TO_PERMANENT'
      | 'CITY_PICKUP'
      | 'CITY_DROP',
    shift: 'SHUTTLE' as 'SHUTTLE' | 'MORNING' | 'AFTERNOON' | 'EVENING',
    departureTime: '',
    startPoint: '',
    endPoint: '',
    stops: '',
    driverName: '',
    driverPhone: '',
    note: '',
    order: 1,
    status: 'ACTIVE' as 'ACTIVE' | 'SUSPENDED' | 'DELAYED',
  });

  // When editing, populate existing trip data
  useEffect(() => {
    if (isEditing && scheduleData?.schedule) {
      const s = scheduleData.schedule;
      setFormData({
        busNumber: s.busNumber || '',
        routeTitle: s.routeTitle || '',
        direction: s.direction || 'PERMANENT_TO_MAIN',
        shift: s.shift || 'SHUTTLE',
        departureTime: s.departureTime || '',
        startPoint: s.startPoint || '',
        endPoint: s.endPoint || '',
        stops: Array.isArray(s.stops) ? s.stops.join(', ') : '',
        driverName: s.driverName || '',
        driverPhone: s.driverPhone || '',
        note: s.note || '',
        order: s.order ?? 1,
        status: s.status || 'ACTIVE',
      });

      // Populate operating days
      if (s.operatingDays && s.operatingDays.length > 0) {
        setSelectedDays(s.operatingDays);
      } else if (s.dayGroup === 'SUN_THU') {
        setSelectedDays(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday']);
      } else if (s.dayGroup === 'SATURDAY') {
        setSelectedDays(['Saturday']);
      } else if (s.dayGroup === 'FRIDAY') {
        setSelectedDays(['Friday']);
      } else if (s.dayGroup === 'ALL') {
        setSelectedDays([...WEEK_DAYS]);
      } else if (WEEK_DAYS.includes(s.dayGroup as any)) {
        setSelectedDays([s.dayGroup]);
      }

      // Match driver by phone if present
      if (s.driverPhone && drivers.length > 0) {
        const matched = drivers.find(d => d.phone === s.driverPhone);
        if (matched) {
          setSelectedDriverId(matched._id);
        }
      }
    }
  }, [isEditing, scheduleData, drivers]);

  // Handle toggling individual day
  const toggleDay = (day: string) => {
    setSelectedDays(prev => {
      if (prev.includes(day)) {
        if (prev.length === 1) return prev; // Keep at least one day selected
        return prev.filter(d => d !== day);
      } else {
        return [...prev, day];
      }
    });
  };

  // Dropdown preset selector
  const handlePresetSelect = (preset: string) => {
    switch (preset) {
      case 'SUN_THU':
        setSelectedDays(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday']);
        break;
      case 'ALL':
        setSelectedDays([...WEEK_DAYS]);
        break;
      case 'WEEKEND':
        setSelectedDays(['Friday', 'Saturday']);
        break;
      default:
        if (WEEK_DAYS.includes(preset as any)) {
          setSelectedDays([preset]);
        }
        break;
    }
  };

  // Compute current dropdown selection label
  const getDropdownValue = () => {
    if (selectedDays.length === 7) return 'ALL';
    if (
      selectedDays.length === 5 &&
      ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'].every(d => selectedDays.includes(d))
    ) {
      return 'SUN_THU';
    }
    if (selectedDays.length === 2 && selectedDays.includes('Friday') && selectedDays.includes('Saturday')) {
      return 'WEEKEND';
    }
    if (selectedDays.length === 1 && WEEK_DAYS.includes(selectedDays[0] as any)) {
      return selectedDays[0];
    }
    return '__CUSTOM__';
  };

  // Handle selecting an existing driver from dropdown
  const handleDriverSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedDriverId(val);

    if (val === '__NEW__') {
      setIsAddingNewDriver(true);
      setFormData(prev => ({ ...prev, driverName: '', driverPhone: '' }));
      return;
    }

    setIsAddingNewDriver(false);
    const chosen = drivers.find(d => d._id === val);
    if (chosen) {
      setFormData(prev => ({
        ...prev,
        driverName: chosen.name,
        driverPhone: chosen.phone,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        driverName: '',
        driverPhone: '',
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.busNumber.trim() || !formData.departureTime.trim()) {
      showToast('Bus number and departure time are required.', 'error');
      return;
    }

    if (selectedDays.length === 0) {
      showToast('Please select at least one operating day.', 'error');
      return;
    }

    if (!formData.driverName.trim() || !formData.driverPhone.trim()) {
      showToast('Please select or enter a driver with a phone number.', 'error');
      return;
    }

    // Save driver to directory if new
    if (isAddingNewDriver && formData.driverName && formData.driverPhone) {
      try {
        await createDriver({
          name: formData.driverName.trim(),
          phone: formData.driverPhone.trim(),
          assignedBus: formData.busNumber.trim(),
          status: 'ACTIVE',
        }).unwrap();
      } catch {
        // continue
      }
    }

    const stopsArray = formData.stops
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    // Compute standard dayGroup string
    let dayGroup = 'ALL';
    if (selectedDays.length === 7) {
      dayGroup = 'ALL';
    } else if (
      selectedDays.length === 5 &&
      ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'].every(d => selectedDays.includes(d))
    ) {
      dayGroup = 'SUN_THU';
    } else if (selectedDays.length === 1) {
      if (selectedDays[0] === 'Saturday') dayGroup = 'SATURDAY';
      else if (selectedDays[0] === 'Friday') dayGroup = 'FRIDAY';
      else dayGroup = selectedDays[0];
    } else {
      dayGroup = selectedDays.join(', ');
    }

    const payload: Partial<BusSchedule> = {
      busNumber: formData.busNumber.trim(),
      routeTitle: formData.routeTitle.trim() || `${formData.startPoint} to ${formData.endPoint}`,
      dayGroup,
      operatingDays: selectedDays,
      direction: formData.direction,
      shift: formData.shift,
      departureTime: formData.departureTime.trim(),
      startPoint: formData.startPoint.trim(),
      endPoint: formData.endPoint.trim(),
      stops: stopsArray.length > 0 ? stopsArray : [formData.startPoint, formData.endPoint].filter(Boolean),
      driverName: formData.driverName.trim(),
      driverPhone: formData.driverPhone.trim(),
      note: formData.note.trim() || undefined,
      order: Number(formData.order) || 1,
      status: formData.status,
    };

    try {
      if (isEditing && id) {
        await updateBus({ id, ...payload }).unwrap();
        showToast('Bus schedule updated successfully.', 'success');
      } else {
        await createBus(payload).unwrap();
        showToast('Bus schedule created successfully.', 'success');
      }
      navigate('/admin/bus-schedules');
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Failed to save bus schedule', 'error');
    }
  };

  const isSaving = isCreating || isUpdating;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* ── Top Bar ───────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/admin/bus-schedules')}
            className="w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
            title="Back to list"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {isEditing ? 'Edit Bus Schedule' : 'Create Bus Schedule'}
            </h1>
            <div className="h-0.5 w-12 bg-[#990000] mt-1" />
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={isSaving}
          className="px-4 py-2 rounded-lg bg-[#990000] hover:bg-[#800000] text-white font-semibold text-xs flex items-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Schedule'}</span>
        </button>
      </div>

      {isFetching && isEditing ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-sm text-slate-400">
          Loading bus schedule details...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Card 1: Route & Schedule Details */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Bus className="w-4 h-4 text-[#990000]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Route & Schedule Details
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bus Number / Identifier *
                </label>
                <select
                  required
                  value={formData.busNumber}
                  onChange={e => {
                    const val = e.target.value;
                    if (val === '__CUSTOM__') {
                      setIsCustomBus(true);
                      setFormData({ ...formData, busNumber: '' });
                    } else {
                      setIsCustomBus(false);
                      setFormData({ ...formData, busNumber: val });
                    }
                  }}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000] bg-white font-semibold text-slate-800"
                >
                  <option value="">— Select Bus —</option>
                  <option value="Bus-01">Bus-01</option>
                  <option value="Bus-02">Bus-02</option>
                  <option value="Bus-03">Bus-03</option>
                  <option value="Bus-04">Bus-04</option>
                  <option value="Bus-05">Bus-05</option>
                  <option value="Bus-01, 02, 03">Bus-01, 02, 03 (All Buses)</option>
                  <option value="By Rotation (2 Buses)">By Rotation (2 Buses)</option>
                  <option value="By Rotation">By Rotation</option>
                  {/* Preserve existing custom or Bengali bus identifiers */}
                  {formData.busNumber &&
                    ![
                      'Bus-01',
                      'Bus-02',
                      'Bus-03',
                      'Bus-04',
                      'Bus-05',
                      'Bus-01, 02, 03',
                      'By Rotation (2 Buses)',
                      'By Rotation',
                    ].includes(formData.busNumber) && (
                      <option value={formData.busNumber}>{formData.busNumber}</option>
                    )}
                  <option value="__CUSTOM__">+ Other / Custom Bus...</option>
                </select>

                {isCustomBus && (
                  <input
                    type="text"
                    required
                    placeholder="Enter custom bus number (e.g. Bus-06)"
                    value={formData.busNumber}
                    onChange={e => setFormData({ ...formData, busNumber: e.target.value })}
                    className="w-full mt-2 px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000]"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Departure Time *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 09:15 AM, 02:15 PM"
                  value={formData.departureTime}
                  onChange={e => setFormData({ ...formData, departureTime: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000] focus:border-[#990000]"
                />
              </div>

              {/* ── Operating Days (All 7 Days of the Week) ───────────────────── */}
              <div className="md:col-span-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#990000]" />
                    <label className="text-xs font-semibold text-slate-700">
                      Operating Days * (Select one or more of the 7 days)
                    </label>
                  </div>

                  {/* Quick Preset Selector */}
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] text-slate-500 mr-1">Quick Presets:</span>
                    <button
                      type="button"
                      onClick={() => handlePresetSelect('ALL')}
                      className="px-2 py-0.5 rounded text-[11px] font-semibold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
                    >
                      All 7 Days
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePresetSelect('SUN_THU')}
                      className="px-2 py-0.5 rounded text-[11px] font-semibold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
                    >
                      Sun – Thu
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePresetSelect('Friday')}
                      className="px-2 py-0.5 rounded text-[11px] font-semibold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
                    >
                      Friday
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePresetSelect('Saturday')}
                      className="px-2 py-0.5 rounded text-[11px] font-semibold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
                    >
                      Saturday
                    </button>
                  </div>
                </div>

                {/* 7 Days Clickable Chips: Full name on desktop, short name on mobile */}
                <div className="grid grid-cols-7 gap-1.5 pt-1">
                  {WEEK_DAYS.map(day => {
                    const isSelected = selectedDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={`py-2 px-1 rounded-lg text-xs font-semibold border transition-all text-center flex items-center justify-center cursor-pointer ${
                          isSelected
                            ? 'bg-[#990000] text-white border-[#990000] shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {/* On phone / small screens: short name only (e.g. Sun, Mon) */}
                        <span className="inline md:hidden text-[11px] font-bold">
                          {day.slice(0, 3)}
                        </span>
                        {/* On big screens: full day name only (e.g. Sunday, Monday) */}
                        <span className="hidden md:inline text-xs font-bold">
                          {day}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Dropdown Alternative for 7 Days */}
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="text-[11px] font-medium text-slate-500 shrink-0">Or choose from list:</span>
                  <select
                    value={getDropdownValue()}
                    onChange={e => handlePresetSelect(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-[#990000]"
                  >
                    <option value="ALL">All 7 Days (Everyday)</option>
                    <option value="SUN_THU">Sunday – Thursday (5 Days Weekdays)</option>
                    <option value="Sunday">Sunday</option>
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="WEEKEND">Friday &amp; Saturday (Weekend)</option>
                    {getDropdownValue() === '__CUSTOM__' && (
                      <option value="__CUSTOM__">Custom Selection ({selectedDays.join(', ')})</option>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Route Direction *
                </label>
                <select
                  value={formData.direction}
                  onChange={e => setFormData({ ...formData, direction: e.target.value as any })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000] bg-white"
                >
                  <option value="PERMANENT_TO_MAIN">Permanent Campus ➔ Main Campus</option>
                  <option value="MAIN_TO_PERMANENT">Main Campus ➔ Permanent Campus</option>
                  <option value="CITY_PICKUP">City Pickup Route</option>
                  <option value="CITY_DROP">City Drop Route</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Trip Shift
                </label>
                <select
                  value={formData.shift}
                  onChange={e => setFormData({ ...formData, shift: e.target.value as any })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000] bg-white"
                >
                  <option value="SHUTTLE">Campus Shuttle</option>
                  <option value="MORNING">Morning Shift</option>
                  <option value="AFTERNOON">Afternoon Shift</option>
                  <option value="EVENING">Evening / Night Shift</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Route Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Permanent to Main Shuttle"
                  value={formData.routeTitle}
                  onChange={e => setFormData({ ...formData, routeTitle: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Start Point
                </label>
                <input
                  type="text"
                  placeholder="e.g. Permanent Campus"
                  value={formData.startPoint}
                  onChange={e => setFormData({ ...formData, startPoint: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  End Point
                </label>
                <input
                  type="text"
                  placeholder="e.g. Main Campus"
                  value={formData.endPoint}
                  onChange={e => setFormData({ ...formData, endPoint: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Stops / Intermediate Waypoints (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mirpur Commerce College, Mirpur 10, Technical, Permanent Campus"
                  value={formData.stops}
                  onChange={e => setFormData({ ...formData, stops: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000]"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Driver & Assignment Details */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <User className="w-4 h-4 text-[#990000]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Driver & Operations
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Select Existing Driver or Add New Driver */}
              <div className="md:col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Select Driver *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingNewDriver(!isAddingNewDriver);
                      if (!isAddingNewDriver) {
                        setSelectedDriverId('__NEW__');
                        setFormData(prev => ({ ...prev, driverName: '', driverPhone: '' }));
                      } else {
                        setSelectedDriverId('');
                      }
                    }}
                    className="text-[11px] font-semibold text-[#990000] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {isAddingNewDriver ? 'Choose from existing drivers' : '+ Add New Driver'}
                  </button>
                </div>

                {!isAddingNewDriver ? (
                  <div className="space-y-2">
                    <select
                      value={selectedDriverId}
                      onChange={handleDriverSelect}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000] bg-white font-medium"
                    >
                      <option value="">— Select an existing driver —</option>
                      {drivers.map(d => (
                        <option key={d._id} value={d._id}>
                          {d.name} ({d.phone}){d.assignedBus ? ` • ${d.assignedBus}` : ''}
                        </option>
                      ))}
                      <option value="__NEW__">+ Add New Driver...</option>
                    </select>

                    {formData.driverName && (
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>
                          Selected: <strong>{formData.driverName}</strong> ({formData.driverPhone})
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-3.5 bg-red-50/60 border border-red-200 rounded-lg space-y-3">
                    <div className="text-xs font-bold text-[#990000] flex items-center gap-1">
                      <Plus className="w-3.5 h-3.5" />
                      <span>New Driver Information (Saved automatically for next time)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Driver Name *
                        </label>
                        <input
                          type="text"
                          required={isAddingNewDriver}
                          placeholder="e.g. Md. Rubel Sheikh"
                          value={formData.driverName}
                          onChange={e => setFormData({ ...formData, driverName: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-[#990000]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Driver Phone Number *
                        </label>
                        <input
                          type="text"
                          required={isAddingNewDriver}
                          placeholder="e.g. 01742589183"
                          value={formData.driverPhone}
                          onChange={e => setFormData({ ...formData, driverPhone: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-[#990000]"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.order}
                  onChange={e => setFormData({ ...formData, order: Number(e.target.value) || 1 })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Trip Status
                </label>
                <select
                  value={formData.status}
                  onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000] bg-white"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="SUSPENDED">Suspended</option>
                  <option value="DELAYED">Delayed</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Trip Note (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Return to Permanent Campus after dropping students."
                  value={formData.note}
                  onChange={e => setFormData({ ...formData, note: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000]"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/admin/bus-schedules')}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-lg bg-[#990000] hover:bg-[#800000] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Schedule'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
