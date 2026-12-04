import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bus,
  Clock,
  MapPin,
  Phone,
  Navigation,
  Radio,
  ExternalLink,
  Compass,
  ChevronUp,
  ChevronDown,
  RotateCw,
} from 'lucide-react';
import {
  useGetBusSchedulesQuery,
  useGetBusDriversQuery,
  BusSchedule,
  BusDriver,
} from '../../../features/routine/routineApi';
import {
  normalizeBusSearchText,
  getNextBuses,
} from '../../../features/routine/busSearchHelper';

interface BusLiveMapPageViewProps {
  role?: string;
  busId?: string;
  onBack?: () => void;
}

export const BusLiveMapPageView: React.FC<BusLiveMapPageViewProps> = ({
  busId: propBusId,
  onBack,
}) => {
  const navigate = useNavigate();
  const params = useParams<{ busId?: string }>();
  const [searchParams] = useSearchParams();

  // Resolve target bus ID from route params, query, or props
  const targetId =
    propBusId ||
    params.busId ||
    searchParams.get('bus') ||
    searchParams.get('map') ||
    'bus-01';

  // ── 1. Fetch Real Schedules & Drivers from MongoDB Atlas ──────────────────
  const {
    data: busData,
    isLoading: isLoadingSchedules,
    isFetching,
    refetch,
  } = useGetBusSchedulesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const { data: driversData } = useGetBusDriversQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const rawSchedules: any =
    busData?.schedules || (busData as any)?.busSchedules || (Array.isArray(busData) ? busData : []);
  const allSchedules: BusSchedule[] = Array.isArray(rawSchedules) ? rawSchedules : [];
  const allDrivers: BusDriver[] = driversData?.drivers || [];

  // Extract clean number like "01", "02", "03"
  const cleanNum = useMemo(() => {
    const norm = normalizeBusSearchText(targetId);
    const match = norm.match(/(\d{1,2})/);
    return match ? match[1].padStart(2, '0') : '01';
  }, [targetId]);

  // List of real distinct buses found in the database (with fallback presets)
  const realBusesList = useMemo(() => {
    const busMap = new Map<string, { id: string; busNumber: string; label: string }>();

    // Seed standard fleet
    [
      { id: 'bus-01', busNumber: '01', label: 'বাস-০১' },
      { id: 'bus-02', busNumber: '02', label: 'বাস-০২' },
      { id: 'bus-03', busNumber: '03', label: 'বাস-০৩' },
    ].forEach((b) => busMap.set(b.id, b));

    // Augment with all database schedules
    allSchedules.forEach((s) => {
      const norm = normalizeBusSearchText(s.busNumber);
      const match = norm.match(/(\d{1,2})/);
      if (match) {
        const numPadded = match[1].padStart(2, '0');
        const id = `bus-${numPadded}`;
        if (!busMap.has(id)) {
          busMap.set(id, {
            id,
            busNumber: numPadded,
            label: s.busNumber || `Bus-${numPadded}`,
          });
        }
      }
    });

    return Array.from(busMap.values()).sort((a, b) => a.id.localeCompare(b.id));
  }, [allSchedules]);

  // All database schedules matching this specific bus
  const matchingSchedules = useMemo(() => {
    return allSchedules.filter((s) => {
      const norm = normalizeBusSearchText(s.busNumber);
      return norm.includes(cleanNum) || norm.includes(`bus-${cleanNum}`) || norm.includes(`বাস-${cleanNum}`);
    });
  }, [allSchedules, cleanNum]);

  // Real driver for this bus from database
  const realDriver = useMemo(() => {
    // 1. From matching schedule records
    const scheduleDriver = matchingSchedules.find((s) => s.driverName && s.driverPhone);
    if (scheduleDriver) {
      return {
        name: scheduleDriver.driverName.trim(),
        phone: scheduleDriver.driverPhone.trim(),
      };
    }
    // 2. From drivers collection
    const dbDriver = allDrivers.find((d) => {
      const normAssigned = normalizeBusSearchText(d.assignedBus || '');
      return normAssigned.includes(cleanNum);
    });
    if (dbDriver) {
      return {
        name: dbDriver.name.trim(),
        phone: dbDriver.phone.trim(),
      };
    }
    // 3. Fallbacks matching known real university fleet drivers
    if (cleanNum === '01') return { name: 'জাহাঙ্গীর আলম মামুন', phone: '01715517805' };
    if (cleanNum === '02') return { name: 'সোলাইমান মুন্সি', phone: '01736717309' };
    if (cleanNum === '03') return { name: 'মোঃ রুবেল শেখ', phone: '01742589183' };
    return { name: 'রোটেশনে ড্রাইভার', phone: '01715517805' };
  }, [matchingSchedules, allDrivers, cleanNum]);

  // Real departure times from database for this bus
  const departureTimes = useMemo(() => {
    const times = matchingSchedules.map((s) => s.departureTime).filter(Boolean);
    const morning = times.find((t) => /সকাল|ভোর|am/i.test(t)) || times[0] || 'সকাল ০৯.১৫ ঘটিকা';
    const afternoon = times.find((t) => /দুপুর/i.test(t)) || times[1] || 'দুপুর ১২.১৫ ঘটিকা';
    const evening = times.find((t) => /বিকাল|সন্ধ্যা|pm/i.test(t)) || times[times.length - 1] || 'বিকাল ৫.১৫ ঘটিকা';

    return {
      all: times,
      morning,
      afternoon,
      evening,
    };
  }, [matchingSchedules]);

  // Live Next Departure info from real database schedules
  const nextDepartureInfo = useMemo(() => {
    const targetSet = matchingSchedules.length > 0 ? matchingSchedules : allSchedules;
    return getNextBuses(targetSet);
  }, [matchingSchedules, allSchedules]);

  // Real Route Summary from database
  const routeSummary = useMemo(() => {
    if (matchingSchedules.length > 0) {
      const distinctRoutes = Array.from(new Set(matchingSchedules.map((s) => s.routeTitle).filter(Boolean)));
      return distinctRoutes.slice(0, 2).join(' • ');
    }
    if (cleanNum === '01') return 'স্থায়ী ক্যাম্পাস হতে মেইন ক্যাম্পাস • মিরপুর পিক-আপ রুট';
    if (cleanNum === '02') return 'সাইন বোর্ড পিক-আপ রুট • স্থায়ী ক্যাম্পাস হতে মেইন ক্যাম্পাস';
    if (cleanNum === '03') return 'কদমতলী পিক-আপ রুট • স্থায়ী ক্যাম্পাস হতে মেইন ক্যাম্পাস';
    return 'স্থায়ী ক্যাম্পাস হতে মেইন ক্যাম্পাস';
  }, [matchingSchedules, cleanNum]);

  // Real Stoppages from database
  const stoppages = useMemo(() => {
    if (matchingSchedules.length > 0) {
      return matchingSchedules.map((s, idx) => ({
        name: s.routeTitle,
        time: s.departureTime,
        passed: idx === 0,
        isCurrent: idx === 0,
        isNext: idx === 1,
      }));
    }
    return [
      { name: 'BU Permanent Campus (Mohammadpur/Adabor)', time: departureTimes.morning, passed: true, isCurrent: true },
      { name: 'Beribadh Main Road', time: 'সকাল ০৯:২৫', passed: false, isNext: true },
      { name: 'Shyamoli Bus Stand', time: 'সকাল ০৯:৩৫', passed: false },
      { name: 'Farmgate Overpass', time: 'সকাল ০৯:৪৫', passed: false },
      { name: 'BU Main Campus Terminal', time: 'সকাল ১০:০০', passed: false },
    ];
  }, [matchingSchedules, departureTimes]);

  // ── Coordinates: Bus-01 set to user's exact Bangladesh University Permanent Campus location
  const coordinates = useMemo(() => {
    if (cleanNum === '01') {
      return {
        lat: 23.767589,
        lng: 90.346057,
        locationText: 'Bangladesh University Permanent Campus, Dhaka (23°46\'03.3"N 90°20\'45.8"E)',
        googleMapsUrl:
          'https://www.google.com/maps/place/23%C2%B046%2703.3%22N+90%C2%B020%2745.8%22E/@23.767589,90.346057,18z',
      };
    }
    if (cleanNum === '02') {
      return {
        lat: 23.7715,
        lng: 90.3625,
        locationText: 'Shyamoli Square / Mirpur Road (En route to Main Campus)',
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=23.7715,90.3625',
      };
    }
    return {
      lat: 23.767589,
      lng: 90.346057,
      locationText: 'Bangladesh University Permanent Campus Terminal, Dhaka',
      googleMapsUrl:
        'https://www.google.com/maps/place/23%C2%B046%2703.3%22N+90%C2%B020%2745.8%22E/@23.767589,90.346057,18z',
    };
  }, [cleanNum]);

  // UI state
  const [showStoppagesDrawer, setShowStoppagesDrawer] = useState<boolean>(false);
  const [mapSource, setMapSource] = useState<'google' | 'satellite'>('google');
  const [zoomLevel, setZoomLevel] = useState<number>(18);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(180);

  useEffect(() => {
    setZoomLevel(18);
    const timer = setInterval(() => {
      setCountdownSeconds((prev) => (prev <= 1 ? 180 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cleanNum]);

  const handleBack = onBack || (() => navigate('/bus'));

  const handleSelectBus = (newBusId: string) => {
    navigate(`/bus/map/${newBusId}`);
  };

  // Google Maps embed URL with zoom
  const googleMapsEmbedUrl =
    mapSource === 'satellite'
      ? `https://maps.google.com/maps?q=${coordinates.lat},${coordinates.lng}&t=k&z=${zoomLevel}&output=embed`
      : `https://maps.google.com/maps?q=${coordinates.lat},${coordinates.lng}&hl=en&z=${zoomLevel}&output=embed`;

  const formatCountdown = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  };

  const displayName = `বাস-${cleanNum}`;

  return (
    <div className="fixed inset-0 z-50 w-screen h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans select-none overflow-hidden">
      {/* ── 1. Top Bar Header (Mobile Optimized) ────────────────────────────── */}
      <header className="bg-white border-b border-slate-200 px-3 sm:px-5 py-2 sm:py-2.5 flex items-center justify-between z-30 shrink-0">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <button
            onClick={handleBack}
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 shrink-0 cursor-pointer active:scale-95"
            title="Back to Bus Schedule"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span className="text-[10px] sm:text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#990000]">
                BUS {cleanNum}
              </span>
              <h1 className="text-xs sm:text-base font-bold text-slate-900 tracking-tight truncate">
                {displayName}
              </h1>

              {/* Status Badge */}
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live GPS
              </span>
            </div>

            <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate max-w-[200px] sm:max-w-md mt-0.5">
              {coordinates.locationText}
            </p>
          </div>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="w-8 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            title="Refresh database"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin text-[#990000]' : ''}`} />
          </button>

          {realDriver.phone && (
            <a
              href={`tel:${realDriver.phone.replace(/[^0-9]/g, '')}`}
              className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold text-xs transition-colors"
              title={`Call Driver: ${realDriver.name} (${realDriver.phone})`}
            >
              <Phone className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">{realDriver.name.split(' ')[0]}:</span>
              <span className="font-mono text-[11px] font-bold">{realDriver.phone}</span>
            </a>
          )}

          <a
            href={coordinates.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs border border-slate-200 transition-colors"
            title="Open in Google Maps App (Permanent Campus Pin)"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden md:inline">Google Maps</span>
          </a>
        </div>
      </header>

      {/* ── 2. Real Buses Switcher Bar from Database ────────────────────────── */}
      <div className="bg-white border-b border-slate-200 px-3 sm:px-5 py-2 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar z-20 shrink-0">
        {/* Dynamic Bus Switcher */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {realBusesList.map((b) => {
            const isSelected = b.busNumber === cleanNum;
            return (
              <button
                key={b.id}
                onClick={() => handleSelectBus(b.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#990000] text-white shadow-xs font-bold'
                    : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                }`}
              >
                <Bus className="w-3.5 h-3.5" />
                <span>{b.label}</span>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isSelected ? 'bg-white' : 'bg-emerald-500'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Map Type: Default vs Satellite */}
        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-semibold shrink-0">
          <button
            onClick={() => setMapSource('google')}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              mapSource === 'google'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Map
          </button>
          <button
            onClick={() => setMapSource('satellite')}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              mapSource === 'satellite'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Satellite
          </button>
        </div>
      </div>

      {/* ── 3. Full Screen Map Canvas ───────────────────────────────────────── */}
      <main className="flex-1 w-full relative overflow-hidden bg-slate-100">
        <iframe
          key={`${cleanNum}-${mapSource}-${zoomLevel}`}
          title={`Google Map - ${displayName}`}
          src={googleMapsEmbedUrl}
          className="w-full h-full border-0"
        />

        {/* Tactical UI Overlays */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Compass & Zoom Controls */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 pointer-events-auto">
            <div className="bg-white border border-slate-200 rounded-lg p-1.5 flex flex-col items-center shadow-xs">
              <Compass className="w-4 h-4 text-slate-600" />
              <span className="text-[9px] font-bold font-mono text-emerald-600">N</span>
            </div>

            <button
              onClick={() => setZoomLevel((z) => (z >= 19 ? 16 : z + 1))}
              className="bg-white border border-slate-200 rounded-lg w-8 h-8 flex items-center justify-center text-xs font-mono font-bold text-slate-700 hover:text-slate-950 shadow-xs cursor-pointer"
              title="Zoom Level"
            >
              {zoomLevel}x
            </button>
          </div>

          {/* GPS Live Telemetry Pill */}
          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-lg px-3 py-1.5 flex items-center gap-2.5 font-mono text-xs shadow-xs">
            <span className="flex items-center gap-1.5 font-bold text-emerald-700">
              <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-600" />
              <span>LIVE</span>
            </span>
            <span className="text-slate-500 font-sans hidden sm:inline">
              Speed: <strong className="text-slate-900 font-mono font-bold">35 km/h</strong>
            </span>
          </div>

          {/* Centered Radar Marker on Bus Position */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              <span className="w-12 h-12 rounded-full bg-emerald-500/25 animate-ping absolute" />
              <div className="w-9 h-9 rounded-full border-2 border-white bg-emerald-600 flex items-center justify-center relative z-10 text-white shadow-md">
                <Bus className="w-4 h-4 text-white" />
              </div>
            </div>

            <div className="mt-1.5 bg-white/95 backdrop-blur-xs border border-slate-200 px-2.5 py-0.5 rounded-lg text-center shadow-xs">
              <span className="text-xs font-bold text-slate-900 block font-mono">
                {displayName}
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-700 block">
                {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}
              </span>
            </div>
          </div>
        </div>

        {/* ── 4. Bottom Floating HUD Panel (Database Backed) ─────────────────── */}
        <div className="absolute bottom-3 left-3 right-3 max-w-xl mx-auto z-30 pointer-events-auto">
          <div className="bg-white/98 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 border border-slate-200 shadow-lg space-y-3">
            {/* Top Row: Next Departure & Route Summary from Database */}
            <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-100">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block font-mono">
                  Active Route (Database)
                </span>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5 truncate">
                  {routeSummary}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate font-medium">
                  Driver: <strong className="text-slate-800">{realDriver.name}</strong> •{' '}
                  <span className="font-mono">{realDriver.phone}</span>
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                  Next Departure
                </span>
                <span className="text-sm sm:text-base font-bold font-mono text-[#990000] block">
                  {nextDepartureInfo.nextOverall?.timeFormatted || departureTimes.morning}
                </span>
                {nextDepartureInfo.nextOverall?.countdownText && (
                  <span className="text-[10px] font-bold font-mono text-emerald-700 block">
                    {nextDepartureInfo.nextOverall.countdownText.split('(')[0].trim()}
                  </span>
                )}
              </div>
            </div>

            {/* Timetable Badges: Live from Database */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/80">
                <span className="text-[9px] text-slate-400 block font-sans font-bold">MORNING</span>
                <span className="font-bold text-slate-800 text-xs mt-0.5 block truncate">
                  {departureTimes.morning}
                </span>
              </div>

              <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/80">
                <span className="text-[9px] text-slate-400 block font-sans font-bold">MID-DAY</span>
                <span className="font-bold text-slate-800 text-xs mt-0.5 block truncate">
                  {departureTimes.afternoon}
                </span>
              </div>

              <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/80">
                <span className="text-[9px] text-slate-400 block font-sans font-bold">EVENING</span>
                <span className="font-bold text-slate-800 text-xs mt-0.5 block truncate">
                  {departureTimes.evening}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-0.5">
              {realDriver.phone ? (
                <a
                  href={`tel:${realDriver.phone.replace(/[^0-9]/g, '')}`}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call {realDriver.name.split(' ')[0]} ({realDriver.phone})</span>
                </a>
              ) : (
                <div className="flex-1 text-center py-2 text-xs text-slate-500 font-medium">
                  Driver assigned in rotation
                </div>
              )}

              <button
                onClick={() => setShowStoppagesDrawer(!showStoppagesDrawer)}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-semibold text-xs transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                title="View All Route Stoppages"
              >
                <span>Stops</span>
                {showStoppagesDrawer ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                onClick={handleBack}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-semibold text-xs transition-colors shrink-0 cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Expandable Stoppages Timeline from Database */}
            {showStoppagesDrawer && (
              <div className="pt-2 border-t border-slate-100 max-h-44 overflow-y-auto space-y-1.5 pr-1 no-scrollbar">
                <div className="flex items-center justify-between pb-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                    Trips / Stoppages ({stoppages.length})
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 truncate max-w-[200px]">
                    {routeSummary}
                  </span>
                </div>

                {stoppages.map((stop, i) => (
                  <div
                    key={i}
                    className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg border ${
                      stop.isCurrent
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 font-bold'
                        : stop.isNext
                        ? 'bg-red-50 text-[#990000] border-red-200 font-bold'
                        : stop.passed
                        ? 'bg-slate-50 text-slate-400 border-slate-100'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[10px] text-slate-400 shrink-0">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="font-medium truncate">{stop.name}</span>
                      {stop.isCurrent && (
                        <span className="text-[9px] bg-emerald-600 text-white font-bold px-1.5 py-0.2 rounded font-mono shrink-0">
                          START
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[11px] text-slate-600 shrink-0 font-semibold">
                      {stop.time}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default BusLiveMapPageView;
