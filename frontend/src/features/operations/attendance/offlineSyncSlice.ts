import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface OfflineSyncState {
  pendingCount: number;
  isSyncing: boolean;
  hasFailure: boolean;
  failureMessage: string | null;
  lastSyncTime: number | null;
}

const initialState: OfflineSyncState = {
  pendingCount: 0,
  isSyncing: false,
  hasFailure: false,
  failureMessage: null,
  lastSyncTime: null,
};

export const offlineSyncSlice = createSlice({
  name: 'offlineSync',
  initialState,
  reducers: {
    setPendingCount: (state, action: PayloadAction<number>) => {
      state.pendingCount = action.payload;
    },
    setSyncing: (state, action: PayloadAction<boolean>) => {
      state.isSyncing = action.payload;
    },
    setSyncFailure: (state, action: PayloadAction<string>) => {
      state.hasFailure = true;
      state.failureMessage = action.payload;
    },
    clearSyncFailure: (state) => {
      state.hasFailure = false;
      state.failureMessage = null;
    },
    setSyncSuccess: (state) => {
      state.hasFailure = false;
      state.failureMessage = null;
      state.isSyncing = false;
      state.lastSyncTime = Date.now();
    },
  },
});

export const {
  setPendingCount,
  setSyncing,
  setSyncFailure,
  clearSyncFailure,
  setSyncSuccess,
} = offlineSyncSlice.actions;

export default offlineSyncSlice.reducer;
