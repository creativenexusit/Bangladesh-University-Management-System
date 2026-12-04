import Dexie, { Table } from 'dexie';

export interface OfflineAttendanceRecord {
  uuid: string;
  courseAssignmentId: string;
  date: string;
  slot: string;
  topic?: string;
  absentStudentIds: string[];
  totalStudents: number;
  takenByTeacherId: string;
  status: 'PENDING' | 'SYNCED' | 'FAILED';
  errorMessage?: string;
  retryCount: number;
  createdAt: number;
}

export interface CachedRoutineRecord {
  id: string;
  data: any;
  updatedAt: number;
}

export interface CachedExamRoutineRecord {
  id: string;
  data: any;
  updatedAt: number;
}

export interface CachedAttendanceRecord {
  id: string;
  data: any;
  updatedAt: number;
}

export class DailyCampusDexieDB extends Dexie {
  attendanceQueue!: Table<OfflineAttendanceRecord, string>;
  cachedRoutines!: Table<CachedRoutineRecord, string>;
  cachedExamRoutines!: Table<CachedExamRoutineRecord, string>;
  cachedAttendance!: Table<CachedAttendanceRecord, string>;
  cachedCurriculum!: Table<any, string>;

  constructor() {
    super('DailyCampus_OfflineDB');
    this.version(1).stores({
      attendanceQueue: 'uuid, courseAssignmentId, status, createdAt',
      cachedRoutines: 'id, updatedAt',
      cachedCurriculum: 'departmentId, updatedAt',
    });
    this.version(2).stores({
      attendanceQueue: 'uuid, courseAssignmentId, status, createdAt',
      cachedRoutines: 'id, updatedAt',
      cachedExamRoutines: 'id, updatedAt',
      cachedAttendance: 'id, updatedAt',
      cachedCurriculum: 'departmentId, updatedAt',
    });
  }
}

export const localDB = new DailyCampusDexieDB();
export const offlineDB = localDB;
