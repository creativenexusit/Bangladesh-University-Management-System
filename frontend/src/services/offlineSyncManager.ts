import { localDB } from './db';
import { store } from '../app/store';
import { apiSlice } from '../features/api/apiSlice';
import {
  setPendingCount,
  setSyncing,
  setSyncFailure,
  setSyncSuccess,
} from '../features/operations/attendance/offlineSyncSlice';

let initialized = false;

export async function refreshPendingCount(): Promise<number> {
  try {
    const count = await localDB.attendanceQueue.where('status').equals('PENDING').count();
    store.dispatch(setPendingCount(count));
    return count;
  } catch {
    return 0;
  }
}

export async function syncOfflineQueueNow(): Promise<void> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;

  try {
    const pending = await localDB.attendanceQueue.where('status').equals('PENDING').toArray();
    store.dispatch(setPendingCount(pending.length));

    if (pending.length === 0) {
      // Even when queue is empty, invalidate cached tags so fresh online data is fetched
      store.dispatch(apiSlice.util.invalidateTags(['Routine', 'Attendance', 'Examination']));
      return;
    }

    store.dispatch(setSyncing(true));
    const token = store.getState().auth?.token;

    if (!token) {
      store.dispatch(setSyncing(false));
      return;
    }

    for (const item of pending) {
      const res = await fetch('/api/attendance/sync-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(item),
      });

      if (!res.ok) {
        throw new Error(`Sync failed (${res.status})`);
      }

      await localDB.attendanceQueue.update(item.uuid, { status: 'SYNCED' });
    }

    store.dispatch(setPendingCount(0));
    store.dispatch(setSyncSuccess());
    store.dispatch(apiSlice.util.invalidateTags(['Routine', 'Attendance', 'Examination']));
  } catch (err: any) {
    store.dispatch(setSyncing(false));
    store.dispatch(setSyncFailure(err?.message || 'Offline sync failed'));
  }
}

export function initOfflineSyncManager(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  refreshPendingCount();

  window.addEventListener('online', () => {
    syncOfflineQueueNow();
  });

  if (navigator.onLine) {
    syncOfflineQueueNow();
  }
}

export async function cacheOfflineData(
  table: 'cachedRoutines' | 'cachedExamRoutines' | 'cachedAttendance',
  id: string,
  data: any
): Promise<void> {
  try {
    await localDB[table].put({ id, data, updatedAt: Date.now() });
  } catch {
    // Ignore storage quota errors
  }
}

export async function getOfflineData<T = any>(
  table: 'cachedRoutines' | 'cachedExamRoutines' | 'cachedAttendance',
  id: string
): Promise<T | null> {
  try {
    const record = await localDB[table].get(id);
    return record ? (record.data as T) : null;
  } catch {
    return null;
  }
}
