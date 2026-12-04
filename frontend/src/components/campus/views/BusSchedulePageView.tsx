import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bus,
  Clock,
  Phone,
  Navigation,
  Search,
  MapPin,
  Compass,
  LayoutGrid,
  Table as TableIcon,
  CheckCircle2,
  RotateCw,
  Zap,
  Timer,
  Sparkles,
  X,
  ChevronRight,
} from 'lucide-react';
import { useGetBusSchedulesQuery, BusSchedule } from '../../../features/routine/routineApi';
import { matchesBusSchedule, getNextBuses, NextBusResult } from '../../../features/routine/busSearchHelper';
import { BusLiveMapPageView } from './BusLiveMapPageView';

interface BusSchedulePageViewProps {
  role?: string;
  onBack?: () => void;
}

export const BusSchedulePageView: React.FC<BusSchedulePageViewProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // Active day group tab — default to 'ALL' so ALL 29 schedules are visible immediately!
  const [activeDay, setActiveDay] = useState<string>('ALL');
  // Direction filter ('ALL' | 'PERMANENT_TO_MAIN' | 'MAIN_TO_PERMANENT' | 'CITY')
  const [directionFilter, setDirectionFilter] = useState<'ALL' | 'PERMANENT_TO_MAIN' | 'MAIN_TO_PERMANENT' | 'CITY'>('ALL');
  // View mode: 'cards' or 'table'
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  // Live search query
  const [searchQuery, setSearchQuery] = useState('');

  // Next Bus Spotlight toggle & filter
  const [showNextBusSpotlight, setShowNextBusSpotlight] = useState<boolean>(false);
  const [showOnlyNextBuses, setShowOnlyNextBuses] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // Keep live time ticking every 30s
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  // Live queries from MongoDB Atlas with automatic refetch on mount
  const {
    data: busData,
    isLoading,
    isFetching,
    refetch,
  } = useGetBusSchedulesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  // Always force refetch on first mount
  useEffect(() => {
    refetch();
  }, [refetch]);

  // Check if map view is requested
  const isMapRoute =
    location.pathname.includes('/map') ||
    location.pathname.includes('/bus-map') ||
    Boolean(searchParams.get('map')) ||
    Boolean(searchParams.get('bus'));

  const mapBusId =
    searchParams.get('map') ||
    searchParams.get('bus') ||
    location.pathname.split('/').filter(Boolean).pop()?.replace(/^map-?/, '') ||
    'bus-01';

  if (isMapRoute && mapBusId && mapBusId !== 'bus') {
    return <BusLiveMapPageView busId={mapBusId} onBack={() => navigate('/bus')} />;
  }

  const handleMainBack = onBack || (() => navigate('/'));

  // Robustly extract schedules from whatever shape is returned
  const rawSchedules: any =
    busData?.schedules || (busData as any)?.busSchedules || (Array.isArray(busData) ? busData : []);
  const schedules: BusSchedule[] = Array.isArray(rawSchedules) ? rawSchedules : [];

  // Live Next Bus calculations based on current clock time
  const nextBusInfo = useMemo(() => {
    return getNextBuses(schedules, currentTime);
  }, [schedules, currentTime]);

  // Filter schedules by active day tab & search query & next-bus toggle
  const filteredTrips = useMemo(() => {
    let list = schedules.filter(s => {
      // 1. Day Filter
      if (activeDay !== 'ALL') {
        const normGroup = (s.dayGroup || '').toUpperCase().replace(/[\s–-]/g, '_');
        const normActive = activeDay.toUpperCase().replace(/[\s–-]/g, '_');
        const matchesDayGroup =
          normGroup === normActive ||
          normGroup === 'ALL' ||
          (normActive === 'SUN_THU' && (normGroup.includes('SUN') || normGroup.includes('THU')));

        const matchesOperatingDays =
          s.operatingDays &&
          s.operatingDays.length > 0 &&
          (activeDay === 'SUN_THU'
            ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'].some(d => s.operatingDays?.includes(d))
            : activeDay === 'SATURDAY'
            ? s.operatingDays?.some(d => d.toLowerCase().includes('sat'))
            : activeDay === 'FRIDAY'
            ? s.operatingDays?.some(d => d.toLowerCase().includes('fri'))
            : s.operatingDays?.includes(activeDay));

        if (!matchesDayGroup && !matchesOperatingDays) return false;
      }

      // 2. Direction Filter
      if (directionFilter !== 'ALL') {
        if (directionFilter === 'CITY') {
          if (s.direction !== 'CITY_PICKUP' && s.direction !== 'CITY_DROP') return false;
        } else {
          if (s.direction !== directionFilter) return false;
        }
      }

      // 3. Flexible bilingual time & text search (e.g. "10.20", "10:20", "১০.২০", "Bus-01")
      return matchesBusSchedule(s, searchQuery);
    });

    // 4. Next Bus Only filter: if active, show only upcoming departures
    if (showOnlyNextBuses) {
      if (nextBusInfo.allUpcomingToday.length > 0) {
        const upcomingIds = new Set(nextBusInfo.allUpcomingToday.map(n => n.schedule._id));
        list = list.filter(s => upcomingIds.has(s._id));
      } else if (nextBusInfo.nextOverall) {
        list = list.filter(s => s._id === nextBusInfo.nextOverall?.schedule._id);
      }
    }

    return list;
  }, [schedules, activeDay, directionFilter, searchQuery, showOnlyNextBuses, nextBusInfo]);

  // Compute direction groups from filteredTrips
  const permanentToMain = useMemo(
    () => filteredTrips.filter(s => s.direction === 'PERMANENT_TO_MAIN'),
    [filteredTrips]
  );
  const mainToPermanent = useMemo(
    () => filteredTrips.filter(s => s.direction === 'MAIN_TO_PERMANENT'),
    [filteredTrips]
  );
  const cityRoutes = useMemo(
    () => filteredTrips.filter(s => s.direction === 'CITY_PICKUP' || s.direction === 'CITY_DROP'),
    [filteredTrips]
  );

  // Extract unique driver contacts dynamically
  const driverContacts = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; bus: string }>();
    schedules.forEach(s => {
      if (s.driverPhone && s.driverName && !map.has(s.driverPhone.trim())) {
        map.set(s.driverPhone.trim(), {
          name: s.driverName.trim(),
          phone: s.driverPhone.trim(),
          bus: s.busNumber || 'Campus Bus',
        });
      }
    });
    return Array.from(map.values());
  }, [schedules]);

  const getDayBadgeText = (dayGroup: string, operatingDays?: string[]) => {
    if (operatingDays && operatingDays.length > 0) {
      if (operatingDays.length === 7) return 'All Days';
      if (
        operatingDays.length === 5 &&
        ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'].every(d => operatingDays.includes(d))
      ) {
        return 'Sun – Thu';
      }
      return operatingDays.map(d => d.slice(0, 3)).join(', ');
    }
    switch (dayGroup) {
      case 'SUN_THU':
        return 'Sun – Thu';
      case 'SATURDAY':
        return 'Saturday';
      case 'FRIDAY':
        return 'Friday';
      default:
        return 'All Days';
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-sans select-none pb-24">
      {/* ── 1. Top Bar (Sticky, Mobile Optimized) ───────────────────────────── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="max-w-6xl mx-auto px-2.5 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-1.5 sm:gap-2.5">
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <button
              onClick={handleMainBack}
              className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer active:scale-95 shrink-0"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-[#990000] text-white flex items-center justify-center shadow-xs shrink-0">
                <Bus className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xs sm:text-base font-bold text-slate-900 leading-tight truncate">
                  <span className="inline sm:hidden">Campus Bus</span>
                  <span className="hidden sm:inline">Campus Bus Schedule</span>
                </h1>
                <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1 truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse shrink-0" />
                  Live Schedules
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* View Mode Toggle (Now fully accessible on mobile too!) */}
            <div className="flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200 text-xs">
              <button
                onClick={() => setViewMode('cards')}
                className={`p-1.5 sm:px-2.5 sm:py-1 rounded-md flex items-center gap-1 font-semibold transition-all cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-white text-[#990000] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Cards view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cards</span>
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 sm:px-2.5 sm:py-1 rounded-md flex items-center gap-1 font-semibold transition-all cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-[#990000] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Table view"
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Table</span>
              </button>
            </div>

            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="w-8 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-all cursor-pointer active:scale-95 disabled:opacity-50 shrink-0"
              title="Refresh schedules"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin text-[#990000]' : ''}`} />
            </button>

            {/* Next Bus Trigger Button */}
            <button
              onClick={() => setShowNextBusSpotlight(prev => !prev)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs transition-all active:scale-95 cursor-pointer shrink-0 border ${
                showNextBusSpotlight
                  ? 'bg-amber-500 text-slate-950 border-amber-400 font-extrabold shadow-sm'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-300'
              }`}
              title="View next upcoming bus schedule"
            >
              <Zap className={`w-3.5 h-3.5 ${showNextBusSpotlight ? 'fill-slate-950 text-slate-950' : 'text-amber-600 fill-amber-500'}`} />
              <span className="inline">Next</span>
              {nextBusInfo.nextOverall && (
                <span className="hidden md:inline-block text-[10px] bg-amber-200/90 text-amber-950 px-1.5 py-0.2 rounded font-mono font-bold">
                  {nextBusInfo.nextOverall.minutesRemaining <= 60
                    ? `${nextBusInfo.nextOverall.minutesRemaining}m`
                    : nextBusInfo.nextOverall.timeFormatted}
                </span>
              )}
            </button>

            <button
              onClick={() => navigate('/bus/map/bus-01')}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#990000] hover:bg-[#800000] text-white text-xs font-semibold flex items-center gap-1 shadow-sm transition-all active:scale-95 cursor-pointer shrink-0"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span className="hidden xs:inline font-medium">Map</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── 2. Sticky Filters & Controls Bar ────────────────────────────────── */}
      <div className="sticky top-[52px] sm:top-[56px] z-30 bg-[#f8fafc]/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl w-full mx-auto px-3 sm:px-4 py-2.5 space-y-2.5">
        {/* Day Pills & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {/* Day Group Switcher Pills & Next Bus Pill (Responsive labels: short on phone, full on desktop) */}
          <div className="flex items-center p-1 bg-slate-200/90 rounded-xl border border-slate-300/80 w-full sm:w-auto overflow-x-auto gap-1 no-scrollbar scroll-smooth">
            {[
              { id: 'ALL', fullLabel: 'All Days', shortLabel: 'All' },
              { id: 'SUN_THU', fullLabel: 'Sun – Thu', shortLabel: 'Sun-Thu' },
              { id: 'SATURDAY', fullLabel: 'Saturday', shortLabel: 'Sat' },
              { id: 'FRIDAY', fullLabel: 'Friday', shortLabel: 'Fri' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveDay(tab.id);
                  setShowOnlyNextBuses(false);
                }}
                className={`flex-1 sm:flex-initial px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer text-center whitespace-nowrap ${
                  activeDay === tab.id && !showOnlyNextBuses
                    ? 'bg-[#990000] text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <span className="inline md:hidden">{tab.shortLabel}</span>
                <span className="hidden md:inline">{tab.fullLabel}</span>
              </button>
            ))}

            {/* Next Bus Pill */}
            <button
              onClick={() => {
                setShowNextBusSpotlight(true);
                setShowOnlyNextBuses(prev => !prev);
              }}
              className={`flex-1 sm:flex-initial px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer text-center whitespace-nowrap flex items-center justify-center gap-1 shrink-0 ${
                showOnlyNextBuses
                  ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                  : 'bg-white/80 hover:bg-amber-100/80 text-amber-900 border border-amber-300/80'
              }`}
              title="Click to see how long until next bus from current time"
            >
              <Zap className="w-3.5 h-3.5 text-amber-700 fill-amber-500 shrink-0" />
              <span className="inline md:hidden">Next</span>
              <span className="hidden md:inline">Next Bus</span>
            </button>
          </div>

          {/* Quick Search with Instant Clear Button */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search bus, time (10.20), route..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-8 py-1.5 text-xs rounded-xl border border-slate-200 bg-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#990000] shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Direction Segmented Control Filter (Responsive labels: short on phone, full on desktop) */}
        <div className="flex items-center p-1 bg-white rounded-xl border border-slate-200 overflow-x-auto no-scrollbar scroll-smooth text-xs font-semibold text-slate-600 shadow-2xs gap-1">
          {[
            { id: 'ALL', fullLabel: 'All Routes', shortLabel: 'All' },
            { id: 'PERMANENT_TO_MAIN', fullLabel: 'Permanent ➔ Main', shortLabel: 'Perm ➔ Main' },
            { id: 'MAIN_TO_PERMANENT', fullLabel: 'Main ➔ Permanent', shortLabel: 'Main ➔ Perm' },
            { id: 'CITY', fullLabel: 'City Routes', shortLabel: 'City' },
          ].map(btn => (
            <button
              key={btn.id}
              onClick={() => setDirectionFilter(btn.id as any)}
              className={`flex-1 sm:flex-initial py-1.5 px-2.5 sm:px-3.5 rounded-lg transition-all whitespace-nowrap cursor-pointer text-center ${
                directionFilter === btn.id
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span className="inline sm:hidden">{btn.shortLabel}</span>
              <span className="hidden sm:inline">{btn.fullLabel}</span>
            </button>
          ))}
        </div>
        </div>
      </div>

      {/* ── 3. Next Bus Spotlight Banner / Widget ───────────────────────────── */}
      {showNextBusSpotlight && (
        <div className="max-w-6xl w-full mx-auto px-3 sm:px-4 pt-3.5">
          <div className="bg-gradient-to-r from-amber-500/10 via-amber-50 to-orange-50/50 border-2 border-amber-400/80 rounded-2xl p-4 sm:p-5 shadow-sm relative">
            <button
              onClick={() => setShowNextBusSpotlight(false)}
              className="absolute top-3 right-3 w-7 h-7 rounded-lg bg-white/90 hover:bg-white text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors border border-amber-200 shadow-2xs cursor-pointer"
              title="Close Next Bus preview"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-amber-200/70 pb-3 mb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black shadow-xs">
                  <Zap className="w-4 h-4 fill-slate-950" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                      Next Bus / পরবর্তী বাস
                    </h2>
                    <span className="text-[10px] bg-amber-200 text-amber-950 px-2 py-0.5 rounded-full font-bold">
                      Live Clock
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    Current Time:{' '}
                    <span className="font-bold text-slate-900 font-mono">
                      {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
                    </span>
                  </p>
                </div>
              </div>

              {/* Toggle to filter the main table */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowOnlyNextBuses(prev => !prev)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                    showOnlyNextBuses
                      ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                      : 'bg-white text-slate-700 hover:text-slate-900 border-amber-300 hover:bg-amber-100/50'
                  }`}
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>{showOnlyNextBuses ? 'Showing Next Only (Click for All)' : 'Filter List to Next Only'}</span>
                </button>
              </div>
            </div>

            {nextBusInfo.nextOverall ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* 1. Nearest Overall Bus */}
                <div className="p-3.5 rounded-xl bg-white border border-amber-300 shadow-xs space-y-2 md:col-span-1">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-[#990000] text-white font-mono font-bold text-xs">
                      {nextBusInfo.nextOverall.schedule.busNumber}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                      nextBusInfo.nextOverall.isLeavingSoon
                        ? 'bg-emerald-100 text-emerald-800 animate-pulse'
                        : 'bg-amber-100 text-amber-900'
                    }`}>
                      {nextBusInfo.nextOverall.countdownText}
                    </span>
                  </div>

                  <div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {nextBusInfo.nextOverall.schedule.departureTime}
                    </div>
                    <div className="text-xs font-semibold text-slate-700 mt-0.5">
                      {nextBusInfo.nextOverall.schedule.routeTitle}
                    </div>
                  </div>

                  <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium truncate max-w-[150px]">
                      {nextBusInfo.nextOverall.schedule.driverName || 'Driver'}
                    </span>
                    {nextBusInfo.nextOverall.schedule.driverPhone && (
                      <a
                        href={`tel:${nextBusInfo.nextOverall.schedule.driverPhone.replace(/[^0-9]/g, '')}`}
                        className="text-emerald-700 hover:underline font-bold flex items-center gap-1 font-mono text-[11px]"
                      >
                        <Phone className="w-3 h-3 text-emerald-600" />
                        <span>Call</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* 2. Next Permanent ➔ Main */}
                <div className="p-3 rounded-xl bg-white/90 border border-slate-200/80 shadow-2xs space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block">
                    Permanent ➔ Main
                  </span>
                  {nextBusInfo.nextPermanentToMain ? (
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-slate-900 text-xs">
                          {nextBusInfo.nextPermanentToMain.schedule.busNumber}
                        </span>
                        <span className="text-xs font-bold text-emerald-700 font-mono">
                          {nextBusInfo.nextPermanentToMain.timeFormatted}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 mt-1 font-medium">
                        {nextBusInfo.nextPermanentToMain.countdownText}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 pt-1">আজকের শিডিউল সমাপ্ত</p>
                  )}
                </div>

                {/* 3. Next Main ➔ Permanent */}
                <div className="p-3 rounded-xl bg-white/90 border border-slate-200/80 shadow-2xs space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 inline-block">
                    Main ➔ Permanent
                  </span>
                  {nextBusInfo.nextMainToPermanent ? (
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-slate-900 text-xs">
                          {nextBusInfo.nextMainToPermanent.schedule.busNumber}
                        </span>
                        <span className="text-xs font-bold text-blue-700 font-mono">
                          {nextBusInfo.nextMainToPermanent.timeFormatted}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 mt-1 font-medium">
                        {nextBusInfo.nextMainToPermanent.countdownText}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 pt-1">আজকের শিডিউল সমাপ্ত</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-4 bg-white rounded-xl text-center text-xs text-slate-600">
                আজকের দিনের সকল বাস ট্রিপ সম্পন্ন হয়েছে। পরবর্তী ট্রিপ কাল সকালে শুরু হবে।
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── 4. Main Schedules Presentation ──────────────────────────────────── */}
      <main className="max-w-6xl w-full mx-auto px-3 sm:px-4 pt-3.5 space-y-4 flex-1">
        {isLoading ? (
          <div className="py-20 text-center space-y-2">
            <div className="w-8 h-8 border-2 border-[#990000] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Loading live schedules from MongoDB...</p>
          </div>
        ) : filteredTrips.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
            <Compass className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">No Trips Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No bus schedules match your selected filters. Click "All Days" or clear your search query.
            </p>
          </div>
        ) : viewMode === 'table' ? (
          /* ── TABLE VIEW (Full 29-row list view) ──────────────────────────── */
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <span className="font-bold">Comprehensive Timetable</span>
              <span>Campus Bus Service</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-700 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-2.5 px-3 w-12 text-center">#</th>
                    <th className="py-2.5 px-3">Bus No.</th>
                    <th className="py-2.5 px-3">Route</th>
                    <th className="py-2.5 px-3">Departure</th>
                    <th className="py-2.5 px-3">Days</th>
                    <th className="py-2.5 px-3">Driver Contact</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {filteredTrips.map((bus, idx) => (
                    <tr key={bus._id || idx} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 text-center text-slate-400 font-mono font-medium">
                        {bus.order ?? idx + 1}
                      </td>

                      <td className="py-2.5 px-3">
                        <span className="font-bold text-slate-900 font-mono bg-red-50 text-[#990000] border border-red-200 px-2 py-0.5 rounded">
                          {bus.busNumber}
                        </span>
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-900">{bus.routeTitle}</div>
                        {bus.note && (
                          <div className="text-[11px] text-amber-700 mt-0.5 line-clamp-1">{bus.note}</div>
                        )}
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1 font-mono font-bold text-slate-900">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{bus.departureTime}</span>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 font-semibold text-slate-700">
                        <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[11px]">
                          {getDayBadgeText(bus.dayGroup, bus.operatingDays)}
                        </span>
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="font-medium text-slate-800">{bus.driverName || '—'}</div>
                        {bus.driverPhone && (
                          <a
                            href={`tel:${bus.driverPhone.replace(/[^0-9]/g, '')}`}
                            className="text-[11px] text-emerald-700 hover:underline flex items-center gap-1 font-mono mt-0.5 font-semibold"
                          >
                            <Phone className="w-3 h-3 text-emerald-600" />
                            <span>{bus.driverPhone}</span>
                          </a>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {bus.status || 'ACTIVE'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* ── CARDS VIEW ─────────────────────────────────────────────────── */
          <div className="space-y-4">
            {/* Section 1: Permanent Campus to Main Campus */}
            {(directionFilter === 'ALL' || directionFilter === 'PERMANENT_TO_MAIN') && permanentToMain.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="p-3.5 bg-emerald-50/70 border-b border-emerald-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-emerald-950">
                        Permanent Campus ➔ Main Campus
                      </h3>
                      <span className="text-[10px] text-emerald-700 font-medium">
                        Campus Shuttle Service
                      </span>
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {permanentToMain.map((trip, idx) => (
                    <div
                      key={trip._id || idx}
                      className="p-3 sm:p-3.5 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
                    >
                      <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-center font-bold text-xs font-mono shrink-0 mt-0.5 sm:mt-0">
                          {trip.order ?? idx + 1}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs sm:text-sm font-extrabold text-slate-900 font-mono tracking-tight">
                              {trip.departureTime}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.2 rounded shrink-0">
                              {getDayBadgeText(trip.dayGroup, trip.operatingDays)}
                            </span>
                          </div>
                          <div className="text-xs text-slate-600 font-medium mt-0.5 break-words">
                            {trip.routeTitle}
                          </div>
                          {trip.note && (
                            <div className="text-[10px] text-amber-800 font-semibold mt-0.5 bg-amber-50/80 px-1.5 py-0.2 rounded border border-amber-200/60 inline-block">
                              {trip.note}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end sm:flex-col sm:items-end gap-1.5 shrink-0 pl-9 sm:pl-0 pt-1.5 sm:pt-0 border-t sm:border-t-0 border-slate-100/80">
                        <span className="px-2 sm:px-2.5 py-0.5 rounded-full bg-red-50 text-[#990000] border border-red-200 font-bold text-[10px] sm:text-[11px] font-mono">
                          {trip.busNumber}
                        </span>
                        {trip.driverPhone && (
                          <a
                            href={`tel:${trip.driverPhone.replace(/[^0-9]/g, '')}`}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50/90 hover:bg-emerald-100 px-2.5 py-0.5 rounded-lg border border-emerald-200/60 transition-colors cursor-pointer"
                          >
                            <Phone className="w-3 h-3 text-emerald-600" />
                            <span>{trip.driverName ? trip.driverName.split(' ')[0] : 'Call'}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section 2: Main Campus to Permanent Campus */}
            {(directionFilter === 'ALL' || directionFilter === 'MAIN_TO_PERMANENT') && mainToPermanent.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="p-3.5 bg-blue-50/70 border-b border-blue-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-blue-950">
                        Main Campus ➔ Permanent Campus
                      </h3>
                      <span className="text-[10px] text-blue-700 font-medium">
                        Campus Shuttle Service
                      </span>
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {mainToPermanent.map((trip, idx) => (
                    <div
                      key={trip._id || idx}
                      className="p-3 sm:p-3.5 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
                    >
                      <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 flex items-center justify-center font-bold text-xs font-mono shrink-0 mt-0.5 sm:mt-0">
                          {trip.order ?? idx + 1}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs sm:text-sm font-extrabold text-slate-900 font-mono tracking-tight">
                              {trip.departureTime}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.2 rounded shrink-0">
                              {getDayBadgeText(trip.dayGroup, trip.operatingDays)}
                            </span>
                          </div>
                          <div className="text-xs text-slate-600 font-medium mt-0.5 break-words">
                            {trip.routeTitle}
                          </div>
                          {trip.note && (
                            <div className="text-[10px] text-amber-800 font-semibold mt-0.5 bg-amber-50/80 px-1.5 py-0.2 rounded border border-amber-200/60 inline-block">
                              {trip.note}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end sm:flex-col sm:items-end gap-1.5 shrink-0 pl-9 sm:pl-0 pt-1.5 sm:pt-0 border-t sm:border-t-0 border-slate-100/80">
                        <span className="px-2 sm:px-2.5 py-0.5 rounded-full bg-red-50 text-[#990000] border border-red-200 font-bold text-[10px] sm:text-[11px] font-mono">
                          {trip.busNumber}
                        </span>
                        {trip.driverPhone && (
                          <a
                            href={`tel:${trip.driverPhone.replace(/[^0-9]/g, '')}`}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-800 bg-blue-50/90 hover:bg-blue-100 px-2.5 py-0.5 rounded-lg border border-blue-200/60 transition-colors cursor-pointer"
                          >
                            <Phone className="w-3 h-3 text-blue-600" />
                            <span>{trip.driverName ? trip.driverName.split(' ')[0] : 'Call'}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section 3: City Routes */}
            {(directionFilter === 'ALL' || directionFilter === 'CITY') && cityRoutes.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 flex items-center justify-center">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                        City Pickup &amp; Drop Routes
                      </h3>
                      <span className="text-[10px] text-slate-500 font-medium">
                        Mirpur, Signboard, Kadamtali, Keraniganj
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {cityRoutes.map((trip, idx) => {
                    const isMorning = trip.direction === 'CITY_PICKUP' || trip.shift === 'MORNING';
                    return (
                      <div
                        key={trip._id || idx}
                        className="p-3.5 rounded-xl border border-slate-200/90 bg-slate-50/60 hover:bg-white hover:border-slate-300 transition-all space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide uppercase ${
                              isMorning
                                ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {isMorning ? 'Morning Pickup' : 'Afternoon Drop'}
                          </span>

                          <span className="px-2 py-0.5 rounded bg-red-50 text-[#990000] border border-red-200 font-bold text-[11px] font-mono">
                            {trip.busNumber}
                          </span>
                        </div>

                        <div>
                          <div className="text-xs font-bold text-slate-900 font-mono flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>{trip.departureTime}</span>
                          </div>
                          <div className="text-xs font-semibold text-slate-800 mt-1">
                            {trip.routeTitle}
                          </div>
                          {trip.note && (
                            <div className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                              {trip.note}
                            </div>
                          )}
                        </div>

                        {trip.driverPhone && (
                          <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs">
                            <span className="text-[11px] text-slate-500">{trip.driverName || 'Driver'}</span>
                            <a
                              href={`tel:${trip.driverPhone.replace(/[^0-9]/g, '')}`}
                              className="text-[11px] font-mono font-semibold text-emerald-700 hover:underline flex items-center gap-1"
                            >
                              <Phone className="w-3 h-3 text-emerald-600" />
                              <span>{trip.driverPhone}</span>
                            </a>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Section 4: Driver Helpline */}
            {driverContacts.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                        Driver Direct Contact Directory
                      </h3>
                      <span className="text-[10px] text-slate-500 font-medium">
                        1-Tap call to verify bus arrival &amp; location
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    Direct Helpline
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {driverContacts.map(driver => (
                    <div
                      key={driver.phone}
                      className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-white hover:border-emerald-300 transition-all flex items-center justify-between gap-2.5 shadow-2xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.2 rounded bg-red-50 text-[#990000] border border-red-200 font-bold text-[10px] font-mono shrink-0">
                            {driver.bus}
                          </span>
                          <span className="font-bold text-xs text-slate-900 truncate">
                            {driver.name}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5 font-semibold">
                          {driver.phone}
                        </div>
                      </div>

                      <a
                        href={`tel:${driver.phone}`}
                        className="w-8 h-8 rounded-full bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white flex items-center justify-center shadow-xs transition-all shrink-0 cursor-pointer"
                        title={`Call ${driver.name}`}
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default BusSchedulePageView;
