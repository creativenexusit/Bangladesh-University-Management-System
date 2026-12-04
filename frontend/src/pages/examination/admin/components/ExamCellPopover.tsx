import React, { useState, useMemo } from 'react';
import { BookOpen, Check, DoorOpen, Search, UserCheck, Users, X } from 'lucide-react';
import { ActiveCellEdit, BatchSectionInfo, ExamRoutineSlotItem } from '../types';

interface ExamCellPopoverProps {
  activeEdit: ActiveCellEdit | null;
  onClose: () => void;
  onUpdateSlotField: (slotId: string, updates: Partial<ExamRoutineSlotItem>) => void;
  allRooms: { code: string; title: string; building?: string; capacity?: number }[];
  allTeachers: { id: string; name: string; facultyCode?: string; designation?: string; dept?: string }[];
  allCourses: { code: string; title: string; deptCode?: string; batch?: string }[];
  availableBatches: string[];
  batchesWithSections?: BatchSectionInfo[];
  deptCode: string;
}

export const ExamCellPopover: React.FC<ExamCellPopoverProps> = ({
  activeEdit,
  onClose,
  onUpdateSlotField,
  allRooms,
  allTeachers,
  allCourses,
  availableBatches,
  batchesWithSections,
  deptCode,
}) => {
  if (!activeEdit) return null;

  const { slot, field, slotId } = activeEdit;

  // Local state for Course Edit
  const [courseSearchMode, setCourseSearchMode] = useState<'batch' | 'all'>('batch');
  const [courseSearchQuery, setCourseSearchQuery] = useState('');
  const [localCourseCode, setLocalCourseCode] = useState(slot.courseCode || '');
  const [localCourseTitle, setLocalCourseTitle] = useState(slot.courseTitle || '');

  // Local state for Room Edit
  const [localRoomCode, setLocalRoomCode] = useState(slot.roomCode || '');
  const [roomSearchQuery, setRoomSearchQuery] = useState('');

  // Local state for Invigilator Edit
  const [localInvigilator, setLocalInvigilator] = useState(slot.invigilator || '');
  const [localCoInvigilators, setLocalCoInvigilators] = useState(slot.coInvigilators || '');
  const [chiefSearchQuery, setChiefSearchQuery] = useState('');
  const [coSearchQuery, setCoSearchQuery] = useState('');

  // Local state for Batch Edit
  const [localBatch, setLocalBatch] = useState(slot.batch || '');
  const [localSection, setLocalSection] = useState(slot.section || '');

  // Dynamic Selected Batch & Sections from Backend DB / Store
  const selectedBatchInfo = useMemo(() => {
    if (!localBatch) return null;
    return batchesWithSections?.find(
      (b) => b.batchNumber.toLowerCase() === localBatch.trim().toLowerCase()
    );
  }, [localBatch, batchesWithSections]);

  const availableSectionsForBatch = useMemo(() => {
    if (selectedBatchInfo?.sections && selectedBatchInfo.sections.length > 0) {
      return selectedBatchInfo.sections;
    }
    return ['A', 'B'];
  }, [selectedBatchInfo]);

  // Local state for Student Count
  const [localStudentCount, setLocalStudentCount] = useState<number>(slot.studentCount || 35);

  // Batch-relevant courses
  const batchCourses = allCourses.filter((c) => {
    const matchDept = !c.deptCode || c.deptCode.toUpperCase() === deptCode.toUpperCase();
    const matchBatch = !c.batch || c.batch === slot.batch;
    return matchDept && matchBatch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border-2 border-slate-300 rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#8E040D] text-white uppercase tracking-wider">
              Quick Edit: {field}
            </span>
            <span className="text-xs font-mono font-bold text-slate-500">
              ({slot.timeSlot} • Batch {slot.batch})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── 1. COURSE CODE & TITLE POPOVER ────────────────────────────── */}
        {field === 'courseCode' && (
          <div className="space-y-3.5 text-xs">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-900 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#8E040D]" />
                <span>Search Department Courses</span>
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                {deptCode ? `${deptCode.toUpperCase()} & Common` : 'All Subjects'}
              </span>
            </div>

            {/* Search Box: By Subject Name or Code */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={courseSearchQuery}
                onChange={(e) => setCourseSearchQuery(e.target.value)}
                placeholder="Type subject name (e.g. Algorithm, OOP, Physics) or code (e.g. CSE-2201)..."
                className="w-full pl-9 pr-8 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:outline-none focus:border-[#8E040D] font-medium text-slate-900 shadow-2xs"
                autoFocus
              />
              {courseSearchQuery && (
                <button
                  type="button"
                  onClick={() => setCourseSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Search Results List: Filtered by course code or subject name */}
            {courseSearchQuery.trim() ? (
              <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 bg-white shadow-xs">
                {allCourses
                  .filter((c) => {
                    const q = courseSearchQuery.trim().toLowerCase();
                    const matchCode = (c.code || '').toLowerCase().includes(q);
                    const matchTitle = (c.title || '').toLowerCase().includes(q);
                    return matchCode || matchTitle;
                  })
                  .sort((a, b) => {
                    // Prioritize current department courses
                    const aDept = (!a.deptCode || a.deptCode.toUpperCase() === (deptCode || 'CSE').toUpperCase()) ? 1 : 0;
                    const bDept = (!b.deptCode || b.deptCode.toUpperCase() === (deptCode || 'CSE').toUpperCase()) ? 1 : 0;
                    return bDept - aDept;
                  })
                  .slice(0, 15)
                  .map((c) => {
                    const isSelected = localCourseCode.toUpperCase() === c.code.toUpperCase();
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          // AUTO FILL BOTH CODE AND TITLE
                          setLocalCourseCode(c.code.toUpperCase());
                          setLocalCourseTitle(c.title);
                          setCourseSearchQuery('');
                        }}
                        className={`w-full text-left px-3.5 py-2.5 hover:bg-red-50/70 flex items-center justify-between text-xs cursor-pointer transition-colors ${
                          isSelected ? 'bg-red-50 font-bold border-l-4 border-[#8E040D]' : ''
                        }`}
                      >
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-slate-900">{c.code}</span>
                            {c.deptCode && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-mono">
                                {c.deptCode}
                              </span>
                            )}
                          </div>
                          <span className="text-slate-700 font-medium mt-0.5 line-clamp-1">{c.title}</span>
                        </div>
                        <span className="text-[11px] font-bold text-[#8E040D] hover:underline flex-shrink-0 ml-2">
                          {isSelected ? '✓ Selected' : 'Select'}
                        </span>
                      </button>
                    );
                  })}

                {allCourses.filter((c) => {
                  const q = courseSearchQuery.trim().toLowerCase();
                  return (c.code || '').toLowerCase().includes(q) || (c.title || '').toLowerCase().includes(q);
                }).length === 0 && (
                  <div className="p-4 text-center text-xs text-slate-400 italic">
                    No course found matching "{courseSearchQuery}". You can enter the code and title manually below.
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[11px] text-slate-500 italic px-1">
                💡 Type any subject name or code above to auto-fill both <span className="font-bold text-slate-700">Course Code</span> and <span className="font-bold text-slate-700">Course Title</span>.
              </p>
            )}

            {/* Selected Active Preview Pill */}
            {localCourseCode && (
              <div className="p-2.5 bg-emerald-50/80 border border-emerald-200 rounded-lg flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <div>
                    <span className="font-mono font-black text-emerald-950">{localCourseCode}</span>
                    {localCourseTitle && (
                      <span className="ml-2 text-emerald-800 font-medium">— {localCourseTitle}</span>
                    )}
                  </div>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200 shadow-2xs">
                  Auto-populated
                </span>
              </div>
            )}

            {/* Direct Inputs (Auto-populated from click, or editable) */}
            <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-0.5">Course Code *</label>
                <input
                  type="text"
                  value={localCourseCode}
                  onChange={(e) => setLocalCourseCode(e.target.value.toUpperCase())}
                  placeholder="e.g. CSE-2201"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-mono font-bold uppercase text-slate-900 bg-white focus:outline-none focus:border-[#8E040D]"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] font-bold text-slate-700 mb-0.5">Course Title</label>
                <input
                  type="text"
                  value={localCourseTitle}
                  onChange={(e) => setLocalCourseTitle(e.target.value)}
                  placeholder="e.g. Algorithm"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-medium text-slate-900 bg-white focus:outline-none focus:border-[#8E040D]"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 border border-slate-300 rounded-lg text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateSlotField(slotId, {
                    courseCode: localCourseCode.trim().toUpperCase(),
                    courseTitle: localCourseTitle.trim() || localCourseCode.trim().toUpperCase(),
                  });
                  onClose();
                }}
                className="px-4 py-1.5 bg-[#8E040D] hover:bg-[#72030a] text-white rounded-lg font-bold shadow-xs cursor-pointer"
              >
                Apply Course
              </button>
            </div>
          </div>
        )}

        {/* ── 2. ROOM CODE POPOVER (REAL BACKEND DB) ───────────────────── */}
        {field === 'roomCode' && (
          <div className="space-y-3.5 text-xs">
            <div className="flex items-center justify-between pb-1 border-b border-slate-100">
              <label className="font-bold text-slate-900 flex items-center gap-1.5">
                <DoorOpen className="w-4 h-4 text-[#8E040D]" />
                <span>Select Exam Hall / Room (From DB)</span>
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                {allRooms.length} Rooms in DB
              </span>
            </div>

            {/* Room Search Box */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={roomSearchQuery}
                onChange={(e) => setRoomSearchQuery(e.target.value)}
                placeholder="Search room number, hall, or building (e.g. 1009, B Hall, Aud)..."
                className="w-full pl-8 pr-8 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-900 bg-white focus:outline-none focus:border-[#8E040D]"
                autoFocus
              />
              {roomSearchQuery && (
                <button
                  type="button"
                  onClick={() => setRoomSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Room List from Database (Visible immediately & filtered on search) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase">
                  {roomSearchQuery.trim() ? `Search Results (${roomSearchQuery})` : 'Available Exam Rooms (Click to Select)'}
                </span>
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                  Real DB
                </span>
              </div>

              <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg bg-white shadow-xs divide-y divide-slate-100">
                {allRooms
                  .filter((r) => {
                    const q = roomSearchQuery.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      r.code.toLowerCase().includes(q) ||
                      (r.title && r.title.toLowerCase().includes(q)) ||
                      (r.building && r.building.toLowerCase().includes(q))
                    );
                  })
                  .slice(0, 20)
                  .map((r) => {
                    const isSelected = localRoomCode.split(',').map((s) => s.trim().toLowerCase()).includes(r.code.toLowerCase());
                    return (
                      <div
                        key={r.code}
                        className={`w-full px-3 py-2 hover:bg-red-50/70 flex items-center justify-between text-xs transition-colors ${
                          isSelected ? 'bg-red-50 border-l-4 border-[#8E040D]' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setLocalRoomCode(r.code);
                            setRoomSearchQuery('');
                          }}
                          className="flex-1 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-slate-900 text-sm">{r.code}</span>
                            {r.building && (
                              <span className="text-[10px] text-slate-500 truncate max-w-[150px]">
                                {r.building}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400">
                            {r.capacity ? `Capacity: ${r.capacity} seats` : 'Exam Hall'}
                          </span>
                        </button>

                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          {isSelected ? (
                            <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" /> Selected
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setLocalRoomCode(r.code);
                                setRoomSearchQuery('');
                              }}
                              className="px-2.5 py-1 rounded bg-[#8E040D] hover:bg-[#72030a] text-white font-bold text-[11px] cursor-pointer"
                            >
                              Select
                            </button>
                          )}

                          {/* Append option for multi-room exams (e.g. 1009, 1010) */}
                          <button
                            type="button"
                            onClick={() => {
                              if (!localRoomCode.trim()) {
                                setLocalRoomCode(r.code);
                              } else if (!isSelected) {
                                setLocalRoomCode(`${localRoomCode}, ${r.code}`);
                              }
                            }}
                            className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] cursor-pointer"
                            title="Add as second room (e.g. 1009, 1010)"
                          >
                            + Add
                          </button>
                        </div>
                      </div>
                    );
                  })}

                {allRooms.filter((r) => {
                  const q = roomSearchQuery.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    r.code.toLowerCase().includes(q) ||
                    (r.title && r.title.toLowerCase().includes(q)) ||
                    (r.building && r.building.toLowerCase().includes(q))
                  );
                }).length === 0 && (
                  <div className="p-4 text-center text-xs text-slate-400 italic">
                    No room found matching "{roomSearchQuery}". You can enter custom room below.
                  </div>
                )}
              </div>
            </div>

            {/* Direct Input & Live Selection */}
            <div className="pt-2 border-t border-slate-100">
              <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center justify-between">
                <span>Assigned Room(s) *</span>
                {localRoomCode && (
                  <button
                    type="button"
                    onClick={() => setLocalRoomCode('')}
                    className="text-[10px] text-red-600 hover:underline cursor-pointer font-bold"
                  >
                    Clear Room
                  </button>
                )}
              </label>
              <input
                type="text"
                value={localRoomCode}
                onChange={(e) => setLocalRoomCode(e.target.value)}
                placeholder="e.g. 1009 or 1009, 1010 or B Hall Room-1"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#8E040D]"
              />
            </div>

            {/* Active Preview Pill */}
            {localRoomCode && (
              <div className="p-2.5 bg-emerald-50/80 border border-emerald-200 rounded-lg flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span className="font-mono font-bold text-emerald-950">
                    Room: {localRoomCode}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200 shadow-2xs">
                  Ready to Apply
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 border border-slate-300 rounded-lg text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateSlotField(slotId, { roomCode: localRoomCode.trim() });
                  onClose();
                }}
                className="px-4 py-1.5 bg-[#8E040D] hover:bg-[#72030a] text-white rounded-lg font-bold shadow-xs cursor-pointer"
              >
                Apply Room
              </button>
            </div>
          </div>
        )}

        {/* ── 3. INVIGILATOR POPOVER ────────────────────────────────────── */}
        {field === 'invigilator' && (
          <div className="space-y-4 text-xs">
            {/* Chief Invigilator */}
            <div>
              <label className="block font-bold text-slate-900 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-[#8E040D]" />
                  <span>Chief Invigilator *</span>
                </span>
                <span className="text-[10px] text-slate-400">Search to select</span>
              </label>

              <div className="relative">
                <input
                  type="text"
                  value={chiefSearchQuery || localInvigilator}
                  onChange={(e) => {
                    setChiefSearchQuery(e.target.value);
                    setLocalInvigilator(e.target.value);
                  }}
                  placeholder="Type teacher name to search (e.g. Md. Nazrul Islam)..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-900 bg-white focus:outline-none focus:border-[#8E040D]"
                />
                {chiefSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setChiefSearchQuery('')}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Suggestions: ONLY DISPLAYED WHEN SEARCHING */}
              {chiefSearchQuery.trim() && (
                <div className="mt-1.5 max-h-36 overflow-y-auto border border-slate-200 rounded-lg bg-white shadow-xs divide-y divide-slate-100">
                  {allTeachers
                    .filter((t) => t.name.toLowerCase().includes(chiefSearchQuery.trim().toLowerCase()))
                    .slice(0, 10)
                    .map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setLocalInvigilator(t.name);
                          setChiefSearchQuery('');
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-slate-100 flex items-center justify-between cursor-pointer transition-colors"
                      >
                        <span className="font-bold text-slate-900">{t.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{t.dept || 'Faculty'}</span>
                      </button>
                    ))}
                  {allTeachers.filter((t) => t.name.toLowerCase().includes(chiefSearchQuery.trim().toLowerCase())).length === 0 && (
                    <div className="p-3 text-center text-xs text-slate-400 italic">
                      No faculty found matching "{chiefSearchQuery}"
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Co-Invigilators in BOLD RED */}
            <div className="pt-3 border-t border-slate-200">
              <label className="block font-bold text-slate-900 mb-1 flex items-center justify-between">
                <span>
                  Co-Invigilator(s) <span className="text-[#cc0000] font-black">(Shown in Bold Red)</span>
                </span>
                <span className="text-[10px] text-slate-400">Search to add</span>
              </label>

              <div className="relative">
                <input
                  type="text"
                  value={coSearchQuery}
                  onChange={(e) => setCoSearchQuery(e.target.value)}
                  placeholder="Type teacher name to search and add co-invigilators..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-900 bg-white focus:outline-none focus:border-[#8E040D]"
                />
                {coSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setCoSearchQuery('')}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Suggestions: ONLY DISPLAYED WHEN SEARCHING */}
              {coSearchQuery.trim() && (
                <div className="mt-1.5 max-h-36 overflow-y-auto border border-slate-200 rounded-lg bg-white shadow-xs divide-y divide-slate-100">
                  {allTeachers
                    .filter((t) => t.name.toLowerCase().includes(coSearchQuery.trim().toLowerCase()))
                    .slice(0, 10)
                    .map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          if (!localCoInvigilators.trim()) {
                            setLocalCoInvigilators(t.name);
                          } else if (!localCoInvigilators.includes(t.name)) {
                            setLocalCoInvigilators(`${localCoInvigilators}, ${t.name}`);
                          }
                          setCoSearchQuery('');
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-red-50 flex items-center justify-between cursor-pointer transition-colors"
                      >
                        <span className="font-bold text-red-900">{t.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">Click to Add</span>
                      </button>
                    ))}
                  {allTeachers.filter((t) => t.name.toLowerCase().includes(coSearchQuery.trim().toLowerCase())).length === 0 && (
                    <div className="p-3 text-center text-xs text-slate-400 italic">
                      No faculty found matching "{coSearchQuery}"
                    </div>
                  )}
                </div>
              )}

              {/* Selected Co-Invigilators list (Removable chips) */}
              {localCoInvigilators && (
                <div className="mt-2 p-2 bg-red-50/70 border border-red-200 rounded-lg">
                  <span className="block text-[10px] font-bold text-red-700 uppercase mb-1">
                    Added Co-Invigilators:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {localCoInvigilators.split(',').map((name, idx) => {
                      const clean = name.trim();
                      if (!clean) return null;
                      return (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white border border-red-300 text-[#cc0000] font-black text-xs shadow-2xs"
                        >
                          <span>{clean}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const remaining = localCoInvigilators
                                .split(',')
                                .map((s) => s.trim())
                                .filter((s) => s !== clean)
                                .join(', ');
                              setLocalCoInvigilators(remaining);
                            }}
                            className="text-red-400 hover:text-red-700 font-black cursor-pointer text-[10px]"
                            title="Remove"
                          >
                            ✕
                          </button>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 border border-slate-300 rounded-lg text-slate-700 font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateSlotField(slotId, {
                    invigilator: localInvigilator.trim(),
                    coInvigilators: localCoInvigilators.trim(),
                  });
                  onClose();
                }}
                className="px-4 py-1.5 bg-[#8E040D] hover:bg-[#72030a] text-white rounded-lg font-bold"
              >
                Apply Invigilators
              </button>
            </div>
          </div>
        )}

        {/* ── 4. BATCH & SECTION POPOVER (REAL BACKEND DB) ─────────────── */}
        {field === 'batch' && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between pb-1 border-b border-slate-100">
              <label className="font-bold text-slate-900 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#8E040D]" />
                <span>Select Batch & Section</span>
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                {deptCode ? `${deptCode.toUpperCase()} Dept` : 'Department'}
              </span>
            </div>

            {/* 1. Batch Dropdown */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Batch *
              </label>
              <select
                value={localBatch}
                onChange={(e) => {
                  const newBatch = e.target.value;
                  setLocalBatch(newBatch);
                  // Find sections for newly selected batch from backend
                  const bData = batchesWithSections?.find(
                    (b) => b.batchNumber.toLowerCase() === newBatch.trim().toLowerCase()
                  );
                  const secs = bData?.sections && bData.sections.length > 0 ? bData.sections : ['A', 'B'];
                  if (!secs.includes(localSection)) {
                    setLocalSection(secs[0] || 'A');
                  }
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-slate-900 bg-white focus:outline-none focus:border-[#8E040D] cursor-pointer"
                autoFocus
              >
                <option value="">Select Batch...</option>
                {(batchesWithSections && batchesWithSections.length > 0
                  ? batchesWithSections
                  : availableBatches.map((b): BatchSectionInfo => ({ batchNumber: b, sections: ['A', 'B'] }))
                ).map((b) => {
                  const bNum = b.batchNumber;
                  const secs = b.sections;
                  const sCount = b.studentCount;
                  const secText = secs && secs.length > 0 ? ` [Sec: ${secs.join(', ')}]` : '';
                  const countText = sCount ? ` (${sCount} students)` : '';
                  return (
                    <option key={bNum} value={bNum}>
                      Batch {bNum}{secText}{countText}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* 2. Dynamic Section Selector from Backend DB */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-bold text-slate-700">
                  Section {localBatch ? `for Batch ${localBatch}` : ''} *
                </label>
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  DB Sections
                </span>
              </div>

              {localBatch ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {availableSectionsForBatch.map((sec) => {
                      const isSelected = localSection.toUpperCase() === sec.toUpperCase();
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setLocalSection(sec)}
                          className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                            isSelected
                              ? 'bg-[#8E040D] text-white border-[#8E040D] shadow-xs'
                              : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300 hover:border-slate-400'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                          <span>Section {sec}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Or Custom Section input */}
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[11px] text-slate-500 font-medium">Or custom section:</span>
                    <input
                      type="text"
                      value={localSection}
                      onChange={(e) => setLocalSection(e.target.value.toUpperCase())}
                      placeholder="e.g. A"
                      className="w-24 px-2.5 py-1 border border-slate-300 rounded font-bold text-center text-xs text-slate-900 bg-white focus:outline-none focus:border-[#8E040D]"
                    />
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-slate-50 border border-dashed border-slate-300 rounded-lg text-center text-slate-400 text-xs italic">
                  Select a Batch above to see its available sections from the database.
                </div>
              )}
            </div>

            {/* Selection Summary Pill */}
            {localBatch && (
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium">Selected for Slot:</span>
                <span className="font-mono font-bold text-slate-900 bg-white px-2.5 py-1 rounded border border-slate-300 shadow-2xs">
                  Batch {localBatch} — Section {localSection || 'A'}
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 border border-slate-300 rounded-lg text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!localBatch}
                onClick={() => {
                  onUpdateSlotField(slotId, {
                    batch: localBatch.trim(),
                    section: localSection.trim() || 'A',
                  });
                  onClose();
                }}
                className={`px-4 py-1.5 rounded-lg font-bold shadow-xs transition-all ${
                  localBatch
                    ? 'bg-[#8E040D] hover:bg-[#72030a] text-white cursor-pointer'
                    : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                }`}
              >
                Apply Batch & Section
              </button>
            </div>
          </div>
        )}

        {/* ── 5. STUDENT COUNT POPOVER ───────────────────────────────────── */}
        {field === 'studentCount' && (
          <div className="space-y-3.5 text-xs">
            <label className="font-bold text-slate-900 block">Number of Students</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLocalStudentCount((c) => Math.max(1, c - 5))}
                className="px-3 py-1.5 rounded-lg border border-slate-300 font-bold hover:bg-slate-100"
              >
                -5
              </button>
              <input
                type="number"
                min="1"
                value={localStudentCount}
                onChange={(e) => setLocalStudentCount(parseInt(e.target.value, 10) || 1)}
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg font-black text-center text-sm"
              />
              <button
                type="button"
                onClick={() => setLocalStudentCount((c) => c + 5)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 font-bold hover:bg-slate-100"
              >
                +5
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 border border-slate-300 rounded-lg text-slate-700 font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateSlotField(slotId, { studentCount: Number(localStudentCount) || 35 });
                  onClose();
                }}
                className="px-4 py-1.5 bg-[#8E040D] hover:bg-[#72030a] text-white rounded-lg font-bold"
              >
                Apply
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

