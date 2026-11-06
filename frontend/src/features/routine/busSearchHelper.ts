import { BusSchedule } from './routineApi';

const BENGALI_TO_ENGLISH_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

/**
 * Normalizes text by converting Bengali numerals to English numerals,
 * converting colons and middle dots to standard periods, and lowercasing.
 */
export const normalizeBusSearchText = (text?: string): string => {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[০-৯]/g, (char) => BENGALI_TO_ENGLISH_DIGITS[char] || char)
    .replace(/[:]/g, '.')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Bilingual synonym groups mapping Bangla words to English words and vice versa.
 */
const BILINGUAL_SYNONYMS: string[][] = [
  ['permanent', 'স্থায়ী', 'স্থায়ি'],
  ['main', 'মেইন', 'মূল'],
  ['city', 'শহর', 'সিটি'],
  ['pickup', 'পিকআপ', 'পিক-আপ'],
  ['drop', 'ড্রপ'],
  ['mirpur', 'মিরপুর'],
  ['signboard', 'সাইন বোর্ড', 'সাইনবোর্ড', 'সাইন-বোর্ড'],
  ['kadamtali', 'কদমতলী', 'কদমতলি', 'kadamtoli'],
  ['keraniganj', 'কেরানীগঞ্জ', 'কেরানিগঞ্জ'],
  ['commerce', 'কমার্স'],
  ['college', 'কলেজ'],
  ['morning', 'সকাল', 'ভোর', 'am'],
  ['noon', 'afternoon', 'দুপুর', 'বিকাল', 'pm'],
  ['evening', 'সন্ধ্যা', 'বিকাল'],
  ['night', 'রাত'],
  ['driver', 'ড্রাইভার', 'চালক'],
  ['mamun', 'মামুন'],
  ['rubel', 'রুবেল'],
  ['solaiman', 'সোলাইমান', 'সুলাইমান'],
  ['jahangir', 'জাহাঙ্গীর'],
  ['sunday', 'রবিবার', 'রবি'],
  ['monday', 'সোমবার', 'সোম'],
  ['tuesday', 'মঙ্গলবার', 'মঙ্গল'],
  ['wednesday', 'বুধবার', 'বুধ'],
  ['thursday', 'বৃহস্পতিবার', 'বৃহস্পতি'],
  ['friday', 'শুক্রবার', 'শুক্র'],
  ['saturday', 'শনিবার', 'শনি'],
  ['bus', 'বাস'],
  ['rotation', 'রোটেশন'],
  ['shift', 'শিফট'],
  ['route', 'রুট'],
  ['active', 'সক্রিয়', 'চালু'],
];

/**
 * Flexible bilingual search supporting:
 * - Time formats ("10.20", "10:20", "১০.২০", "১০:২০", "09.15" <-> "9.15")
 * - Bangla <-> English translations for routes, directions, drivers, shifts
 * - Bus identifiers ("bus 1", "bus-01", "বাস-০১")
 */
export const matchesBusSchedule = (schedule: BusSchedule, rawQuery: string): boolean => {
  if (!rawQuery || !rawQuery.trim()) return true;

  const qRaw = rawQuery.trim();
  const qNorm = normalizeBusSearchText(qRaw);

  // Combine schedule metadata for comprehensive searching
  const combined = normalizeBusSearchText(
    [
      schedule.busNumber,
      schedule.departureTime,
      schedule.routeTitle,
      schedule.startPoint,
      schedule.endPoint,
      schedule.driverName,
      schedule.driverPhone,
      schedule.note,
      schedule.dayGroup,
      ...(schedule.operatingDays || []),
      ...(schedule.stops || []),
    ]
      .filter(Boolean)
      .join(' ')
  );

  // 1. Direct normalized substring match
  if (combined.includes(qNorm)) {
    return true;
  }

  // 2. Time-specific matching: handles dot vs colon, leading zeroes (e.g. "9.15" <-> "09.15")
  const timeRegex = /(?:^|\s|[^\d])0?(\d{1,2})[.:](\d{2})(?:$|\s|[^\d])/;
  const qTimeMatch = qNorm.match(timeRegex) || qNorm.match(/^0?(\d{1,2})[.:](\d{2})$/);
  if (qTimeMatch) {
    const h = parseInt(qTimeMatch[1], 10);
    const m = qTimeMatch[2];
    const padded = `${String(h).padStart(2, '0')}.${m}`;
    const unpadded = `${h}.${m}`;

    if (combined.includes(padded) || combined.includes(unpadded)) {
      return true;
    }
  }

  // 3. Compact digits match for time (e.g. query "1020" or "0915")
  const qDigitsOnly = qNorm.replace(/\D/g, '');
  if (qDigitsOnly.length >= 3) {
    const combinedDigitsOnly = combined.replace(/[^\d]/g, '');
    if (combinedDigitsOnly.includes(qDigitsOnly)) {
      return true;
    }
  }

  // 4. Bus Identifier variations: "bus 1", "bus-1", "বাস 1" matching "Bus-01" or "বাস-০১"
  const busRegex = /(?:bus|বাস)[-\s]*0?(\d{1,2})/i;
  const qBusMatch = qNorm.match(busRegex);
  if (qBusMatch) {
    const num = parseInt(qBusMatch[1], 10);
    const padded = String(num).padStart(2, '0');
    if (
      combined.includes(`bus-${padded}`) ||
      combined.includes(`bus ${padded}`) ||
      combined.includes(`bus-${num}`) ||
      combined.includes(`bus ${num}`) ||
      combined.includes(`বাস-${padded}`) ||
      combined.includes(`বাস ${padded}`) ||
      combined.includes(`বাস-${num}`) ||
      combined.includes(`বাস ${num}`)
    ) {
      return true;
    }
  }

  // 5. Bilingual word/synonym matching (Bangla <-> English)
  const tokens = qNorm.split(/\s+/).filter(Boolean);
  const allTokensMatch = tokens.every((token) => {
    // If token directly appears in combined
    if (combined.includes(token)) return true;

    // Check if token belongs to any synonym group and if that group matches
    const matchedGroup = BILINGUAL_SYNONYMS.find((group) =>
      group.some((w) => w.toLowerCase() === token)
    );

    if (matchedGroup) {
      return matchedGroup.some((synonym) => combined.includes(synonym.toLowerCase()));
    }

    return false;
  });

  return allTokensMatch;
};

/**
 * Parses any Bangla or English time string to minutes from midnight (0 to 1439).
 * Handles "সকাল ০৯.১৫", "দুপুর ১২.১৫", "দুপুর ২.১৫", "বিকাল ৫.১৫", "09:15 AM", etc.
 */
export const parseTimeToMinutes = (timeStr?: string): number | null => {
  if (!timeStr) return null;
  const raw = timeStr.trim();
  const norm = normalizeBusSearchText(raw);

  const match = norm.match(/(\d{1,2})[.:](\d{2})/);
  if (!match) return null;

  let hour = parseInt(match[1], 10);
  const minute = parseInt(match[2], 10);

  const isBengaliPM = /দুপুর|বিকাল|সন্ধ্যা|রাত/.test(raw);
  const isBengaliAM = /সকাল|ভোর/.test(raw);
  const isEnglishPM = /pm/i.test(raw);
  const isEnglishAM = /am/i.test(raw);

  if (isBengaliPM || isEnglishPM) {
    if (hour < 12) {
      hour += 12;
    }
  } else if (isBengaliAM || isEnglishAM) {
    if (hour === 12) {
      hour = 0;
    }
  } else {
    // If no explicit AM/PM: standard daytime campus context
    // 1 to 6 are PM shifts (e.g. 2.15 is 14:15, 5.15 is 17:15)
    if (hour >= 1 && hour <= 6) {
      hour += 12;
    }
  }

  return hour * 60 + minute;
};

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Checks if a bus schedule operates on the given day name (e.g. "Sunday").
 */
export const isScheduleActiveOnDay = (schedule: BusSchedule, dayName: string): boolean => {
  if (schedule.status && schedule.status !== 'ACTIVE') return false;

  if (schedule.operatingDays && schedule.operatingDays.length > 0) {
    return schedule.operatingDays.some(
      (d) => d.toLowerCase().slice(0, 3) === dayName.toLowerCase().slice(0, 3)
    );
  }

  const grp = (schedule.dayGroup || '').toUpperCase().replace(/[\s–-]/g, '_');
  if (grp === 'ALL') return true;
  if (grp === 'SUN_THU') {
    return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'].includes(dayName);
  }
  if (grp === 'SATURDAY') {
    return dayName === 'Saturday';
  }
  if (grp === 'FRIDAY') {
    return dayName === 'Friday';
  }
  return true;
};

export interface NextBusResult {
  schedule: BusSchedule;
  departureMinutes: number;
  minutesRemaining: number;
  isToday: boolean;
  timeFormatted: string;
  countdownText: string;
  isLeavingSoon: boolean;
}

/**
 * Calculates the next upcoming bus trip(s) from the current time.
 */
export const getNextBuses = (
  schedules: BusSchedule[],
  referenceDate: Date = new Date()
): {
  nextOverall: NextBusResult | null;
  nextPermanentToMain: NextBusResult | null;
  nextMainToPermanent: NextBusResult | null;
  nextCity: NextBusResult | null;
  allUpcomingToday: NextBusResult[];
} => {
  const dayIndex = referenceDate.getDay();
  const todayDayName = DAY_NAMES[dayIndex];
  const currentMinutes = referenceDate.getHours() * 60 + referenceDate.getMinutes();

  // Find all active schedules for today
  const todaySchedules = schedules.filter((s) => isScheduleActiveOnDay(s, todayDayName));

  const parsedToday: Array<{ schedule: BusSchedule; depMinutes: number; diff: number }> = [];

  todaySchedules.forEach((s) => {
    const depMinutes = parseTimeToMinutes(s.departureTime);
    if (depMinutes !== null) {
      const diff = depMinutes - currentMinutes;
      if (diff >= 0) {
        parsedToday.push({ schedule: s, depMinutes, diff });
      }
    }
  });

  // Sort upcoming today by nearest departure
  parsedToday.sort((a, b) => a.diff - b.diff);

  const formatResult = (
    item: { schedule: BusSchedule; depMinutes: number; diff: number },
    isToday: boolean
  ): NextBusResult => {
    let countdownText = '';
    if (!isToday) {
      countdownText = 'Tomorrow / আগামী দিন';
    } else if (item.diff === 0) {
      countdownText = 'এখনই ছাড়ছে (Departing now)';
    } else if (item.diff < 60) {
      countdownText = `${item.diff} মিনিট পর (${item.diff}m left)`;
    } else {
      const hrs = Math.floor(item.diff / 60);
      const mins = item.diff % 60;
      countdownText =
        mins > 0
          ? `${hrs} ঘণ্টা ${mins} মি. পর (${hrs}h ${mins}m left)`
          : `${hrs} ঘণ্টা পর (${hrs}h left)`;
    }

    return {
      schedule: item.schedule,
      departureMinutes: item.depMinutes,
      minutesRemaining: item.diff,
      isToday,
      timeFormatted: item.schedule.departureTime,
      countdownText,
      isLeavingSoon: isToday && item.diff <= 15,
    };
  };

  const allUpcomingToday = parsedToday.map((item) => formatResult(item, true));

  const nextOverall = allUpcomingToday[0] || null;

  const nextPermanentToMain =
    allUpcomingToday.find((i) => i.schedule.direction === 'PERMANENT_TO_MAIN') || null;

  const nextMainToPermanent =
    allUpcomingToday.find((i) => i.schedule.direction === 'MAIN_TO_PERMANENT') || null;

  const nextCity =
    allUpcomingToday.find(
      (i) => i.schedule.direction === 'CITY_PICKUP' || i.schedule.direction === 'CITY_DROP'
    ) || null;

  // Fallback if all today's buses have departed: find tomorrow's earliest bus
  if (!nextOverall && schedules.length > 0) {
    const tomorrowIndex = (dayIndex + 1) % 7;
    const tomorrowDayName = DAY_NAMES[tomorrowIndex];
    const tomorrowSchedules = schedules.filter((s) => isScheduleActiveOnDay(s, tomorrowDayName));

    const parsedTomorrow: Array<{ schedule: BusSchedule; depMinutes: number }> = [];
    tomorrowSchedules.forEach((s) => {
      const depMinutes = parseTimeToMinutes(s.departureTime);
      if (depMinutes !== null) {
        parsedTomorrow.push({ schedule: s, depMinutes });
      }
    });

    parsedTomorrow.sort((a, b) => a.depMinutes - b.depMinutes);

    if (parsedTomorrow.length > 0) {
      const fallback = parsedTomorrow[0];
      const tomorrowDiff = 24 * 60 - currentMinutes + fallback.depMinutes;
      const fallbackResult = formatResult(
        { schedule: fallback.schedule, depMinutes: fallback.depMinutes, diff: tomorrowDiff },
        false
      );
      return {
        nextOverall: fallbackResult,
        nextPermanentToMain: null,
        nextMainToPermanent: null,
        nextCity: null,
        allUpcomingToday: [],
      };
    }
  }

  return {
    nextOverall,
    nextPermanentToMain,
    nextMainToPermanent,
    nextCity,
    allUpcomingToday,
  };
};
