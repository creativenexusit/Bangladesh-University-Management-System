import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useGetBusSchedulesQuery,
  useDeleteBusScheduleMutation,
  useGetBusDriversQuery,
  useCreateBusDriverMutation,
  useDeleteBusDriverMutation,
  BusSchedule,
  BusDriver,
} from '../../features/routine/routineApi';
import { matchesBusSchedule, getNextBuses } from '../../features/routine/busSearchHelper';
import { useToast } from '../../components/common/Toast';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Phone,
  Clock,
  ExternalLink,
  Users,
  X,
  Zap,
} from 'lucide-react';

export const CentralAdminBusSchedulePage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [selectedDayGroup, setSelectedDayGroup] = useState<string>('ALL');
  const [selectedDirection, setSelectedDirection] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNextOnly, setShowNextOnly] = useState(false);

  // ── Live RTK Query Data ────────────────────────────────────────────────
  const {
    data: busData,
    isLoading,
    refetch,
  } = useGetBusSchedulesQuery({
    dayGroup: selectedDayGroup !== 'ALL' ? selectedDayGroup : undefined,
    direction: selectedDirection !== 'ALL' ? selectedDirection : undefined,
  });

  const { data: driversData, refetch: refetchDrivers } = useGetBusDriversQuery();
  const drivers: BusDriver[] = driversData?.drivers || [];

  const [deleteBus, { isLoading: isDeleting }] = useDeleteBusScheduleMutation();
  const [createDriver, { isLoading: isCreatingDriver }] = useCreateBusDriverMutation();
  const [deleteDriver, { isLoading: isDeletingDriver }] = useDeleteBusDriverMutation();

  // Driver modal state
  const [showDriverModal, setShowDriverModal] = useState(false);
  const [newDriverName, setNewDriverName] = useState('');
  const [newDriverPhone, setNewDriverPhone] = useState('');
  const [newDriverBus, setNewDriverBus] = useState('');

  const handleDelete = async (bus: BusSchedule) => {
    if (!window.confirm(`Delete bus schedule: "${bus.busNumber} (${bus.departureTime})"?`)) return;
    try {
      await deleteBus(bus._id).unwrap();
      showToast('Bus schedule deleted successfully.', 'success');
      refetch();
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Failed to delete schedule', 'error');
    }
  };

  const handleAddDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDriverName.trim() || !newDriverPhone.trim()) {
      showToast('Driver name and phone number are required.', 'error');
      return;
    }
    try {
      await createDriver({
        name: newDriverName.trim(),
        phone: newDriverPhone.trim(),
        assignedBus: newDriverBus.trim() || undefined,
        status: 'ACTIVE',
      }).unwrap();
      showToast('Driver added successfully.', 'success');
      setNewDriverName('');
      setNewDriverPhone('');
      setNewDriverBus('');
      refetchDrivers();
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Failed to add driver', 'error');
    }
  };

  const handleDeleteDriver = async (driver: BusDriver) => {
    if (!window.confirm(`Delete driver "${driver.name}"?`)) return;
    try {
      await deleteDriver(driver._id).unwrap();
      showToast('Driver removed successfully.', 'success');
      refetchDrivers();
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Failed to remove driver', 'error');
    }
  };

  // Live next bus calculations
  const nextBusInfo = React.useMemo(() => {
    return getNextBuses(busData?.schedules || []);
  }, [busData?.schedules]);

  // Filter local search query with flexible time & Bengali/English matching
  let schedules = (busData?.schedules || []).filter(b => matchesBusSchedule(b, searchQuery));
  if (showNextOnly) {
    if (nextBusInfo.allUpcomingToday.length > 0) {
      const upcomingIds = new Set(nextBusInfo.allUpcomingToday.map(n => n.schedule._id));
      schedules = schedules.filter(s => upcomingIds.has(s._id));
    } else if (nextBusInfo.nextOverall) {
      schedules = schedules.filter(s => s._id === nextBusInfo.nextOverall?.schedule._id);
    }
  }

  const getDayBadge = (bus: BusSchedule) => {
    if (bus.operatingDays && bus.operatingDays.length > 0) {
      if (bus.operatingDays.length === 7) return 'All 7 Days';
      if (
        bus.operatingDays.length === 5 &&
        ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'].every(d =>
          bus.operatingDays!.includes(d)
        )
      ) {
        return 'Sun – Thu';
      }
      if (
        bus.operatingDays.length === 2 &&
        bus.operatingDays.includes('Friday') &&
        bus.operatingDays.includes('Saturday')
      ) {
        return 'Fri & Sat';
      }
      return bus.operatingDays.map(d => d.slice(0, 3)).join(', ');
    }
    switch (bus.dayGroup) {
      case 'SUN_THU':
        return 'Sun – Thu';
      case 'SATURDAY':
        return 'Saturday';
      case 'FRIDAY':
        return 'Friday';
      case 'ALL':
        return 'All 7 Days';
      default:
        return bus.dayGroup || 'All 7 Days';
    }
  };

  const getDirectionBadge = (dir: string) => {
    switch (dir) {
      case 'PERMANENT_TO_MAIN':
        return { label: 'Permanent ➔ Main', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
      case 'MAIN_TO_PERMANENT':
        return { label: 'Main ➔ Permanent', color: 'bg-blue-50 text-blue-800 border-blue-200' };
      case 'CITY_PICKUP':
        return { label: 'City Pickup', color: 'bg-purple-50 text-purple-800 border-purple-200' };
      case 'CITY_DROP':
        return { label: 'City Drop', color: 'bg-amber-50 text-amber-800 border-amber-200' };
      default:
        return { label: dir, color: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  return (
    <div className="space-y-5">
      {/* ── Page Header (No Subtitle, Short & Clean) ────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#990000] tracking-tight">Bus Schedules</h1>
          <div className="h-0.5 w-10 bg-[#990000] mt-1" />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowDriverModal(true)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-slate-500" />
            <span>Drivers ({drivers.length})</span>
          </button>

          <a
            href="/bus"
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
            <span>Public View</span>
          </a>

          <button
            onClick={() => navigate('/admin/bus-schedules/create')}
            className="px-3.5 py-1.5 rounded-lg bg-[#990000] hover:bg-[#800000] text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Schedule</span>
          </button>
        </div>
      </div>

      {/* ── Toolbar: Filter Pills & Search ──────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Day Pills & Next Bus Pill */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
          {[
            { id: 'ALL', fullLabel: 'All Days', shortLabel: 'All' },
            { id: 'SUN_THU', fullLabel: 'Sun – Thu', shortLabel: 'Sun-Thu' },
            { id: 'SATURDAY', fullLabel: 'Saturday', shortLabel: 'Sat' },
            { id: 'FRIDAY', fullLabel: 'Friday', shortLabel: 'Fri' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setSelectedDayGroup(tab.id);
                setShowNextOnly(false);
              }}
              className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                selectedDayGroup === tab.id && !showNextOnly
                  ? 'bg-white text-[#990000] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="inline sm:hidden">{tab.shortLabel}</span>
              <span className="hidden sm:inline">{tab.fullLabel}</span>
            </button>
          ))}

          <button
            onClick={() => setShowNextOnly(prev => !prev)}
            className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border ${
              showNextOnly
                ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs'
                : 'bg-white/80 hover:bg-amber-50 text-amber-900 border-amber-300'
            }`}
            title="Filter to upcoming buses from current time"
          >
            <Zap className="w-3.5 h-3.5 text-amber-700 fill-amber-500" />
            <span className="inline sm:hidden">Next</span>
            <span className="hidden sm:inline">Next Bus</span>
            {nextBusInfo.nextOverall && (
              <span className="text-[10px] bg-amber-100 text-amber-950 px-1 rounded font-mono">
                {nextBusInfo.nextOverall.minutesRemaining <= 60
                  ? `${nextBusInfo.nextOverall.minutesRemaining}m`
                  : nextBusInfo.nextOverall.timeFormatted}
              </span>
            )}
          </button>
        </div>

        {/* Direction & Search */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <select
            value={selectedDirection}
            onChange={e => setSelectedDirection(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-[#990000]"
          >
            <option value="ALL">All Directions</option>
            <option value="PERMANENT_TO_MAIN">Permanent ➔ Main</option>
            <option value="MAIN_TO_PERMANENT">Main ➔ Permanent</option>
            <option value="CITY_PICKUP">City Pickup</option>
            <option value="CITY_DROP">City Drop</option>
          </select>

          <div className="relative flex-1 sm:w-60">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search schedule (e.g. 10.20, 10:20, bus, route)..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-[#990000]"
            />
          </div>
        </div>
      </div>

      {/* ── Table Container ─────────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3 w-12 text-center">#</th>
                <th className="py-3 px-3">Bus No.</th>
                <th className="py-3 px-3">Route</th>
                <th className="py-3 px-3">Direction</th>
                <th className="py-3 px-3">Departure</th>
                <th className="py-3 px-3">Days</th>
                <th className="py-3 px-3">Driver</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    Loading schedules...
                  </td>
                </tr>
              ) : schedules.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No bus schedules found.
                  </td>
                </tr>
              ) : (
                schedules.map((bus, idx) => {
                  const dirBadge = getDirectionBadge(bus.direction);
                  return (
                    <tr key={bus._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3 text-center text-slate-400 font-mono font-medium">
                        {bus.order ?? idx + 1}
                      </td>

                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-900 font-mono bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          {bus.busNumber}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800">{bus.routeTitle}</div>
                        {bus.note && (
                          <div className="text-[11px] text-amber-700 mt-0.5 line-clamp-1">{bus.note}</div>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold border ${dirBadge.color}`}
                        >
                          {dirBadge.label}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1 font-mono font-bold text-slate-900">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{bus.departureTime}</span>
                        </div>
                      </td>

                      <td className="py-3 px-3 font-medium text-slate-600">
                        {getDayBadge(bus)}
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-800">{bus.driverName || '—'}</div>
                        {bus.driverPhone && (
                          <div className="text-[11px] text-slate-500 flex items-center gap-1 font-mono mt-0.5">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{bus.driverPhone}</span>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase ${
                            bus.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : bus.status === 'SUSPENDED'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {bus.status || 'ACTIVE'}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => navigate(`/admin/bus-schedules/${bus._id}/edit`)}
                            className="w-7 h-7 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-[#990000] flex items-center justify-center transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDelete(bus)}
                            disabled={isDeleting}
                            className="w-7 h-7 rounded border border-slate-200 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Count */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Total schedules: {schedules.length}</span>
        </div>
      </div>

      {/* ── Driver Management Modal ─────────────────────────────────────────── */}
      {showDriverModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in duration-200">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#990000]" />
                <h3 className="text-sm font-bold text-slate-900">Driver Roster</h3>
              </div>
              <button
                onClick={() => setShowDriverModal(false)}
                className="w-7 h-7 rounded-md hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Add New Driver Form */}
              <form onSubmit={handleAddDriver} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                <div className="text-xs font-bold text-slate-800">Add New Driver (One-Time)</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Driver Name *"
                    value={newDriverName}
                    onChange={e => setNewDriverName(e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Phone No. *"
                    value={newDriverPhone}
                    onChange={e => setNewDriverPhone(e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Assigned Bus"
                    value={newDriverBus}
                    onChange={e => setNewDriverBus(e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isCreatingDriver}
                  className="px-3 py-1.5 rounded bg-[#990000] hover:bg-[#800000] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-60"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isCreatingDriver ? 'Adding...' : 'Add Driver'}</span>
                </button>
              </form>

              {/* Driver List */}
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-600">Saved Drivers ({drivers.length})</div>
                {drivers.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-400">No drivers registered yet.</div>
                ) : (
                  drivers.map(d => (
                    <div
                      key={d._id}
                      className="p-2.5 rounded-lg border border-slate-200 bg-white flex items-center justify-between text-xs hover:border-slate-300 transition-colors"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{d.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono flex items-center gap-2 mt-0.5">
                          <span>{d.phone}</span>
                          {d.assignedBus && (
                            <span className="px-1.5 py-0.2 bg-slate-100 rounded text-slate-700 font-semibold text-[10px]">
                              {d.assignedBus}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteDriver(d)}
                        disabled={isDeletingDriver}
                        className="w-7 h-7 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                        title="Delete driver"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 text-right">
              <button
                onClick={() => setShowDriverModal(false)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
