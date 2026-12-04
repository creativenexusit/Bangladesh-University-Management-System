import { ClassRoutineItem, TimeSlotConfig, TeacherFacultyItem } from '../../../features/admin/adminEntityStore';

export type RoutineViewMode = 'master' | 'batch' | 'teacher';

export interface RoutineRoomRow {
  sl: number;
  floor: 'Level-1' | 'Level-2' | 'Level-3' | string;
  roomCode: string;
  building?: string;
}

export interface ConflictWarnings {
  teacherConflict: string | null;
  roomConflict: string | null;
}

export interface RoutineSlotFormData {
  roomCode: string;
  slotId: string;
  dayOfWeek: ClassRoutineItem['dayOfWeek'];
  deptCode: string;
  batch: string;
  section: string;
  courseCode: string;
  courseTitle: string;
  teacherName: string;
  teacherCode: string;
  colorTag: string;
}

export type { ClassRoutineItem, TimeSlotConfig, TeacherFacultyItem };

