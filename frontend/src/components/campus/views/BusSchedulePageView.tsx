import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bus,
  Clock,
  MapPin,
  Phone,
  Navigation,
  X,
  Radio,
} from 'lucide-react';
import { UNIVERSITY_BUSES, UniversityBus } from '../data/universityBusData';
import { BusLiveMapPageView } from './BusLiveMapPageView';

interface BusSchedulePageViewProps {
  role?: string;
  onBack?: () => void;
}

export const BusSchedulePageView: React.FC<BusSchedulePageViewProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // Default to Morning schedule
  const [direction, setDirection] = useState<'morning' | 'evening'>('morning');

  // Bottom slider state for selected bus details
  const [selectedBusForSlider, setSelectedBusForSlider] = useState<UniversityBus | null>(null);

  // Live countdown state for Next Stop calculation inside bottom slider
  const [sliderCountdown, setSliderCountdown] = useState<number>(0);

  useEffect(() => {
    if (!selectedBusForSlider) return;
    setSliderCountdown(selectedBusForSlider.nextStopSecondsRemaining);

    if (selectedBusForSlider.status === 'Stop') return;

    const timer = setInterval(() => {
      setSliderCountdown((prev) => {
        if (prev <= 1) return 180;
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedBusForSlider]);

  const formatSliderCountdown = (totalSecs: number) => {
    if (!selectedBusForSlider || selectedBusForSlider.status === 'Stop' || totalSecs <= 0) {
      return 'Arrived / Stop';
    }
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  };

  // Check if map view is requested directly via query or path (e.g. /bus/map/bus-01)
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

  // If directly on map URL, render the full-screen map page
  if (isMapRoute && mapBusId && mapBusId !== 'bus') {
    return (
      <BusLiveMapPageView
        busId={mapBusId}
        onBack={() => navigate('/bus')}
      />
    );
  }

  // Opens the bottom slider with all details
  const handleOpenSlider = (bus: UniversityBus) => {
    setSelectedBusForSlider(bus);
  };

  // From slider, user clicks "View Map" to enter the full screen map page
  const handleNavigateToMapPage = (busId: string) => {
    setSelectedBusForSlider(null);
    navigate(`/bus/map/${busId}`);
  };

  const handleMainBack = onBack || (() => navigate('/'));

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] flex flex-col font-sans select-none pb-28">
      {/* Top Header */}
      <div className="sticky top-0 sm:top-16 z-30 bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleMainBack}
              className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded border border-red-200 bg-red-50 text-[#990000]">
                TRANSPORT
              </span>
              <h1 className="text-base font-bold text-slate-900 leading-tight">
                Bus Schedule
              </h1>
            </div>
          </div>

          {/* Direction Toggle: Morning vs Evening */}
          <div className="flex bg-slate-100 p-0.5 rounded border border-slate-200 text-xs font-semibold">
            <button
              onClick={() => setDirection('morning')}
              className={`px-3 py-1 rounded transition-colors cursor-pointer ${
                direction === 'morning'
                  ? 'bg-[#990000] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Morning
            </button>
            <button
              onClick={() => setDirection('evening')}
              className={`px-3 py-1 rounded transition-colors cursor-pointer ${
                direction === 'evening'
                  ? 'bg-[#990000] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Evening
            </button>
          </div>
        </div>
      </div>

      {/* 3 Bus Cards List */}
      <div className="w-full max-w-3xl mx-auto px-4 py-4 space-y-3">
        {UNIVERSITY_BUSES.map((bus) => {
          const departureTime =
            direction === 'morning'
              ? bus.departureTimeMorning
              : bus.departureTimeEvening;
          const reachTime =
            direction === 'morning'
              ? bus.reachTimeMorning
              : bus.reachTimeEvening;

          return (
            <div
              key={bus.id}
              className="bg-white rounded p-4 border border-slate-200 space-y-3"
            >
              {/* Bus Header: Bus Number, Name, Route and Status */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded bg-red-50 border border-red-200 text-[#990000] flex items-center justify-center shrink-0">
                    <Bus className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold font-mono text-slate-400">
                        BUS {bus.busNumber}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {bus.name}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                      {bus.routeSummary}
                    </p>
                  </div>
                </div>

                {/* Status: Strictly 'Running' or 'Stop' */}
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded shrink-0 flex items-center gap-1.5 font-mono ${
                    bus.status === 'Running'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      bus.status === 'Running' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                    }`}
                  />
                  {bus.status}
                </span>
              </div>

              {/* Time Details Grid: Departure Time & Reach Time */}
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded border border-slate-200">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                    Departure
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-sm font-bold font-mono text-slate-900">
                      {departureTime}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                    Reach
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-sm font-bold font-mono text-slate-900">
                      {reachTime}
                    </span>
                  </div>
                </div>
              </div>

              {/* Driver's Info */}
              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <span className="text-xs font-bold text-slate-900 block leading-tight">
                    {bus.driverName}
                  </span>
                  <a
                    href={`tel:${bus.driverPhone}`}
                    className="text-xs font-mono font-medium text-emerald-700 hover:underline flex items-center gap-1 mt-0.5"
                    title={`Call Driver: ${bus.driverPhone}`}
                  >
                    <Phone className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span>{bus.driverPhone}</span>
                  </a>
                </div>

                {/* 'Live View' Button */}
                <button
                  onClick={() => handleOpenSlider(bus)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#990000] hover:bg-[#7a0000] text-white font-semibold text-xs transition-colors shrink-0 cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Live View</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* BOTTOM DRAWER */}
      {selectedBusForSlider && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 transition-opacity"
            onClick={() => setSelectedBusForSlider(null)}
          />

          {/* Bottom Sheet Drawer */}
          <div className="relative z-10 w-full max-w-lg mx-auto bg-white rounded-t border-t border-slate-200 p-4 sm:p-5 max-h-[85vh] overflow-y-auto space-y-3">
            {/* Slider Header */}
            <div className="flex items-start justify-between gap-3 pb-2 border-b border-slate-200">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold font-mono text-slate-400">
                    BUS {selectedBusForSlider.busNumber}
                  </span>
                  <h2 className="text-base font-bold text-slate-900 truncate">
                    {selectedBusForSlider.name}
                  </h2>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 font-mono ${
                      selectedBusForSlider.status === 'Running'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        selectedBusForSlider.status === 'Running'
                          ? 'bg-emerald-500 animate-pulse'
                          : 'bg-rose-500'
                      }`}
                    />
                    {selectedBusForSlider.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                  {selectedBusForSlider.routeSummary}
                </p>
              </div>

              <button
                onClick={() => setSelectedBusForSlider(null)}
                className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors border border-slate-200 shrink-0 cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Next Stop ETA Card */}
            <div className="bg-slate-900 text-white rounded p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block font-mono">
                    Next Stop
                  </span>
                  <h4 className="text-sm font-bold text-white mt-0.5 truncate">
                    {selectedBusForSlider.nextStopName}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                    {selectedBusForSlider.currentLocationText}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                    ETA
                  </span>
                  <span className="text-lg font-bold font-mono text-emerald-400 block">
                    {formatSliderCountdown(sliderCountdown)}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {selectedBusForSlider.nextStopDistanceKm} km
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-300">
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <Radio className="w-3.5 h-3.5 animate-pulse" />
                  Live GPS
                </span>
                <span>
                  Speed: <strong className="text-white">{selectedBusForSlider.status === 'Running' ? `${selectedBusForSlider.speedKmH} km/h` : '0 km/h'}</strong>
                </span>
              </div>
            </div>

            {/* Trip Timetable: Morning & Evening */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">
                  Morning Trip
                </span>
                <span className="font-mono font-bold text-slate-800 block mt-0.5">
                  {selectedBusForSlider.departureTimeMorning} ➔ {selectedBusForSlider.reachTimeMorning}
                </span>
              </div>

              <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">
                  Evening Trip
                </span>
                <span className="font-mono font-bold text-slate-800 block mt-0.5">
                  {selectedBusForSlider.departureTimeEvening} ➔ {selectedBusForSlider.reachTimeEvening}
                </span>
              </div>
            </div>

            {/* Driver Contact Row */}
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded border border-slate-200">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">
                  Driver
                </span>
                <span className="text-xs font-bold text-slate-900 block mt-0.5">
                  {selectedBusForSlider.driverName}
                </span>
                <span className="text-xs font-mono font-medium text-slate-600 block">
                  {selectedBusForSlider.driverPhone}
                </span>
              </div>

              <a
                href={`tel:${selectedBusForSlider.driverPhone}`}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold text-xs transition-colors shrink-0"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Call Driver</span>
              </a>
            </div>

            {/* Stoppages Mini Stepper List */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">
                Route Stoppages
              </span>
              <div className="max-h-32 overflow-y-auto space-y-1 pr-1">
                {selectedBusForSlider.stoppages.map((stop, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded ${
                      stop.isCurrent
                        ? 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-200'
                        : stop.isNext
                        ? 'bg-red-50 text-[#990000] font-bold border border-red-200'
                        : stop.passed
                        ? 'text-slate-400 line-through'
                        : 'text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono text-slate-400">
                        {idx + 1}.
                      </span>
                      <span>{stop.name}</span>
                      {stop.isNext && (
                        <span className="text-[9px] bg-[#990000] text-white font-bold px-1.5 py-0.2 rounded">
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
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex items-center gap-2">
              <button
                onClick={() => handleNavigateToMapPage(selectedBusForSlider.id)}
                className="flex-1 flex items-center justify-center gap-2 py-2 rounded bg-[#990000] hover:bg-[#7a0000] text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                <Navigation className="w-4 h-4" />
                <span>View Map</span>
              </button>

              <button
                onClick={() => setSelectedBusForSlider(null)}
                className="px-4 py-2 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs border border-slate-200 transition-colors cursor-pointer"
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

export default BusSchedulePageView;
