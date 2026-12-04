import React from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  ShieldCheck,
  Utensils,
  Clock,
  MapPin,
  PhoneCall,
  Sparkles,
  Layers,
  CheckCircle2,
  BellRing,
  HeartPulse,
  Trophy,
  MessageSquareQuote,
  GraduationCap,
} from 'lucide-react';
import { CampusRole, ROLE_THEMES, getActiveCampusRole } from '../CampusTypes';

interface FacilityComingSoonPageViewProps {
  facilityId?: string;
  role?: CampusRole;
  onBack?: () => void;
}

interface FacilityInfo {
  id: string;
  title: string;
  bengaliTitle: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
  location: string;
  hours: string;
  phone?: string;
  description: string;
  upcomingFeatures: {
    title: string;
    description: string;
  }[];
}

const FACILITIES_DATA: Record<string, FacilityInfo> = {
  library: {
    id: 'library',
    title: 'Central Library',
    bengaliTitle: 'সেন্ট্রাল লাইব্রেরি',
    subtitle: 'Knowledge Hub & Digital Archives',
    icon: BookOpen,
    accentColor: 'indigo',
    location: 'Building A, 4th Floor',
    hours: '08:30 AM – 06:00 PM (Sat–Thu)',
    phone: '+8801755559301',
    description:
      'The modern digital library management portal is under active development. You will soon be able to search book catalogs, reserve study desks, and access international journals directly from your phone.',
    upcomingFeatures: [
      {
        title: 'Digital Catalog & Online Book Issue',
        description: 'Search thousands of textbooks, references, and reserve books with real-time availability.',
      },
      {
        title: 'Study Hall Seat Availability Tracker',
        description: 'Live occupancy count of quiet study zones, discussion cubicles, and reading desks.',
      },
      {
        title: 'Question Bank & E-Resources Archive',
        description: 'Instant access to previous semesters midterm and final questions and digital papers.',
      },
    ],
  },
  security: {
    id: 'security',
    title: 'Campus Security',
    bengaliTitle: 'ক্যাম্পাস সিকিউরিটি ও প্রক্টরিয়াল টিম',
    subtitle: '24/7 Safety & Emergency Response',
    icon: ShieldCheck,
    accentColor: 'emerald',
    location: 'Main Gate Control Room, Ground Floor',
    hours: '24 Hours / 7 Days Active',
    phone: '+8801755559300',
    description:
      'A dedicated smart security and emergency response system is coming to your DailyCampus app. In the meantime, the 24/7 campus security control room is available for immediate assistance.',
    upcomingFeatures: [
      {
        title: 'One-Tap Emergency SOS Dispatch',
        description: 'Direct alert sent with your campus location to security guards and on-duty proctors.',
      },
      {
        title: 'Visitor Pass & Gate Authorization',
        description: 'Fast digital QR gate pass generation for student visitors, vehicles, and guardians.',
      },
      {
        title: 'Digital Lost & Found Claim Desk',
        description: 'Report or recover lost ID cards, devices, and belongings across campus buildings.',
      },
    ],
  },
  canteen: {
    id: 'canteen',
    title: 'Campus Canteen',
    bengaliTitle: 'ক্যাম্পাস ক্যাফেটেরিয়া ও ক্যান্টিন',
    subtitle: 'Food, Dining & Refreshment',
    icon: Utensils,
    accentColor: 'amber',
    location: 'Ground Floor, Adjacent to Admin Block',
    hours: '08:00 AM – 07:30 PM (Daily)',
    phone: '+8801755559327',
    description:
      'The smart canteen pre-ordering and daily menu tracker is arriving soon. Avoid long lunch queues and order nutritious, subsidized meals directly from the app.',
    upcomingFeatures: [
      {
        title: 'Today’s Live Menu & Price List',
        description: 'Check breakfast, lunch specials, and evening snacks menu updated every morning.',
      },
      {
        title: 'Pre-Order & Digital Token System',
        description: 'Pre-book your lunch and collect without standing in peak-hour billing lines.',
      },
      {
        title: 'Subsidized Student Meal Combos',
        description: 'Exclusive university subsidized packages and nutritional quality ratings.',
      },
    ],
  },
  blood: {
    id: 'blood',
    title: 'Blood Club (Badhan)',
    bengaliTitle: 'বাঁধন ও রক্তদান নেটওয়ার্ক',
    subtitle: 'Voluntary Blood Donors Network',
    icon: HeartPulse,
    accentColor: 'rose',
    location: 'Building B, Room 104',
    hours: '24/7 Emergency Blood Helpline',
    phone: '+8801755559388',
    description:
      'The Bangladesh University voluntary blood donation directory connects patients in urgent need with student donors by blood group in real time.',
    upcomingFeatures: [
      {
        title: 'Instant Blood Group Search',
        description: 'Find active eligible student donors filtered by blood group (A+, B+, O+, AB+, negative groups).',
      },
      {
        title: 'Voluntary Donor Registration',
        description: 'Register as a donor with last donation date tracker and emergency availability toggle.',
      },
      {
        title: 'Direct Emergency SMS Alert',
        description: 'Broadcast urgent blood requests to available campus volunteers and Badhan executives.',
      },
    ],
  },
  sports: {
    id: 'sports',
    title: 'Sports Club',
    bengaliTitle: 'ক্যাম্পাস স্পোর্টস ও অ্যাথলেটিক্স ক্লাব',
    subtitle: 'Fitness, Indoor & Outdoor Athletics',
    icon: Trophy,
    accentColor: 'amber',
    location: 'University Gymnasium & Play Ground',
    hours: '03:00 PM – 07:30 PM (Sat–Thu)',
    phone: '+8801755559389',
    description:
      'The BU Sports Club organizes intra-university tournaments, athletics meets, and oversees campus gymnasium and sports equipment facilities.',
    upcomingFeatures: [
      {
        title: 'Inter-Department Tournament Fixtures',
        description: 'Live tournament brackets, match schedules, and points table for cricket and football leagues.',
      },
      {
        title: 'Gym & Sports Gear Reservation',
        description: 'Book badminton courts, table tennis tables, and borrow sports gear with student ID.',
      },
      {
        title: 'Varsity Team Selection Trials',
        description: 'Get notified of upcoming university team trials and athletic development training camps.',
      },
    ],
  },
  debate: {
    id: 'debate',
    title: 'Debate Club (BUDC)',
    bengaliTitle: 'বাংলাদেশ ইউনিভার্সিটি ডিবেটিং ক্লাব',
    subtitle: 'Logic, Public Speaking & Parliamentary Debates',
    icon: MessageSquareQuote,
    accentColor: 'purple',
    location: 'Auditorium Hall, 2nd Floor',
    hours: '04:00 PM – 06:30 PM (Sun & Tue)',
    phone: '+8801755559390',
    description:
      'Bangladesh University Debating Club (BUDC) fosters critical reasoning, eloquence, and parliamentary debate skills through weekly workshops and national competitions.',
    upcomingFeatures: [
      {
        title: 'Weekly Debate Workshop & Practice',
        description: 'Join British Parliamentary (BP) and Asian Parliamentary motion analysis sessions.',
      },
      {
        title: 'National Championship Participation',
        description: 'Register university delegations for national debate circuits and inter-university tournaments.',
      },
      {
        title: 'Motion Archive & Case Library',
        description: 'Access curated political, economic, and philosophical motions with winning speeches archive.',
      },
    ],
  },
  alumni: {
    id: 'alumni',
    title: 'Alumni Network',
    bengaliTitle: 'অ্যালামনাই নেটওয়ার্ক ও মেন্টরশিপ',
    subtitle: 'Connecting Running Students & Graduates',
    icon: GraduationCap,
    accentColor: 'red',
    location: 'Bangladesh University • Permanent Campus',
    hours: 'শীঘ্রই রেজিস্ট্রেশন শুরু হচ্ছে',
    phone: '+8801755559301',
    description:
      'খুব দ্রুতই আমরা বাংলাদেশ ইউনিভার্সিটির অ্যালামনাই রেজিস্ট্রেশন কার্যক্রম শুরু করতে যাচ্ছি। এই প্ল্যাটফর্মের মাধ্যমে আমাদের প্রাক্তন শিক্ষার্থী (Alumni) এবং বর্তমান অধ্যয়নরত শিক্ষার্থীদের (Running Students) মধ্যে একটি শক্তিশালী ও কার্যকর নেটওয়ার্ক গড়ে তোলা হবে—যেখানে ক্যারিয়ার গাইডলাইন, ইন্টার্নশিপ, জব রেফারেল এবং মেন্টরশিপের সুযোগ থাকবে সবার জন্য।',
    upcomingFeatures: [
      {
        title: 'অ্যালামনাই রেজিস্ট্রেশন ও ডিরেক্টরি',
        description: 'ব্যাচ ও ডিপার্টমেন্ট অনুযায়ী প্রাক্তন শিক্ষার্থীদের ভেরিফায়েড প্রোফাইল ও যোগাযোগের মাধ্যম।',
      },
      {
        title: 'স্টুডেন্ট–অ্যালামনাই মেন্টরশিপ',
        description: 'বর্তমান শিক্ষার্থীরা সরাসরি সিনিয়র অ্যালামনাইদের কাছ থেকে ক্যারিয়ার পরামর্শ ও দিকনির্দেশনা নিতে পারবেন।',
      },
      {
        title: 'জব রেফারেল ও রিইউনিয়ন আপডেট',
        description: 'ইন্ডাস্ট্রি সংযোগ, ইন্টার্নশিপ সুযোগ এবং ক্যাম্পাস রিইউনিয়নের সব খবর এক জায়গায়।',
      },
    ],
  },
};

export const FacilityComingSoonPageView: React.FC<FacilityComingSoonPageViewProps> = ({
  facilityId: propFacilityId,
  role,
  onBack,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ facilityId?: string }>();

  // Determine which facility to show
  let currentId = propFacilityId || params.facilityId;
  if (!currentId) {
    if (location.pathname.includes('/library')) currentId = 'library';
    else if (location.pathname.includes('/security')) currentId = 'security';
    else if (location.pathname.includes('/canteen')) currentId = 'canteen';
    else if (location.pathname.includes('/blood')) currentId = 'blood';
    else if (location.pathname.includes('/sports')) currentId = 'sports';
    else if (location.pathname.includes('/debate')) currentId = 'debate';
    else if (location.pathname.includes('/alumni')) currentId = 'alumni';
    else currentId = 'library';
  }

  const facility = FACILITIES_DATA[currentId] || FACILITIES_DATA.library;
  const currentRole = role || getActiveCampusRole();
  const theme = ROLE_THEMES[currentRole];
  const handleBack = onBack || (() => navigate('/'));
  const IconComponent = facility.icon;

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col select-none pb-28">
      {/* Sticky Top Header */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleBack}
              className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded border border-red-200 bg-red-50 text-[#990000]">
                FACILITY
              </span>
              <h1 className="text-base font-bold text-slate-900 leading-tight">
                {facility.title}
              </h1>
            </div>
          </div>

          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-amber-200 bg-amber-50 text-amber-800">
            COMING SOON
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full max-w-xl mx-auto px-4 py-4 space-y-3.5">
        {/* Hero Card */}
        <div className="bg-white rounded p-5 border border-slate-200 text-center space-y-3">
          {/* Facility Icon Avatar */}
          <div className="mx-auto w-12 h-12 rounded bg-red-50 border border-red-200 flex items-center justify-center text-[#990000]">
            <IconComponent className="w-6 h-6" />
          </div>

          <div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 inline-block mb-1.5">
              In Development
            </span>
            <h2 className="text-lg font-bold text-slate-900 leading-snug">
              {facility.title}
            </h2>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">
              {facility.bengaliTitle}
            </p>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto font-medium">
            {facility.description}
          </p>

          {/* Quick Facility Key Facts */}
          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-left">
            <div className="bg-slate-50 rounded p-2.5 border border-slate-200">
              <div className="flex items-center gap-1.5 text-slate-500 mb-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#990000]" />
                <span className="text-[10px] font-bold uppercase tracking-wider font-mono">
                  Location
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-800 leading-snug">
                {facility.location}
              </p>
            </div>

            <div className="bg-slate-50 rounded p-2.5 border border-slate-200">
              <div className="flex items-center gap-1.5 text-slate-500 mb-0.5">
                <Clock className="w-3.5 h-3.5 text-[#990000]" />
                <span className="text-[10px] font-bold uppercase tracking-wider font-mono">
                  Schedule
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-800 leading-snug">
                {facility.hours}
              </p>
            </div>
          </div>

          {/* Direct Contact Button if Available */}
          {facility.phone && (
            <div className="pt-1">
              <a
                href={`tel:${facility.phone}`}
                className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
                <span>Call Help Desk: {facility.phone}</span>
              </a>
            </div>
          )}
        </div>

        {/* Planned Features Card */}
        <div className="bg-white rounded p-4 border border-slate-200 space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Layers className="w-4 h-4 text-[#990000]" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Upcoming Capabilities
            </h3>
          </div>

          <div className="space-y-2.5 pt-0.5">
            {facility.upcomingFeatures.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900 leading-snug">{item.title}</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notification Subscription / Back Action */}
        <div className="bg-white rounded p-4 border border-slate-200 text-center space-y-3">
          <div className="flex items-center justify-center gap-2 text-slate-600 text-xs font-medium">
            <BellRing className="w-4 h-4 text-[#990000]" />
            <span>You will receive an in-app notice upon official launch.</span>
          </div>

          <button
            onClick={handleBack}
            className="w-full py-2.5 rounded text-white text-xs font-bold bg-[#990000] hover:bg-[#7a0000] transition-colors cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default FacilityComingSoonPageView;
