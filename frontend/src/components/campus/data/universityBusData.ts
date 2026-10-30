export interface BusStoppage {
  name: string;
  time: string;
  distanceKm: number;
  passed: boolean;
  isCurrent?: boolean;
  isNext?: boolean;
}

export interface UniversityBus {
  id: string;
  busNumber: string;
  name: string;
  routeSummary: string;
  departureTimeMorning: string;
  reachTimeMorning: string;
  departureTimeEvening: string;
  reachTimeEvening: string;
  status: 'Running' | 'Stop';
  currentLocationText: string;
  nextStopName: string;
  nextStopDistanceKm: number;
  nextStopSecondsRemaining: number;
  speedKmH: number;
  driverName: string;
  driverPhone: string;
  lat: number;
  lng: number;
  googleMapsUrl: string;
  stoppages: BusStoppage[];
}

export const UNIVERSITY_BUSES: UniversityBus[] = [
  {
    id: 'bus-01',
    busNumber: '01',
    name: 'Padma Express',
    routeSummary: 'Mirpur-10 ➔ Kazipara ➔ Farmgate ➔ BU Campus',
    departureTimeMorning: '07:15 AM',
    reachTimeMorning: '08:20 AM',
    departureTimeEvening: '04:45 PM',
    reachTimeEvening: '05:35 PM',
    status: 'Running',
    currentLocationText: 'Near Agargaon Crossing (Mirpur Road)',
    nextStopName: 'Khamarbari / Farmgate Overpass',
    nextStopDistanceKm: 1.4,
    nextStopSecondsRemaining: 215, // 3m 35s
    speedKmH: 38,
    driverName: 'Md. Dulal Mia',
    driverPhone: '01712-345678',
    lat: 23.7705,
    lng: 90.3785,
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=23.7705,90.3785',
    stoppages: [
      { name: 'Mirpur-10 Circle', time: '07:15 AM', distanceKm: 0.0, passed: true },
      { name: 'Kazipara Stand', time: '07:25 AM', distanceKm: 2.1, passed: true },
      { name: 'Shewrapara', time: '07:35 AM', distanceKm: 3.4, passed: true },
      { name: 'Agargaon Crossing', time: '07:45 AM', distanceKm: 5.2, passed: true, isCurrent: true },
      { name: 'Farmgate Overpass', time: '07:55 AM', distanceKm: 6.6, passed: false, isNext: true },
      { name: 'BU Campus Terminal', time: '08:20 AM', distanceKm: 9.8, passed: false },
    ],
  },
  {
    id: 'bus-02',
    busNumber: '02',
    name: 'Meghna Express',
    routeSummary: 'Uttara ➔ Airport ➔ Mohakhali ➔ BU Campus',
    departureTimeMorning: '07:00 AM',
    reachTimeMorning: '08:25 AM',
    departureTimeEvening: '04:45 PM',
    reachTimeEvening: '05:45 PM',
    status: 'Running',
    currentLocationText: 'Approaching Mohakhali Flyover',
    nextStopName: 'Mohakhali Flyover Bus Bay',
    nextStopDistanceKm: 1.8,
    nextStopSecondsRemaining: 270, // 4m 30s
    speedKmH: 34,
    driverName: 'Kalam Hossain',
    driverPhone: '01819-234567',
    lat: 23.7795,
    lng: 90.4040,
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=23.7795,90.4040',
    stoppages: [
      { name: 'Uttara (House Building)', time: '07:00 AM', distanceKm: 0.0, passed: true },
      { name: 'Airport Station', time: '07:15 AM', distanceKm: 3.2, passed: true },
      { name: 'Khilkhet Overpass', time: '07:30 AM', distanceKm: 6.5, passed: true },
      { name: 'Mohakhali Flyover', time: '07:45 AM', distanceKm: 10.1, passed: false, isNext: true },
      { name: 'Bijoy Sarani', time: '08:05 AM', distanceKm: 12.8, passed: false },
      { name: 'BU Campus Terminal', time: '08:25 AM', distanceKm: 15.6, passed: false },
    ],
  },
  {
    id: 'bus-03',
    busNumber: '03',
    name: 'Jamuna Express',
    routeSummary: 'Motijheel ➔ Science Lab ➔ Dhanmondi ➔ BU Campus',
    departureTimeMorning: '07:10 AM',
    reachTimeMorning: '08:25 AM',
    departureTimeEvening: '05:00 PM',
    reachTimeEvening: '05:50 PM',
    status: 'Stop',
    currentLocationText: 'At BU Campus Terminal Gate 2',
    nextStopName: 'BU Campus Terminal (Stationary)',
    nextStopDistanceKm: 0.0,
    nextStopSecondsRemaining: 0,
    speedKmH: 0,
    driverName: 'Abul Bashar',
    driverPhone: '01911-876543',
    lat: 23.7662,
    lng: 90.3582,
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=23.7662,90.3582',
    stoppages: [
      { name: 'Motijheel Shapla Chattar', time: '07:10 AM', distanceKm: 0.0, passed: true },
      { name: 'Kakrail Mosque', time: '07:25 AM', distanceKm: 2.5, passed: true },
      { name: 'Science Laboratory', time: '07:40 AM', distanceKm: 5.1, passed: true },
      { name: 'Dhanmondi 27', time: '07:55 AM', distanceKm: 6.8, passed: true },
      { name: 'Asad Gate', time: '08:10 AM', distanceKm: 7.7, passed: true },
      { name: 'BU Campus Terminal', time: '08:25 AM', distanceKm: 10.2, passed: true, isCurrent: true },
    ],
  },
];
