import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface UserState {
  _id: string;
  name: string;
  email: string;
  role: 'CENTRAL_ADMIN' | 'DEPT_ADMIN' | 'TEACHER' | 'STUDENT';
  departmentRole?: 'HEAD' | 'COORDINATOR' | 'NONE';
  departmentId?: string | null;
  departmentCode?: string;
  isFirstLogin?: boolean;
}

export interface AuthState {
  user: UserState | null;
  profile: any | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

const savedAuth = localStorage.getItem('dailycampus_auth');
let initialAuth: AuthState = {
  user: null,
  profile: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
};

if (savedAuth) {
  try {
    initialAuth = JSON.parse(savedAuth);
  } catch (e) {
    localStorage.removeItem('dailycampus_auth');
  }
}

export const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuth,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: UserState; profile?: any; tokens: { accessToken: string; refreshToken: string } }>
    ) => {
      state.user = action.payload.user;
      state.profile = action.payload.profile || null;
      state.token = action.payload.tokens.accessToken;
      state.refreshToken = action.payload.tokens.refreshToken;
      state.isAuthenticated = true;
      localStorage.setItem('dailycampus_auth', JSON.stringify(state));
    },
    updateProfile: (state, action: PayloadAction<any>) => {
      state.profile = action.payload;
      localStorage.setItem('dailycampus_auth', JSON.stringify(state));
    },
    updateUser: (state, action: PayloadAction<Partial<UserState>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem('dailycampus_auth', JSON.stringify(state));
      }
    },
    logout: (state) => {
      state.user = null;
      state.profile = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      localStorage.removeItem('dailycampus_auth');
    },
  },
});

export const { setCredentials, updateProfile, updateUser, logout } = authSlice.actions;
export default authSlice.reducer;
