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
} from 'lucide-react';
import { UNIVERSITY_BUSES, UniversityBus } from '../data/universityBusData';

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

  // Find active bus
  const activeBus: UniversityBus = useMemo(() => {
    const clean = targetId.toLowerCase().replace(/^bus-?/, '');
    return (
      UNIVERSITY_BUSES.find(
        (b) =>
          b.id.toLowerCase() === targetId.toLowerCase() ||
          b.busNumber === clean ||
          b.name.toLowerCase().includes(clean)
      ) || UNIVERSITY_BUSES[0]
    );
  }, [targetId]);

  // Live countdown state for Next Stop calculation
  const [countdownSeconds, setCountdownSeconds] = useState<number>(
    activeBus.nextStopSecondsRemaining
  );
  const [showStoppagesDrawer, setShowStoppagesDrawer] = useState<boolean>(false);
  const [mapSource, setMapSource] = useState<'google' | 'satellite'>('google');
  const [zoomLevel, setZoomLevel] = useState<number>(activeBus.status === 'Stop' ? 16 : 15);

  useEffect(() => {
    setCountdownSeconds(activeBus.nextStopSecondsRemaining);
    setZoomLevel(activeBus.status === 'Stop' ? 16 : 15);

    if (activeBus.status === 'Stop') return;

    const timer = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) return 180;
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeBus]);

  // Format countdown mm:ss
  const formatCountdown = (totalSecs: number) => {
    if (activeBus.status === 'Stop' || totalSecs <= 0) return 'Stationary';
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  };

  const handleBack = onBack || (() => navigate('/bus'));

  const handleSelectBus = (newBusId: string) => {
    navigate(`/bus/map/${newBusId}`);
  };

  // Google Maps embed URL with zoom
  const googleMapsEmbedUrl =
    mapSource === 'satellite'
      ? `https://maps.google.com/maps?q=${activeBus.lat},${activeBus.lng}&t=k&z=${zoomLevel}&output=embed`
      : `https://maps.google.com/maps?q=${activeBus.lat},${activeBus.lng}&hl=en&z=${zoomLevel}&output=embed`;

  return (
    <div className="fixed inset-0 z-50 w-screen h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans select-none overflow-hidden">
      {/* 1. TOP HEADER BAR */}
      <header className="bg-white border-b border-slate-200 px-3 sm:px-5 py-2.5 flex items-center justify-between z-30 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={handleBack}
            className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 shrink-0 cursor-pointer"
            title="Back to Bus Schedule"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#990000]">
                BUS {activeBus.busNumber}
              </span>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight truncate">
                {activeBus.name}
              </h1>

              {/* Status Badge */}
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded flex items-center gap-1.5 ${
                  activeBus.status === 'Running'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    activeBus.status === 'Running'
                      ? 'bg-emerald-500 animate-pulse'
                      : 'bg-amber-500'
                  }`}
                />
                {activeBus.status === 'Running' ? 'Running' : 'Stop'}
              </span>
            </div>

            <p className="text-[11px] text-slate-500 font-medium truncate max-w-[220px] sm:max-w-md mt-0.5">
              {activeBus.currentLocationText}
            </p>
          </div>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={`tel:${activeBus.driverPhone}`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold text-xs transition-colors"
            title={`Call Driver: ${activeBus.driverName} (${activeBus.driverPhone})`}
          >
            <Phone className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Call:</span>
            <span className="font-mono">{activeBus.driverPhone}</span>
          </a>

          <a
            href={activeBus.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs border border-slate-200 transition-colors"
            title="Open in Google Maps App"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden md:inline">Open App</span>
          </a>
        </div>
      </header>

      {/* 2. BUS SELECTOR BAR & MAP MODE SWITCH */}
      <div className="bg-white border-b border-slate-200 px-3 sm:px-5 py-2 flex items-center justify-between gap-3 overflow-x-auto z-20 shrink-0">
        {/* Bus Switcher */}
        <div className="flex items-center gap-2">
          {UNIVERSITY_BUSES.map((b) => {
            const isSelected = b.id === activeBus.id;
            return (
              <button
                key={b.id}
                onClick={() => handleSelectBus(b.id)}
                className={`px-3 py-1 rounded text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-[#990000] text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                }`}
              >
                <Bus className="w-3.5 h-3.5" />
                <span>Bus {b.busNumber}</span>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    b.status === 'Running' ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Map Type: Default vs Satellite */}
        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded border border-slate-200 text-xs font-semibold shrink-0">
          <button
            onClick={() => setMapSource('google')}
            className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
              mapSource === 'google'
                ? 'bg-white text-slate-900 border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Map
          </button>
          <button
            onClick={() => setMapSource('satellite')}
            className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
              mapSource === 'satellite'
                ? 'bg-white text-slate-900 border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Satellite
          </button>
        </div>
      </div>

      {/* 3. FULL SCREEN MAP CANVAS & OVERLAYS */}
      <main className="flex-1 w-full relative overflow-hidden bg-slate-100">
        <iframe
          key={`${activeBus.id}-${mapSource}-${zoomLevel}`}
          title={`Google Map - ${activeBus.name}`}
          src={googleMapsEmbedUrl}
          className="w-full h-full border-0"
        />

        {/* Tactical UI Overlays */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Compass & Quick Recenter Widget */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 pointer-events-auto">
            <div className="bg-white border border-slate-200 rounded p-1.5 flex flex-col items-center">
              <Compass className="w-4 h-4 text-slate-600" />
              <span className="text-[9px] font-bold font-mono text-emerald-600">N</span>
            </div>

            <button
              onClick={() => setZoomLevel((z) => (z >= 17 ? 14 : z + 1))}
              className="bg-white border border-slate-200 rounded w-8 h-8 flex items-center justify-center text-xs font-mono font-bold text-slate-700 hover:text-slate-950 cursor-pointer"
              title="Zoom Level"
            >
              {zoomLevel}x
            </button>
          </div>

          {/* GPS Live Telemetry Pill */}
          <div className="absolute top-3 left-3 bg-white border border-slate-200 rounded px-3 py-1.5 flex items-center gap-3 font-mono text-xs">
            <span
              className={`flex items-center gap-1.5 font-bold ${
                activeBus.status === 'Running' ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              <Radio
                className={`w-3.5 h-3.5 ${
                  activeBus.status === 'Running' ? 'animate-pulse' : ''
                }`}
              />
              {activeBus.status === 'Running' ? 'GPS Live' : 'GPS Standby'}
            </span>
            <span className="text-slate-500">
              Speed:{' '}
              <strong className="text-slate-900 font-bold">
                {activeBus.status === 'Running' ? `${activeBus.speedKmH} km/h` : '0 km/h'}
              </strong>
            </span>
          </div>

          {/* Centered Radar Marker on Bus Position */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              {activeBus.status === 'Running' ? (
                <>
                  <span className="w-12 h-12 rounded-full bg-emerald-500/25 animate-ping absolute" />
                  <div className="w-9 h-9 rounded-full border-2 border-white bg-emerald-600 flex items-center justify-center relative z-10 text-white">
                    <Bus className="w-4 h-4 text-white" />
                  </div>
                </>
              ) : (
                <div className="w-9 h-9 rounded-full border-2 border-white bg-amber-500 flex items-center justify-center relative z-10 text-white">
                  <Bus className="w-4 h-4 text-white" />
                </div>
              )}
            </div>

            <div className="mt-1.5 bg-white border border-slate-200 px-2.5 py-0.5 rounded text-center">
              <span className="text-xs font-bold text-slate-900 block">
                {activeBus.name}
              </span>
              <span
                className={`text-[10px] font-mono font-bold block ${
                  activeBus.status === 'Running' ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {activeBus.status === 'Running'
                  ? `${activeBus.speedKmH} km/h • Running`
                  : 'Stationary'}
              </span>
            </div>
          </div>
        </div>

        {/* 4. BOTTOM FLOATING HUD PANEL */}
        <div className="absolute bottom-3 left-3 right-3 max-w-xl mx-auto z-30 pointer-events-auto">
          <div className="bg-white rounded p-4 border border-slate-200 space-y-3">
            {/* Conditional Display: If Running vs If Stop */}
            {activeBus.status === 'Running' ? (
              <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-100">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block font-mono">
                    Next Stop
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-0.5 truncate">
                    {activeBus.nextStopName}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 truncate font-medium">
                    {activeBus.currentLocationText}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                    ETA
                  </span>
                  <span className="text-xl font-bold font-mono text-emerald-600 block">
                    {formatCountdown(countdownSeconds)}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {activeBus.nextStopDistanceKm} km away
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-100">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block font-mono">
                      Terminal Standby
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-0.5 truncate">
                    Stationary at BU Campus Terminal
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 truncate font-medium">
                    Parked at Gate 2 • Standby for Evening Trip
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                    Next Departure
                  </span>
                  <span className="text-lg font-bold font-mono text-amber-700 block">
                    {activeBus.departureTimeEvening}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Evening Trip
                  </span>
                </div>
              </div>
            )}

            {/* Timetable Badges */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[9px] text-slate-400 block font-sans font-bold">MORNING TRIP</span>
                <span className="font-bold text-slate-800 text-xs mt-0.5 block">
                  {activeBus.departureTimeMorning}
                </span>
              </div>

              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[9px] text-slate-400 block font-sans font-bold">CAMPUS REACH</span>
                <span className="font-bold text-emerald-700 text-xs mt-0.5 block">
                  {activeBus.reachTimeMorning}
                </span>
              </div>

              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[9px] text-slate-400 block font-sans font-bold">EVENING RETURN</span>
                <span className="font-bold text-slate-800 text-xs mt-0.5 block">
                  {activeBus.departureTimeEvening}
                </span>
              </div>
            </div>

            {/* Driver Contact & Action Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <a
                href={`tel:${activeBus.driverPhone}`}
                className="flex-1 flex items-center justify-center gap-2 py-2 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold text-xs transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Call Driver: {activeBus.driverPhone}</span>
              </a>

              <button
                onClick={() => setShowStoppagesDrawer(!showStoppagesDrawer)}
                className="px-3 py-2 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-semibold text-xs transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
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
                className="px-4 py-2 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-semibold text-xs transition-colors shrink-0 cursor-pointer"
              >
                Close Map
              </button>
            </div>

            {/* Expandable Stoppages Timeline */}
            {showStoppagesDrawer && (
              <div className="pt-2 border-t border-slate-100 max-h-44 overflow-y-auto space-y-1.5 pr-1">
                <div className="flex items-center justify-between pb-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                    Route Stations ({activeBus.stoppages.length})
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {activeBus.routeSummary}
                  </span>
                </div>

                {activeBus.stoppages.map((stop, i) => (
                  <div
                    key={i}
                    className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded border ${
                      stop.isCurrent
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 font-bold'
                        : stop.isNext
                        ? 'bg-red-50 text-[#990000] border-red-200 font-bold'
                        : stop.passed
                        ? 'bg-slate-50 text-slate-400 border-slate-100 line-through'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-slate-400">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="font-medium">{stop.name}</span>
                      {stop.isCurrent && (
                        <span className="text-[9px] bg-emerald-600 text-white font-bold px-1.5 py-0.2 rounded font-mono">
                          CURRENT
                        </span>
                      )}
                      {stop.isNext && (
                        <span className="text-[9px] bg-[#990000] text-white font-bold px-1.5 py-0.2 rounded font-mono">
                          NEXT
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[11px] text-slate-500">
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
