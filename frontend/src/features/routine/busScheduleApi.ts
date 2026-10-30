/**
 * busScheduleApi.ts
 * RTK Query endpoints for Bus Schedules (admin CRUD + student read)
 */
import { apiSlice } from '../api/apiSlice';

// ─── Types ─────────────────────────────────────────────────────────────────────
export interface BusSchedule {
  _id: string;
  busNumber: string;
  routeTitle: string;
  departureTime: string;
  stops: string[];
  driverName: string;
  driverPhone: string;
  status: 'ACTIVE' | 'DELAYED' | 'CANCELLED';
}

export interface CreateBusSchedulePayload {
  busNumber: string;
  routeTitle: string;
  departureTime: string;
  stops: string[];
  driverName: string;
  driverPhone: string;
  status?: 'ACTIVE' | 'DELAYED' | 'CANCELLED';
}

// ─── API Slice ─────────────────────────────────────────────────────────────────
export const busScheduleApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getBusSchedules: builder.query<{ schedules: BusSchedule[] }, void>({
      query: () => '/routine/bus-schedules',
      providesTags: ['Routine'],
      transformResponse: (res: any) => ({
        schedules: res.schedules ?? res.busSchedules ?? res,
      }),
    }),

    createBusSchedule: builder.mutation<{ schedule: BusSchedule }, CreateBusSchedulePayload>({
      query: (body) => ({ url: '/routine/bus-schedules', method: 'POST', body }),
      invalidatesTags: ['Routine'],
    }),
  }),
});

export const {
  useGetBusSchedulesQuery,
  useCreateBusScheduleMutation,
} = busScheduleApi;
