import React, { useState } from 'react';
import { useGetEmptyRoomsQuery } from '../../../features/operations';
import { DoorOpen, Tv, CheckCircle2 } from 'lucide-react';

const DEFAULT_ROOMS = [
  { roomNumber: 'Room-102', building: 'Academic Block A', floor: 1, capacity: 55, hasProjector: true, isLab: false },
  { roomNumber: 'Room-204', building: 'Academic Block A', floor: 2, capacity: 60, hasProjector: true, isLab: false },
  { roomNumber: 'Lab-302', building: 'Engineering Complex', floor: 3, capacity: 45, hasProjector: true, isLab: true },
  { roomNumber: 'Room-405', building: 'Engineering Complex', floor: 4, capacity: 50, hasProjector: false, isLab: false },
  { roomNumber: 'Seminar Hall B', building: 'Central Auditorium', floor: 2, capacity: 120, hasProjector: true, isLab: false },
];

export const EmptyRoomsPage: React.FC = () => {
  const [day, setDay] = useState('Sunday');
  const [timeSlot, setTimeSlot] = useState('10:00-11:30');

  const { data: serverRooms } = useGetEmptyRoomsQuery({ dayOfWeek: day, timeSlot });
  const rooms = serverRooms && serverRooms.length > 0 ? serverRooms : DEFAULT_ROOMS;

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <DoorOpen className="w-5 h-5 text-[#990000]" />
          <span>Free Rooms Finder</span>
        </h2>
        <span className="text-[11px] font-mono text-emerald-700 font-bold px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200">
          {rooms.length} Available
        </span>
      </div>

      {/* Filter Slot Selector */}
      <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded border border-slate-200">
        <div>
          <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">Day of Week</label>
          <select
            value={day}
            onChange={e => setDay(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#990000]"
          >
            <option value="Sunday">Sunday</option>
            <option value="Monday">Monday</option>
            <option value="Tuesday">Tuesday</option>
            <option value="Wednesday">Wednesday</option>
            <option value="Thursday">Thursday</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 mb-1">Time Slot</label>
          <select
            value={timeSlot}
            onChange={e => setTimeSlot(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#990000]"
          >
            <option value="08:30-10:00">08:30 - 10:00 AM</option>
            <option value="10:00-11:30">10:00 - 11:30 AM</option>
            <option value="11:30-01:00">11:30 - 01:00 PM</option>
            <option value="01:30-03:00">01:30 - 03:00 PM</option>
            <option value="03:00-04:30">03:00 - 04:30 PM</option>
          </select>
        </div>
      </div>

      {/* Available Rooms List */}
      <div className="space-y-2.5">
        {rooms.map((room: any, idx: number) => (
          <div
            key={idx}
            className="p-3.5 bg-white border border-slate-200 hover:border-[#990000]/40 rounded flex items-center justify-between transition-colors"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-sm text-slate-900">{room.roomNumber}</span>
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                  room.isLab
                    ? 'bg-red-50 text-[#990000] border-red-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}>
                  {room.isLab ? 'Lab' : 'Classroom'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {room.building} • Floor {room.floor} • Capacity: {room.capacity} seats
              </p>
            </div>

            <div className="text-right flex items-center gap-3">
              {room.hasProjector && (
                <span className="flex items-center gap-1 text-[11px] font-medium text-slate-500 hidden sm:flex">
                  <Tv className="w-3.5 h-3.5 text-slate-400" />
                  <span>Projector</span>
                </span>
              )}
              <div className="flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Vacant</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
