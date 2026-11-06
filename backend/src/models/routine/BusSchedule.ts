import mongoose, { Document, Schema } from 'mongoose';

export interface IBusSchedule extends Document {
  busNumber: string; // 'বাস-০১', 'বাস-০২', 'বাস-০৩', 'বাই রোটেশনে'
  routeTitle: string; // 'স্থায়ী ক্যাম্পাস হতে মেইন ক্যাম্পাস', 'মিরপুর রুট'
  scheduleCategory: 'REGULAR' | 'EXAM_MIDTERM' | 'SPECIAL';
  effectiveDates?: string; // '১০/০৭/২০২৫ হতে ২১/০৭/২০২৫'
  dayGroup: string; // 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'SUN_THU', 'ALL'
  operatingDays?: string[]; // ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  direction: 'PERMANENT_TO_MAIN' | 'MAIN_TO_PERMANENT' | 'CITY_PICKUP' | 'CITY_DROP';
  shift: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'SHUTTLE';
  departureTime: string; // 'সকাল ০৯.১৫', '11:15 AM'
  startPoint: string; // 'স্থায়ী ক্যাম্পাস', 'মিরপুর কমার্স কলেজ', 'মেইন ক্যাম্পাস'
  endPoint: string; // 'মেইন ক্যাম্পাস', 'স্থায়ী ক্যাম্পাস', 'সাইন বোর্ড'
  stops: string[];
  driverName: string; // 'জাহাঙ্গীর আলম মামুন'
  driverPhone: string; // '01715517805'
  note?: string; // 'মেইন ক্যাম্পাসে নামিয়ে দিয়ে স্থায়ী ক্যাম্পাসে ফেরত আসবে।'
  order: number;
  status: 'ACTIVE' | 'SUSPENDED' | 'DELAYED';
  createdAt: Date;
  updatedAt: Date;
}

const busScheduleSchema = new Schema<IBusSchedule>(
  {
    busNumber: { type: String, required: true, trim: true },
    routeTitle: { type: String, required: true, trim: true },
    scheduleCategory: {
      type: String,
      enum: ['REGULAR', 'EXAM_MIDTERM', 'SPECIAL'],
      default: 'EXAM_MIDTERM',
    },
    effectiveDates: { type: String, trim: true },
    dayGroup: {
      type: String,
      default: 'ALL',
      required: true,
    },
    operatingDays: [{ type: String, trim: true }],
    direction: {
      type: String,
      enum: ['PERMANENT_TO_MAIN', 'MAIN_TO_PERMANENT', 'CITY_PICKUP', 'CITY_DROP'],
      default: 'PERMANENT_TO_MAIN',
      required: true,
    },
    shift: {
      type: String,
      enum: ['MORNING', 'AFTERNOON', 'EVENING', 'SHUTTLE'],
      default: 'SHUTTLE',
    },
    departureTime: { type: String, required: true, trim: true },
    startPoint: { type: String, required: true, trim: true },
    endPoint: { type: String, required: true, trim: true },
    stops: [{ type: String, trim: true }],
    driverName: { type: String, required: true, trim: true },
    driverPhone: { type: String, required: true, trim: true },
    note: { type: String, trim: true },
    order: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['ACTIVE', 'SUSPENDED', 'DELAYED'],
      default: 'ACTIVE',
    },
  },
  { timestamps: true }
);

export const BusSchedule = mongoose.model<IBusSchedule>('BusSchedule', busScheduleSchema);
