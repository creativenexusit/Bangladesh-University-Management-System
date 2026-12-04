import React, { useState, useEffect, useMemo } from 'react';
import {
  ClassRoutineItem,
  getAdminClassRoutines,
  saveAdminClassRoutine,
  deleteAdminClassRoutine,
  resetAdminClassRoutinesToDefault,
  getAdminRooms,
  getAdminDepartments,
  getAdminTeachers,
  getAdminCourses,
  getAdminTimeSlots,
  updateAdminTimeSlot,
  TimeSlotConfig,
  TeacherFacultyItem,
} from '../../../features/admin/adminEntityStore';
import { useAppSelector } from '../../../app/hooks';
import {
  useGetAllRoutinesQuery,
  useGetDepartmentSpreadsheetQuery,
  useUpsertClassSlotMutation,
  useDeleteClassSlotMutation,
} from '../../../features/routine/routineApi';

import { RoutineRoomRow, RoutineViewMode, ConflictWarnings } from './types';
import { DEFAULT_SHEET_ROOMS, DEPARTMENT_COLORS, norm, getSlotIdForRoutine } from './constants';
import { exportMasterCSV } from './utils';

import { RoutineHeader } from './components/RoutineHeader';
import { MasterSpreadsheetView } from './components/MasterSpreadsheetView';
import { BatchRoutineView } from './components/BatchRoutineView';
import { TeacherRoutineView } from './components/TeacherRoutineView';
import { RoutineSlotModal } from './components/RoutineSlotModal';
import { TimeSlotEditModal } from './components/TimeSlotEditModal';
import { SemesterManageModal } from './components/SemesterManageModal';

export const ClassRoutineContainer: React.FC = () => {
  const [routines, setRoutines] = useState<ClassRoutineItem[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlotConfig[]>([]);
  const [selectedDay, setSelectedDay] = useState<string>('Sunday');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('ALL');

  // Semester Management State (Bi vs Tri & Custom Name)
  const [semesterSystem, setSemesterSystem] = useState<'tri' | 'bi'>(() => {
    try {
      const saved = localStorage.getItem('dailycampus_semester_system');
      if (saved === 'tri' || saved === 'bi') return saved;
    } catch {}
    return 'tri';
  });

  const [activeSemester, setActiveSemester] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('dailycampus_active_semester');
      if (saved && saved.trim()) return saved.trim();
    } catch {}
    return 'Summer - 2026';
  });

  const [isSemesterModalOpen, setIsSemesterModalOpen] = useState(false);
  const [customSemesterInput, setCustomSemesterInput] = useState('Summer - 2026');

  // Navigation View: 'master' | 'batch' | 'teacher'
  const [activeView, setActiveView] = useState<RoutineViewMode>('master');
  const [selectedBatchDept, setSelectedBatchDept] = useState<string>('CSE');
  const [selectedBatch, setSelectedBatch] = useState<string>('45');
  const [selectedBatchSection, setSelectedBatchSection] = useState<string>('A');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('AW');

  // Routine Slot Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ClassRoutineItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form State
  const [formRoomCode, setFormRoomCode] = useState('1001 CSE');
  const [isRoomChangeOpen, setIsRoomChangeOpen] = useState(false);
  const [formSlotId, setFormSlotId] = useState('slot_1');
  const [formDayOfWeek, setFormDayOfWeek] = useState<ClassRoutineItem['dayOfWeek']>('Sunday');
  const [formDeptCode, setFormDeptCode] = useState('CSE');
  const [formBatch, setFormBatch] = useState('75');
  const [formSection, setFormSection] = useState('A');
  const [formCourseCode, setFormCourseCode] = useState('CSE-1204');
  const [formCourseTitle, setFormCourseTitle] = useState('Structured Programming Language');
  const [formTeacherName, setFormTeacherName] = useState('Prof. Anisul Wahed');
  const [formTeacherCode, setFormTeacherCode] = useState('AW');
  const [formColorTag, setFormColorTag] = useState('#00E676');

  // Teacher Search State inside Modal
  const [teacherSearchQuery, setTeacherSearchQuery] = useState('');
  const [isTeacherDropdownOpen, setIsTeacherDropdownOpen] = useState(false);

  // Time Slot Editing Modal State
  const [editingSlot, setEditingSlot] = useState<TimeSlotConfig | null>(null);
  const [slotLabelInput, setSlotLabelInput] = useState('');
  const [slotStartTimeInput, setSlotStartTimeInput] = useState('');
  const [slotEndTimeInput, setSlotEndTimeInput] = useState('');
  const [slotPeriodInput, setSlotPeriodInput] = useState<'Morning' | 'Afternoon' | 'Evening'>('Morning');

  // Data Stores
  const campusRooms = getAdminRooms();
  const campusDepts = getAdminDepartments();
  const campusTeachers = getAdminTeachers();
  const campusCourses = getAdminCourses();

  // Live Backend Routine Sync API
  const { data: apiRoutineData, refetch: refetchRoutines } = useGetAllRoutinesQuery();
  const [upsertClassSlot] = useUpsertClassSlotMutation();
  const [deleteClassSlot] = useDeleteClassSlotMutation();

  const loadData = () => {
    setRoutines(getAdminClassRoutines());
    setTimeSlots(getAdminTimeSlots());
  };

  // Sync MongoDB routines to local state when backend data arrives
  useEffect(() => {
    if (apiRoutineData?.routines && Array.isArray(apiRoutineData.routines)) {
      const backendItems: ClassRoutineItem[] = apiRoutineData.routines.map((slot: any) => ({
        id: slot._id || slot.id || `rtn_${Date.now()}`,
        deptCode: (slot.deptCode || 'CSE').toUpperCase(),
        department: slot.departmentName || slot.department || `${slot.deptCode || 'CSE'} Department`,
        batch: (slot.batch || slot.batchId?.batchCode || '65').toString(),
        section: (slot.section || 'A').toUpperCase(),
        courseCode: (slot.courseCode || slot.courseAssignmentId?.courseId?.code || 'CLASS').toUpperCase(),
        courseTitle: slot.courseTitle || slot.courseAssignmentId?.courseId?.title || slot.courseCode || 'Course',
        teacherName: slot.teacherName || slot.courseAssignmentId?.teacherId?.userId?.name || 'Faculty',
        teacherCode: (slot.teacherCode || slot.courseAssignmentId?.teacherId?.initials || '').toUpperCase(),
        roomCode: slot.roomCode || slot.roomId?.roomNumber || 'Room TBA',
        floor: slot.floor || 'Level-1',
        dayOfWeek: slot.dayOfWeek || 'Sunday',
        startTime: slot.startTime,
        endTime: slot.endTime,
        slotId: slot.slotId,
        colorTag: slot.colorTag || '#00E676',
      }));

      if (backendItems.length > 0) {
        localStorage.setItem('campus_admin_class_routine', JSON.stringify(backendItems));
        setRoutines(backendItems);
      }
    }
  }, [apiRoutineData]);

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('campus_admin_store_updated', handleUpdate);
    return () => window.removeEventListener('campus_admin_store_updated', handleUpdate);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  // Compile full set of spreadsheet rooms: preset rows + campus rooms
  const allSheetRooms = useMemo<RoutineRoomRow[]>(() => {
    const list = [...DEFAULT_SHEET_ROOMS];
    const existingNorms = new Set(list.map(r => norm(r.roomCode)));

    let extraIndex = list.length + 1;
    campusRooms.forEach(cr => {
      if (!existingNorms.has(norm(cr.roomCode))) {
        list.push({
          sl: extraIndex++,
          floor: cr.floor ? `Level-${cr.floor}` : 'Level-1',
          roomCode: cr.roomCode,
          building: cr.building,
        });
        existingNorms.add(norm(cr.roomCode));
      }
    });

    return list;
  }, [campusRooms]);

  // Compute floor spans for merged Floor column headers
  const floorRowSpans = useMemo(() => {
    const spans: { [index: number]: number } = {};
    let currentIndex = 0;

    while (currentIndex < allSheetRooms.length) {
      const currentFloor = allSheetRooms[currentIndex].floor;
      let count = 1;
      while (
        currentIndex + count < allSheetRooms.length &&
        allSheetRooms[currentIndex + count].floor === currentFloor
      ) {
        count++;
      }
      spans[currentIndex] = count;
      currentIndex += count;
    }
    return spans;
  }, [allSheetRooms]);

  // Routines filtered for the active day tab
  const dayRoutines = useMemo(() => {
    return routines.filter(r => r.dayOfWeek.toLowerCase() === selectedDay.toLowerCase());
  }, [routines, selectedDay]);

  // Fast cell lookup map: key = `${norm(roomCode)}_${slotId}`
  const routineCellMap = useMemo(() => {
    const map = new Map<string, ClassRoutineItem>();
    dayRoutines.forEach(r => {
      const slot = getSlotIdForRoutine(r);
      const key = `${norm(r.roomCode)}_${slot}`;
      map.set(key, r);
    });
    return map;
  }, [dayRoutines]);

  // Distinct list of batches
  const allBatches = useMemo(() => {
    const set = new Set<string>();
    routines.forEach(r => {
      if (r.batch) set.add(r.batch.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [routines]);

  // Distinct list of teachers across all routines
  const allTeachersInRoutine = useMemo(() => {
    const map = new Map<string, { name: string; code: string; dept: string }>();
    routines.forEach(r => {
      const key = r.teacherCode || r.teacherName;
      if (!map.has(key)) {
        map.set(key, {
          name: r.teacherName,
          code: r.teacherCode || '',
          dept: r.deptCode,
        });
      }
    });
    return Array.from(map.entries()).map(([key, val]) => ({
      id: key,
      ...val,
    }));
  }, [routines]);

  // Teachers filtered by search inside modal
  const filteredTeachersForModal = useMemo(() => {
    if (!teacherSearchQuery.trim()) return campusTeachers;
    const q = teacherSearchQuery.toLowerCase();
    return campusTeachers.filter(t => {
      const initials = (t.name.match(/\b(\w)/g) || []).join('').toUpperCase();
      return (
        t.name.toLowerCase().includes(q) ||
        t.facultyCode.toLowerCase().includes(q) ||
        t.deptCode.toLowerCase().includes(q) ||
        initials.toLowerCase().includes(q)
      );
    });
  }, [campusTeachers, teacherSearchQuery]);

  // Conflict Detection
  const conflictWarnings = useMemo<ConflictWarnings>(() => {
    if (!isModalOpen) return { teacherConflict: null, roomConflict: null };

    const activeSlotObj = timeSlots.find(s => s.id === formSlotId);
    const timeLabel = activeSlotObj ? activeSlotObj.label : formSlotId;

    // 1. Teacher double-booking check
    const teacherConflict = routines.find(r => {
      if (editingItem && r.id === editingItem.id) return false;
      if (r.dayOfWeek !== formDayOfWeek) return false;
      const sId = getSlotIdForRoutine(r);
      if (sId !== formSlotId) return false;

      const sameName = norm(r.teacherName) === norm(formTeacherName) && formTeacherName.trim() !== '';
      const sameCode =
        formTeacherCode.trim() !== '' &&
        r.teacherCode &&
        norm(r.teacherCode) === norm(formTeacherCode);

      return (sameName || sameCode) && norm(r.roomCode) !== norm(formRoomCode);
    });

    // 2. Room double-booking check
    const roomConflict = routines.find(r => {
      if (editingItem && r.id === editingItem.id) return false;
      if (r.dayOfWeek !== formDayOfWeek) return false;
      const sId = getSlotIdForRoutine(r);
      return sId === formSlotId && norm(r.roomCode) === norm(formRoomCode);
    });

    return {
      teacherConflict: teacherConflict
        ? `${formTeacherName || formTeacherCode} is already scheduled in ${teacherConflict.roomCode} during ${timeLabel} on ${formDayOfWeek}`
        : null,
      roomConflict: roomConflict
        ? `Room ${formRoomCode} is already booked for ${roomConflict.courseCode} (${roomConflict.batch}${roomConflict.section ? ` Sec ${roomConflict.section}` : ''}) in this slot`
        : null,
    };
  }, [
    isModalOpen,
    routines,
    timeSlots,
    editingItem,
    formDayOfWeek,
    formSlotId,
    formTeacherName,
    formTeacherCode,
    formRoomCode,
  ]);

  // Open modal when user clicks ANY cell in the spreadsheet
  const handleCellClick = (roomCode: string, slotId: string, existingItem?: ClassRoutineItem) => {
    setIsRoomChangeOpen(false);
    if (existingItem) {
      setEditingItem(existingItem);
      setFormRoomCode(existingItem.roomCode);
      setFormSlotId(slotId);
      setFormDayOfWeek(existingItem.dayOfWeek);
      setFormDeptCode(existingItem.deptCode);
      setFormBatch(existingItem.batch);
      setFormSection(existingItem.section);
      setFormCourseCode(existingItem.courseCode);
      setFormCourseTitle(existingItem.courseTitle);
      setFormTeacherName(existingItem.teacherName);
      setFormTeacherCode(existingItem.teacherCode || (existingItem.teacherName.match(/\b(\w)/g) || []).join(''));
      setFormColorTag(
        existingItem.colorTag ||
        DEPARTMENT_COLORS[existingItem.deptCode]?.bg ||
        '#00E676'
      );
    } else {
      setEditingItem(null);
      setFormRoomCode(roomCode);
      setFormSlotId(slotId);
      setFormDayOfWeek(selectedDay as ClassRoutineItem['dayOfWeek']);

      let defaultDept = 'CSE';
      if (roomCode.includes('BUS')) defaultDept = 'BBA';
      else if (roomCode.includes('EEE')) defaultDept = 'EEE';
      else if (roomCode.includes('P.Lab') || roomCode === '1006') defaultDept = 'PHARMACY';
      else if (roomCode.includes('201') || roomCode.includes('Moot')) defaultDept = 'LAW';
      else if (['202', '203', '204', '106'].includes(roomCode)) defaultDept = 'ENG';

      setFormDeptCode(defaultDept);
      setFormBatch('65');
      setFormSection('A');
      setFormCourseCode('');
      setFormCourseTitle('');
      setFormTeacherName('');
      setFormTeacherCode('');
      setFormColorTag(DEPARTMENT_COLORS[defaultDept]?.bg || '#00E676');
    }

    setTeacherSearchQuery('');
    setIsTeacherDropdownOpen(false);
    setIsModalOpen(true);
  };

  const handleOpenAddRoutine = () => {
    handleCellClick('1001 CSE', 'slot_1');
  };

  const handleSelectTeacher = (teacher: TeacherFacultyItem) => {
    setFormTeacherName(teacher.name);
    const initials = (teacher.name.replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Engr\.)\s*/i, '').match(/\b(\w)/g) || []).join('').toUpperCase();
    setFormTeacherCode(initials || teacher.facultyCode.replace('FAC-', ''));
    if (teacher.deptCode && DEPARTMENT_COLORS[teacher.deptCode]) {
      setFormDeptCode(teacher.deptCode);
      setFormColorTag(DEPARTMENT_COLORS[teacher.deptCode].bg);
    }
    setIsTeacherDropdownOpen(false);
  };

  const handleSubmitRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCourseCode.trim() || !formTeacherName.trim()) {
      alert('Please fill out Course Code and Teacher Name.');
      return;
    }

    const slotObj = timeSlots.find(s => s.id === formSlotId) || timeSlots[0];
    const deptObj = campusDepts.find(d => d.code === formDeptCode);
    const departmentName = deptObj ? deptObj.name : formDeptCode;

    const matchedRoom = allSheetRooms.find(r => norm(r.roomCode) === norm(formRoomCode));
    const floor = matchedRoom ? matchedRoom.floor : 'Level-1';

    const payload = {
      ...(editingItem && !editingItem.id.startsWith('rtn_') ? { routineId: editingItem.id, id: editingItem.id } : {}),
      deptCode: formDeptCode.toUpperCase(),
      department: departmentName,
      batch: formBatch.trim(),
      section: formSection.trim().toUpperCase(),
      courseCode: formCourseCode.trim().toUpperCase(),
      courseTitle: formCourseTitle.trim() || formCourseCode.trim(),
      teacherName: formTeacherName.trim(),
      teacherCode: formTeacherCode.trim().toUpperCase(),
      roomCode: formRoomCode.trim(),
      floor,
      dayOfWeek: formDayOfWeek,
      startTime: slotObj.startTime,
      endTime: slotObj.endTime,
      slotId: formSlotId,
      colorTag: formColorTag,
    };

    // 1. Immediately save locally for instant responsiveness
    const savedLocal = saveAdminClassRoutine({
      ...(editingItem ? { id: editingItem.id } : {}),
      ...payload,
    });

    // 2. Persist to MongoDB backend in real-time
    try {
      const res = await upsertClassSlot(payload).unwrap();
      if (res?.routine?._id) {
        saveAdminClassRoutine({
          ...savedLocal,
          id: res.routine._id,
        });
      }
      refetchRoutines();
    } catch (err) {
      console.warn('Backend routine sync note:', err);
    }

    setIsModalOpen(false);
    showToast(editingItem ? 'Routine box updated successfully.' : 'Class assigned to routine grid!');
  };

  const handleDeleteRoutine = async (id: string) => {
    deleteAdminClassRoutine(id);
    setDeleteConfirmId(null);
    setIsModalOpen(false);
    showToast('Routine box cleared.');

    try {
      if (!id.startsWith('rtn_')) {
        await deleteClassSlot(id).unwrap();
      }
      refetchRoutines();
    } catch (err) {
      console.warn('Backend delete sync note:', err);
    }
  };

  // Clear all routines (clean slate without demo data)
  const handleClearAllRoutines = () => {
    if (window.confirm('Are you sure you want to clear all class routines?')) {
      resetAdminClassRoutinesToDefault();
      showToast('All routine items cleared.');
    }
  };

  const handleOpenEditSlot = (slot: TimeSlotConfig) => {
    setEditingSlot(slot);
    setSlotLabelInput(slot.label);
    setSlotStartTimeInput(slot.startTime);
    setSlotEndTimeInput(slot.endTime);
    setSlotPeriodInput(slot.period);
  };

  const handleSaveSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot) return;

    updateAdminTimeSlot(editingSlot.id, {
      label: slotLabelInput.trim(),
      startTime: slotStartTimeInput.trim(),
      endTime: slotEndTimeInput.trim(),
      period: slotPeriodInput,
    });

    setEditingSlot(null);
    showToast(`Time slot ${editingSlot.id} updated! All classes automatically updated.`);
  };

  const handleExportCSV = () => {
    exportMasterCSV(activeSemester, selectedDay, timeSlots, allSheetRooms, routineCellMap);
  };

  const handleApplySemester = (val: string) => {
    const trimmed = val.trim();
    if (trimmed) {
      setActiveSemester(trimmed);
      try {
        localStorage.setItem('dailycampus_active_semester', trimmed);
      } catch {}
      showToast(`Active semester set to: ${trimmed}`);
    }
    setIsSemesterModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded shadow-lg text-xs font-semibold border border-slate-700 animate-in fade-in slide-in-from-top-2">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Bar */}
      <RoutineHeader
        activeView={activeView}
        setActiveView={setActiveView}
        activeSemester={activeSemester}
        onOpenSemesterModal={() => {
          setCustomSemesterInput(activeSemester);
          setIsSemesterModalOpen(true);
        }}
        selectedBatch={selectedBatch}
        selectedTeacherId={selectedTeacherId}
        allBatches={allBatches}
        allTeachersCount={allTeachersInRoutine.length}
        onOpenAddClass={handleOpenAddRoutine}
        onExportCSV={handleExportCSV}
        onPrint={() => window.print()}
        onClearAll={handleClearAllRoutines}
        totalClassesCount={routines.length}
      />

      {/* Master Spreadsheet View */}
      {activeView === 'master' && (
        <MasterSpreadsheetView
          selectedDay={selectedDay}
          setSelectedDay={setSelectedDay}
          selectedDeptFilter={selectedDeptFilter}
          setSelectedDeptFilter={setSelectedDeptFilter}
          activeSemester={activeSemester}
          onOpenSemesterModal={() => {
            setCustomSemesterInput(activeSemester);
            setIsSemesterModalOpen(true);
          }}
          allSheetRooms={allSheetRooms}
          floorRowSpans={floorRowSpans}
          timeSlots={timeSlots}
          dayRoutines={dayRoutines}
          routineCellMap={routineCellMap}
          onCellClick={handleCellClick}
          onOpenEditSlot={handleOpenEditSlot}
        />
      )}

      {/* Batch Routine View */}
      {activeView === 'batch' && (
        <BatchRoutineView
          selectedBatchDept={selectedBatchDept}
          setSelectedBatchDept={setSelectedBatchDept}
          selectedBatch={selectedBatch}
          setSelectedBatch={setSelectedBatch}
          selectedBatchSection={selectedBatchSection}
          setSelectedBatchSection={setSelectedBatchSection}
          activeSemester={activeSemester}
          allBatches={allBatches}
          routines={routines}
          onNotify={showToast}
        />
      )}

      {/* Teacher Routine View */}
      {activeView === 'teacher' && (
        <TeacherRoutineView
          selectedTeacherId={selectedTeacherId}
          setSelectedTeacherId={setSelectedTeacherId}
          activeSemester={activeSemester}
          campusTeachers={campusTeachers}
          allTeachersInRoutine={allTeachersInRoutine}
          routines={routines}
          onNotify={showToast}
        />
      )}

      {/* Routine Slot Add/Edit Modal */}
      <RoutineSlotModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingItem={editingItem}
        formRoomCode={formRoomCode}
        formSlotId={formSlotId}
        formDayOfWeek={formDayOfWeek}
        formDeptCode={formDeptCode}
        setFormDeptCode={setFormDeptCode}
        formBatch={formBatch}
        setFormBatch={setFormBatch}
        formSection={formSection}
        setFormSection={setFormSection}
        formCourseCode={formCourseCode}
        setFormCourseCode={setFormCourseCode}
        formCourseTitle={formCourseTitle}
        setFormCourseTitle={setFormCourseTitle}
        formTeacherName={formTeacherName}
        setFormTeacherName={setFormTeacherName}
        formTeacherCode={formTeacherCode}
        setFormTeacherCode={setFormTeacherCode}
        formColorTag={formColorTag}
        setFormColorTag={setFormColorTag}
        teacherSearchQuery={teacherSearchQuery}
        setTeacherSearchQuery={setTeacherSearchQuery}
        isTeacherDropdownOpen={isTeacherDropdownOpen}
        setIsTeacherDropdownOpen={setIsTeacherDropdownOpen}
        filteredTeachersForModal={filteredTeachersForModal}
        conflictWarnings={conflictWarnings}
        timeSlots={timeSlots}
        campusDepts={campusDepts}
        onSelectTeacher={handleSelectTeacher}
        onSubmit={handleSubmitRoutine}
        onDelete={handleDeleteRoutine}
        deleteConfirmId={deleteConfirmId}
        setDeleteConfirmId={setDeleteConfirmId}
      />

      {/* Time Slot Header Edit Modal */}
      <TimeSlotEditModal
        editingSlot={editingSlot}
        onClose={() => setEditingSlot(null)}
        slotLabelInput={slotLabelInput}
        setSlotLabelInput={setSlotLabelInput}
        slotStartTimeInput={slotStartTimeInput}
        setSlotStartTimeInput={setSlotStartTimeInput}
        slotEndTimeInput={slotEndTimeInput}
        setSlotEndTimeInput={setSlotEndTimeInput}
        slotPeriodInput={slotPeriodInput}
        setSlotPeriodInput={setSlotPeriodInput}
        onSaveSlot={handleSaveSlot}
      />

      {/* Semester Management Modal */}
      <SemesterManageModal
        isOpen={isSemesterModalOpen}
        onClose={() => setIsSemesterModalOpen(false)}
        semesterSystem={semesterSystem}
        setSemesterSystem={setSemesterSystem}
        customSemesterInput={customSemesterInput}
        setCustomSemesterInput={setCustomSemesterInput}
        onApplySemester={handleApplySemester}
      />
    </div>
  );
};

