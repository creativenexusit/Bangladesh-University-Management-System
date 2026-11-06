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
    name: 'বাস-০১ (Padma Express)',
    routeSummary: 'স্থায়ী ক্যাম্পাস ➔ মেইন ক্যাম্পাস / মিরপুর কমার্স কলেজ পিক-আপ',
    departureTimeMorning: 'সকাল ০৯.১৫',
    reachTimeMorning: 'সকাল ০৯.৪৫',
    departureTimeEvening: 'বিকাল ০৫.১৫',
    reachTimeEvening: 'বিকাল ০৬.০০',
    status: 'Running',
    currentLocationText: 'Bangladesh University Permanent Campus (23°46\'03.3"N 90°20\'45.8"E)',
    nextStopName: 'শ্যামলী / মিরপুর রোড মোড়',
    nextStopDistanceKm: 1.2,
    nextStopSecondsRemaining: 180,
    speedKmH: 35,
    driverName: 'জাহাঙ্গীর আলম মামুন',
    driverPhone: '01715517805',
    lat: 23.767589,
    lng: 90.346057,
    googleMapsUrl:
      'https://www.google.com/maps/place/23%C2%B046%2703.3%22N+90%C2%B020%2745.8%22E/@23.767589,90.346057,18z',
    stoppages: [
      { name: 'BU Permanent Campus (Mohammadpur/Adabor)', time: 'সকাল ০৯:১৫', distanceKm: 0.0, passed: true, isCurrent: true },
      { name: 'Beribadh Main Road', time: 'সকাল ০৯:২৫', distanceKm: 1.2, passed: false, isNext: true },
      { name: 'Shyamoli Bus Stand', time: 'সকাল ০৯:৩৫', distanceKm: 2.8, passed: false },
      { name: 'Farmgate Overpass', time: 'সকাল ০৯:৪৫', distanceKm: 5.6, passed: false },
      { name: 'BU Main Campus Terminal', time: 'সকাল ১০:০০', distanceKm: 8.4, passed: false },
    ],
  },
  {
    id: 'bus-02',
    busNumber: '02',
    name: 'বাস-০২ (Meghna Express)',
    routeSummary: 'সাইন বোর্ড পিক-আপ রুট / স্থায়ী ক্যাম্পাস ➔ মেইন ক্যাম্পাস',
    departureTimeMorning: 'সকাল ০৬.৫০',
    reachTimeMorning: 'সকাল ০৮.১৫',
    departureTimeEvening: 'বিকাল ০৫.১৫',
    reachTimeEvening: 'বিকাল ০৬.০০',
    status: 'Running',
    currentLocationText: 'Approaching Shyamoli Crossing (Mirpur Road)',
    nextStopName: 'Shyamoli Square / Bus Stand',
    nextStopDistanceKm: 1.5,
    nextStopSecondsRemaining: 240,
    speedKmH: 32,
    driverName: 'সোলাইমান মুন্সি',
    driverPhone: '01736717309',
    lat: 23.7715,
    lng: 90.3625,
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=23.7715,90.3625',
    stoppages: [
      { name: 'Signboard Stand', time: 'সকাল ০৬:৫০', distanceKm: 0.0, passed: true },
      { name: 'Jatrabari Overpass', time: 'সকাল ০৭:১৫', distanceKm: 4.5, passed: true },
      { name: 'Shahbagh', time: 'সকাল ০৭:৪৫', distanceKm: 10.2, passed: true },
      { name: 'Shyamoli Square', time: 'সকাল ০৮:০০', distanceKm: 14.1, passed: false, isNext: true },
      { name: 'BU Permanent Campus', time: 'সকাল ০৮:১৫', distanceKm: 16.8, passed: false },
    ],
  },
  {
    id: 'bus-03',
    busNumber: '03',
    name: 'বাস-০৩ (Jamuna Express)',
    routeSummary: 'কদমতলী পিক-আপ রুট / স্থায়ী ক্যাম্পাস ➔ মেইন ক্যাম্পাস',
    departureTimeMorning: 'সকাল ০৬.৫০',
    reachTimeMorning: 'সকাল ০৮.১৫',
    departureTimeEvening: 'বিকাল ০৫.১৫',
    reachTimeEvening: 'বিকাল ০৬.০০',
    status: 'Running',
    currentLocationText: 'Near BU Permanent Campus Terminal',
    nextStopName: 'BU Permanent Campus Terminal Gate',
    nextStopDistanceKm: 0.5,
    nextStopSecondsRemaining: 90,
    speedKmH: 25,
    driverName: 'মোঃ রুবেল শেখ',
    driverPhone: '01742589183',
    lat: 23.767589,
    lng: 90.346057,
    googleMapsUrl:
      'https://www.google.com/maps/place/23%C2%B046%2703.3%22N+90%C2%B020%2745.8%22E/@23.767589,90.346057,18z',
    stoppages: [
      { name: 'Kadamtali Stand', time: 'সকাল ০৬:৫০', distanceKm: 0.0, passed: true },
      { name: 'Babubazar Bridge', time: 'সকাল ০৭:১০', distanceKm: 3.2, passed: true },
      { name: 'Mohammadpur Bus Stand', time: 'সকাল ০৭:৫০', distanceKm: 8.6, passed: true },
      { name: 'BU Permanent Campus Gate', time: 'সকাল ০৮:১৫', distanceKm: 11.2, passed: false, isNext: true },
    ],
  },
];
