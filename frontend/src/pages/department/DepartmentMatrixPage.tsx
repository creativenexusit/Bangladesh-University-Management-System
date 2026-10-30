import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import {
  ClassRoutineItem,
  getAdminClassRoutines,
  saveAdminClassRoutine,
  deleteAdminClassRoutine,
  getAdminCourses,
  getAdminTeachers,
  getAdminRooms,
  getDepartmentBatches,
} from '../../features/admin/adminEntityStore';
import { DepartmentSwitcher, DEPARTMENTS_DATA } from './components/DepartmentSwitcher';
import { Plus, Search, Edit3, Trash2, X, AlertTriangle, Table, LayoutGrid } from 'lucide-react';

const DAYS: ClassRoutineItem['dayOfWeek'][] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
const TIME_SLOTS = [
  { start: '08:30 AM', end: '10:00 AM', label: '08:30 AM - 10:00 AM' },
  { start: '09:00 AM', end: '10:30 AM', label: '09:00 AM - 10:30 AM' },
  { start: '10:45 AM', end: '01:00 PM', label: '10:45 AM - 01:00 PM' },
  { start: '01:30 PM', end: '03:00 PM', label: '01:30 PM - 03:00 PM' },
  { start: '03:00 PM', end: '04:30 PM', label: '03:00 PM - 04:30 PM' },
];

export const DepartmentMatrixPage: React.FC = () => {
  const { deptmentshort, deptCode } = useParams<{ deptmentshort?: string; deptCode?: string }>();
  const normalizedDeptCode = (deptmentshort || deptCode || 'cse').toLowerCase();
  const currentDept = DEPARTMENTS_DATA[normalizedDeptCode] || DEPARTMENTS_DATA.cse;
  const activeDept = currentDept.shortName.toUpperCase();

  const [routines, setRoutines] = useState<ClassRoutineItem[]>([]);
  const [selectedDay, setSelectedDay] = useState<string>('ALL');
  const [selectedBatch, setSelectedBatch] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'matrix' | 'table'>('table');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<ClassRoutineItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);

  // Form State
  const [formDay, setFormDay] = useState<ClassRoutineItem['dayOfWeek']>('Sunday');
  const [formStartTime, setFormStartTime] = useState('09:00 AM');
  const [formEndTime, setFormEndTime] = useState('10:30 AM');
  const [formBatch, setFormBatch] = useState('56');
  const [formSection, setFormSection] = useState('A');
  const [formCourseCode, setFormCourseCode] = useState('');
  const [formCourseTitle, setFormCourseTitle] = useState('');
  const [formTeacherName, setFormTeacherName] = useState('');
  const [formRoomCode, setFormRoomCode] = useState('Room-101');

  const deptCourses = useMemo(
    () => getAdminCourses().filter(c => c.deptCode.toUpperCase() === activeDept),
    [activeDept]
  );
  const deptTeachers = useMemo(
    () => getAdminTeachers().filter(t => t.deptCode.toUpperCase() === activeDept),
    [activeDept]
  );
  const campusRooms = useMemo(() => getAdminRooms(), []);
  const batches = useMemo(() => getDepartmentBatches(activeDept), [activeDept]);

  const loadData = () => {
    setRoutines(getAdminClassRoutines());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('campus_admin_store_updated', handleUpdate);
    return () => window.removeEventListener('campus_admin_store_updated', handleUpdate);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredSlots = useMemo(() => {
    return routines.filter(r => {
      const matchesDept = r.deptCode.toUpperCase() === activeDept;
      const matchesDay = selectedDay === 'ALL' || r.dayOfWeek === selectedDay;
      const matchesBatch = selectedBatch === 'ALL' || r.batch === selectedBatch;
      const matchesSearch =
        searchQuery.trim() === '' ||
        r.courseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.courseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.teacherName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.roomCode.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesDept && matchesDay && matchesBatch && matchesSearch;
    });
  }, [routines, selectedDay, selectedBatch, searchQuery, activeDept]);

  const handleOpenCreateModal = (day?: ClassRoutineItem['dayOfWeek'], time?: { start: string; end: string }) => {
    setEditingSlot(null);
    setConflictWarning(null);
    setFormDay(day || 'Sunday');
    setFormStartTime(time?.start || '09:00 AM');
    setFormEndTime(time?.end || '10:30 AM');
    setFormBatch(batches[0]?.batchNumber || '56');
    setFormSection('A');

    const firstCourse = deptCourses[0];
    setFormCourseCode(firstCourse?.courseCode || `${activeDept}-311`);
    setFormCourseTitle(firstCourse?.title || 'Core Subject');

    const firstTeacher = deptTeachers[0];
    setFormTeacherName(firstTeacher?.name || 'Assigned Lecturer');

    setFormRoomCode(campusRooms[0]?.roomCode || 'Room-101');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (slot: ClassRoutineItem) => {
    setEditingSlot(slot);
    setConflictWarning(null);
    setFormDay(slot.dayOfWeek);
    setFormStartTime(slot.startTime);
    setFormEndTime(slot.endTime);
    setFormBatch(slot.batch);
    setFormSection(slot.section);
    setFormCourseCode(slot.courseCode);
    setFormCourseTitle(slot.courseTitle);
    setFormTeacherName(slot.teacherName);
    setFormRoomCode(slot.roomCode);
    setIsModalOpen(true);
  };

  const handleSelectCourse = (code: string) => {
    setFormCourseCode(code);
    const target = deptCourses.find(c => c.courseCode === code);
    if (target) setFormCourseTitle(target.title);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCourseCode.trim() || !formTeacherName.trim()) {
      alert('Please fill out Course and Teacher details.');
      return;
    }

    // Collision Detection
    const collision = routines.find(
      r =>
        (!editingSlot || r.id !== editingSlot.id) &&
        r.dayOfWeek === formDay &&
        r.startTime === formStartTime &&
        r.roomCode === formRoomCode
    );

    if (collision) {
      setConflictWarning(
        `Room Collision: ${formRoomCode} is already occupied on ${formDay} at ${formStartTime} by ${collision.courseCode} (Batch ${collision.batch}).`
      );
      return;
    }

    saveAdminClassRoutine({
      ...(editingSlot ? { id: editingSlot.id } : {}),
      deptCode: activeDept,
      department: currentDept.name,
      dayOfWeek: formDay,
      startTime: formStartTime,
      endTime: formEndTime,
      batch: formBatch.trim(),
      section: formSection.trim().toUpperCase(),
      courseCode: formCourseCode.trim().toUpperCase(),
      courseTitle: formCourseTitle.trim(),
      teacherName: formTeacherName.trim(),
      roomCode: formRoomCode.trim(),
    });

    setIsModalOpen(false);
    showToast(editingSlot ? 'Routine slot updated.' : 'New class routine slot assigned.');
  };

  const handleDelete = (id: string) => {
    deleteAdminClassRoutine(id);
    setDeleteConfirmId(null);
    showToast('Routine slot removed.');
  };

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-2 rounded text-xs font-semibold border border-slate-700">
          <span>{toastMessage}</span>
        </div>
      )}

      <DepartmentSwitcher
        currentDeptCode={currentDept.code}
        activeSubTab="routine-matrix"
      />

      {/* Top Header Matching Screenshot (| Title) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#990000] tracking-tight">
            {activeDept} Weekly Class Routine Matrix
          </h1>
          <div className="h-0.5 w-12 bg-[#990000] mt-1" />
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-white border border-slate-200 rounded p-0.5">
            <button
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 text-xs font-semibold rounded flex items-center gap-1.5 transition-colors ${
                viewMode === 'table' ? 'bg-[#990000] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Table View"
            >
              <Table className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              onClick={() => setViewMode('matrix')}
              className={`px-2.5 py-1 text-xs font-semibold rounded flex items-center gap-1.5 transition-colors ${
                viewMode === 'matrix' ? 'bg-[#990000] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Matrix View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Matrix</span>
            </button>
          </div>

          <button
            onClick={() => handleOpenCreateModal()}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded text-xs font-semibold transition-colors bg-[#990000] hover:bg-[#7a0000] text-white"
          >
            <Plus className="w-4 h-4" />
            <span>Add Class Slot</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded p-3 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by course, teacher, room, or batch..."
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded text-xs focus:outline-none focus:border-[#990000]"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={selectedBatch}
              onChange={e => setSelectedBatch(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded text-xs font-medium text-slate-700 focus:outline-none focus:border-[#990000]"
            >
              <option value="ALL">All Batches</option>
              {batches.map(b => (
                <option key={b.id} value={b.batchNumber}>
                  Batch {b.batchNumber}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setSelectedDay('ALL')}
                className={`px-2.5 py-1.5 rounded text-xs font-semibold transition-colors ${
                  selectedDay === 'ALL'
                    ? 'bg-[#990000] text-white'
                    : 'text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                All Days
              </button>
              {DAYS.map(day => (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`px-2.5 py-1.5 rounded text-xs font-semibold transition-colors ${
                    selectedDay === day
                      ? 'bg-[#990000] text-white'
                      : 'text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Routine Content */}
      {filteredSlots.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded p-12 text-center">
          <div className="text-base font-bold text-slate-800">No routine slots scheduled for {activeDept}</div>
          <div className="text-xs text-slate-500 mt-1">Assign weekly classroom slots using the button above.</div>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-white border border-slate-200 rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-semibold">
                  <th className="py-3 px-4">Day</th>
                  <th className="py-3 px-4">Time Slot</th>
                  <th className="py-3 px-4">Batch / Section</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Teacher</th>
                  <th className="py-3 px-4">Allocated Room</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSlots.map(slot => (
                  <tr key={slot.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900">{slot.dayOfWeek}</td>
                    <td className="py-3 px-4 font-mono font-bold text-[#990000]">
                      {slot.startTime} - {slot.endTime}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      Batch {slot.batch} (Sec {slot.section})
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-slate-900">{slot.courseCode}</span>
                      <div className="text-slate-600">{slot.courseTitle}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{slot.teacherName}</div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">{slot.roomCode}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEditModal(slot)}
                          className="p-1.5 rounded text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                          title="Edit Slot"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(slot.id)}
                          className="p-1.5 rounded text-slate-400 hover:text-red-700 hover:bg-red-50"
                          title="Delete Slot"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Matrix Grid View */
        <div className="space-y-4">
          {(selectedDay === 'ALL' ? DAYS : [selectedDay as any]).map(day => {
            const daySlots = filteredSlots.filter(s => s.dayOfWeek === day);

            return (
              <div key={day} className="bg-white border border-slate-200 rounded overflow-hidden">
                <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900">{day}</h3>
                  <button
                    onClick={() => handleOpenCreateModal(day)}
                    className="text-xs text-[#990000] font-bold hover:underline"
                  >
                    + Add Slot for {day}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                  {TIME_SLOTS.map(t => {
                    const matched = daySlots.filter(
                      s => s.startTime === t.start || (s.startTime >= t.start && s.startTime < t.end)
                    );

                    return (
                      <div key={t.start} className="p-3 min-h-[120px] flex flex-col justify-between">
                        <div className="text-[11px] font-mono font-bold text-slate-500 pb-2 border-b border-slate-100">
                          {t.label}
                        </div>

                        <div className="py-2 space-y-2 flex-1">
                          {matched.length === 0 ? (
                            <div className="text-[11px] text-slate-400 italic pt-2">No class</div>
                          ) : (
                            matched.map(slot => (
                              <div
                                key={slot.id}
                                className="bg-slate-50 border border-slate-200 border-l-3 border-l-[#990000] p-2 rounded text-xs"
                              >
                                <div className="font-mono font-bold text-[#990000]">{slot.courseCode}</div>
                                <div className="font-semibold text-slate-900 truncate">{slot.courseTitle}</div>
                                <div className="text-slate-600 mt-1">
                                  B{slot.batch} ({slot.section}) • {slot.roomCode}
                                </div>
                                <div className="text-slate-500 text-[11px] truncate">{slot.teacherName}</div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white border border-slate-200 rounded p-6 max-w-sm w-full">
            <h3 className="text-base font-bold text-slate-900">Remove Class Routine Slot?</h3>
            <div className="text-xs text-slate-600 mt-2">
              Are you sure you want to remove this weekly class routine slot?
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3 py-1.5 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-3 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white border border-slate-200 rounded max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">
                {editingSlot ? 'Edit Class Routine Slot' : 'Add Class Routine Slot'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {conflictWarning && (
              <div className="p-3 mt-3 bg-red-50 border border-red-200 rounded text-xs text-red-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{conflictWarning}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Day of Week *</label>
                  <select
                    value={formDay}
                    onChange={e => setFormDay(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                  >
                    {DAYS.map(d => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Start Time *</label>
                  <select
                    value={formStartTime}
                    onChange={e => {
                      setFormStartTime(e.target.value);
                      const matching = TIME_SLOTS.find(t => t.start === e.target.value);
                      if (matching) setFormEndTime(matching.end);
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                  >
                    {TIME_SLOTS.map(t => (
                      <option key={t.start} value={t.start}>
                        {t.start}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">End Time</label>
                  <input
                    type="text"
                    readOnly
                    value={formEndTime}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded text-slate-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Batch</label>
                  <select
                    value={formBatch}
                    onChange={e => setFormBatch(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                  >
                    {batches.map(b => (
                      <option key={b.id} value={b.batchNumber}>
                        Batch {b.batchNumber}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Section</label>
                  <input
                    type="text"
                    required
                    value={formSection}
                    onChange={e => setFormSection(e.target.value)}
                    placeholder="e.g. A"
                    className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Course *</label>
                <select
                  value={formCourseCode}
                  onChange={e => handleSelectCourse(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                >
                  {deptCourses.map(c => (
                    <option key={c.id} value={c.courseCode}>
                      {c.courseCode} - {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assign Teacher *</label>
                <select
                  value={formTeacherName}
                  onChange={e => setFormTeacherName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                >
                  {deptTeachers.map(t => (
                    <option key={t.id} value={t.name}>
                      {t.name} ({t.facultyCode}) - {t.designation}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Allocated Room / Lab *</label>
                <select
                  value={formRoomCode}
                  onChange={e => setFormRoomCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                >
                  {campusRooms.map(r => (
                    <option key={r.id} value={r.roomCode}>
                      {r.roomCode} - {r.title} ({r.building}, {r.capacity} seats)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold"
                >
                  {editingSlot ? 'Save Changes' : 'Schedule Slot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentMatrixPage;
