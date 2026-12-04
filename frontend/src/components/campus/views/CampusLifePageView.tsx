import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Navigation,
  ExternalLink,
  Camera,
  X,
  Building2,
  BookOpen,
  Monitor,
  Music,
  CheckCircle2,
} from 'lucide-react';
import campusAdsBanner from '../../../assets/campus_ads_banner.jpg';
import buGateImg from '../../../assets/campus/bu_gate.jpg';
import buPathwayBusImg from '../../../assets/campus/bu_pathway_bus.jpg';
import buIftarFieldImg from '../../../assets/campus/bu_iftar_field.jpg';
import buArchitectureImg from '../../../assets/campus/bu_architecture.jpg';
import buArtCourtyardImg from '../../../assets/campus/bu_art_courtyard.jpg';
import buAuditoriumImg from '../../../assets/campus/bu_auditorium.png';
import buLibraryImg from '../../../assets/campus/bu_library.jpg';
import buComputerLabImg from '../../../assets/campus/bu_computer_lab.jpg';
import buConcertNightImg from '../../../assets/campus/bu_concert_night.jpg';
import buArchExhibitionImg from '../../../assets/campus/bu_arch_exhibition.jpg';
import buCricketFinalsImg from '../../../assets/campus/bu_cricket_finals.png';
import buPrayerGatheringImg from '../../../assets/campus/bu_prayer_gathering.png';
import buRibbonInaugurationImg from '../../../assets/campus/bu_ribbon_inauguration.jpg';
import buPharmacyCampaignImg from '../../../assets/campus/bu_pharmacy_campaign.jpg';
import buStudentCommunityImg from '../../../assets/campus/bu_student_community.jpg';
import buFacultySeminarImg from '../../../assets/campus/bu_faculty_seminar.jpg';
import buMootCourtImg from '../../../assets/campus/bu_moot_court.jpg';
import buAwardCeremonyImg from '../../../assets/campus/bu_award_ceremony.jpg';
import buFarewell2026Img from '../../../assets/campus/bu_farewell_2026.jpg';
import buAdmissionDeskImg from '../../../assets/campus/bu_admission_desk.jpg';
import buCulturalClubDriveImg from '../../../assets/campus/bu_cultural_club_drive.jpg';
import buConvocationStageImg from '../../../assets/campus/bu_convocation_stage.jpg';
import buSeminarRecognitionImg from '../../../assets/campus/bu_seminar_recognition.jpg';
import buFloralLawnImg from '../../../assets/campus/bu_floral_lawn.jpg';
import buSociologyGroupImg from '../../../assets/campus/bu_sociology_group.jpg';
import buFootballChampionsImg from '../../../assets/campus/bu_football_champions.jpg';
import buCampusCleanupImg from '../../../assets/campus/bu_campus_cleanup.jpg';
import buSmartGateImg from '../../../assets/campus/bu_smart_gate.png';
import buPlaygroundSkyImg from '../../../assets/campus/bu_playground_sky.jpg';
import buGreenCorridorImg from '../../../assets/campus/bu_green_corridor.png';

interface CampusLifePageViewProps {
  role?: string;
  onBack?: () => void;
}

interface GalleryItem {
  id: string;
  src: string;
  title: string;
  tag: string;
}

const GOOGLE_MAPS_DIR_URL =
  'https://www.google.com/maps/dir/23.7509527,90.3654215/Bangladesh+University,+5%2FB+Beribandh+Main+Road,+Dhaka+1207/@23.7669697,90.3441404,19.42z/data=!4m9!4m8!1m1!4e1!1m5!1m1!1s0x3755c083149585f5:0xeb28ac94751626ca!2m2!1d90.3449554!2d23.767065?entry=ttu';

const GOOGLE_MAPS_EMBED_URL =
  'https://maps.google.com/maps?q=23.767065,90.3449554&z=17&output=embed';

const CAMPUS_GALLERY: GalleryItem[] = [
  { id: 'gate', src: buGateImg, title: 'Bangladesh University Main Gate', tag: 'Campus Entry' },
  { id: 'floral-lawn', src: buFloralLawnImg, title: 'BU Floral Garden & Green Lawn', tag: 'Campus Garden' },
  { id: 'pathway', src: buPathwayBusImg, title: 'Green Walkway & Campus Bus', tag: 'Transport & Nature' },
  { id: 'arch', src: buArchitectureImg, title: 'Signature Brick Architecture & Lawn', tag: 'Academic Block' },
  { id: 'art', src: buArtCourtyardImg, title: 'Art Staircase & Student Terrace', tag: 'Student Plaza' },
  { id: 'library', src: buLibraryImg, title: 'Modern Two-Tier Central Library', tag: 'Library' },
  { id: 'lab', src: buComputerLabImg, title: 'CSE Computer & Engineering Lab', tag: 'Labs' },
  { id: 'auditorium', src: buAuditoriumImg, title: 'University Auditorium & Seminars', tag: 'Events' },
  { id: 'iftar', src: buIftarFieldImg, title: 'Annual Campus Field Grand Iftar', tag: 'Community' },
  { id: 'concert', src: buConcertNightImg, title: 'Annual Cultural Night & Concert', tag: 'Culture' },
  { id: 'arch-exhibition', src: buArchExhibitionImg, title: 'Architecture Studio Models Exhibition', tag: 'Architecture' },
  { id: 'moot-court', src: buMootCourtImg, title: 'Department of Law — Moot Court Room', tag: 'Law Dept' },
  { id: 'cricket-finals', src: buCricketFinalsImg, title: 'BU Cricket Team — Into The Finals', tag: 'Sports' },
  { id: 'convocation', src: buConvocationStageImg, title: 'Convocation Ceremony & Keynote Address', tag: 'Convocation' },
  { id: 'farewell-2026', src: buFarewell2026Img, title: 'Graduating Batch Farewell Ceremony 2026', tag: 'Farewell' },
  { id: 'pharmacy-campaign', src: buPharmacyCampaignImg, title: 'Pharmacy Dept. Public Health Campaign', tag: 'Pharmacy' },
  { id: 'sociology-group', src: buSociologyGroupImg, title: 'Department of Sociology — Student Group Photo', tag: 'Sociology' },
  { id: 'cultural-drive', src: buCulturalClubDriveImg, title: 'BU Cultural Club Winter Warmth Drive', tag: 'Social Work' },
  { id: 'student-community', src: buStudentCommunityImg, title: 'Student Community & Welfare Initiative', tag: 'Community' },
  { id: 'ribbon-inauguration', src: buRibbonInaugurationImg, title: 'Campus Facility Inauguration Ceremony', tag: 'Leadership' },
  { id: 'faculty-seminar', src: buFacultySeminarImg, title: 'Faculty & Academic Leadership Meet', tag: 'Faculty' },
  { id: 'prayer-gathering', src: buPrayerGatheringImg, title: 'Auditorium Prayer & Student Gathering', tag: 'Gathering' },
  { id: 'award-ceremony', src: buAwardCeremonyImg, title: 'Student Recognition & Award Presentation', tag: 'Awards' },
  { id: 'admission-desk', src: buAdmissionDeskImg, title: 'Admission & Student Counseling Desk', tag: 'Admissions' },
  { id: 'seminar-recognition', src: buSeminarRecognitionImg, title: 'Departmental Seminar & Guest Honour', tag: 'Seminar' },
  { id: 'football-champions', src: buFootballChampionsImg, title: 'Inter-Department Football Champions', tag: 'Sports' },
  { id: 'campus-cleanup', src: buCampusCleanupImg, title: 'Clean & Green Campus Volunteer Drive', tag: 'Volunteers' },
  { id: 'smart-gate', src: buSmartGateImg, title: 'Digital Access Control & Smart Entry', tag: 'Campus Tech' },
  { id: 'playground-sky', src: buPlaygroundSkyImg, title: 'Permanent Campus Green Sports Field', tag: 'Playground' },
  { id: 'green-corridor', src: buGreenCorridorImg, title: 'Hanging Garden & Academic Corridor', tag: 'Architecture' },
];

export const CampusLifePageView: React.FC<CampusLifePageViewProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const handleBack = onBack || (() => navigate('/'));
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryItem | null>(null);
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col select-none pb-28">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleBack}
              className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-tight">
                Campus Life
              </h1>
            </div>
          </div>

          <a
            href={GOOGLE_MAPS_DIR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Directions</span>
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-5xl mx-auto px-4 py-5 space-y-6 flex-1">
        {/* Hero Banner */}
        <section className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-xs min-h-[210px] sm:min-h-[260px] flex items-end">
          <img
            src={campusAdsBanner}
            alt="Bangladesh University Campus Life"
            className="absolute inset-0 w-full h-full object-cover object-[center_35%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
          <div className="relative z-10 p-5 sm:p-7 text-white">
            <h2 className="text-xl sm:text-2xl font-extrabold leading-tight tracking-tight drop-shadow-sm">
              বাংলাদেশ ইউনিভার্সিটি ক্যাম্পাস লাইফ
            </h2>
          </div>
        </section>

        {/* Quick Highlights */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: Building2, title: 'Permanent Campus', desc: 'Green & Spacious Architecture' },
            { icon: BookOpen, title: 'Central Library', desc: 'Quiet Two-Tier Study Space' },
            { icon: Monitor, title: 'Modern Labs', desc: 'High-Speed Computing Labs' },
            { icon: Music, title: 'Vibrant Events', desc: 'Sports, Cultural & Iftar' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-1 shadow-2xs"
              >
                <div className="w-8 h-8 rounded-lg bg-red-50 text-[#990000] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900 pt-1">{item.title}</div>
                <div className="text-[11px] text-slate-500">{item.desc}</div>
              </div>
            );
          })}
        </section>

        {/* Offline-Cached Campus Photo Gallery (9 Photos) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#990000]" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Campus Life Gallery
              </h3>
            </div>
            <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Available Offline
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {CAMPUS_GALLERY.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setSelectedPhoto(photo)}
                className="group bg-white rounded-xl border border-slate-200 overflow-hidden text-left hover:border-[#990000]/50 hover:shadow-sm transition-all cursor-pointer"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 relative">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <span className="absolute top-2.5 left-2.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-950/75 text-white backdrop-blur-xs">
                    {photo.tag}
                  </span>
                </div>
                <div className="p-3">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#990000] transition-colors truncate">
                    {photo.title}
                  </h4>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Campus Location & Interactive Google Map */}
        <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-red-50 text-[#990000] flex items-center justify-center shrink-0">
                <MapPin className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Bangladesh University — Campus Map &amp; Route
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  5/B Beribandh Main Road, Adabor, Mohammadpur, Dhaka-1207 • GPS: 23.767065, 90.3449554
                </p>
              </div>
            </div>

            <a
              href={GOOGLE_MAPS_DIR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors shrink-0"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Open Google Maps Directions</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {isOnline ? (
            <div className="w-full h-72 sm:h-96 bg-slate-100">
              <iframe
                title="Bangladesh University Permanent Campus Map"
                src={GOOGLE_MAPS_EMBED_URL}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="p-6 text-center bg-slate-50 space-y-2">
              <MapPin className="w-6 h-6 text-[#990000] mx-auto" />
              <p className="text-xs font-bold text-slate-800">
                Offline Mode: Interactive map loads when internet is connected.
              </p>
              <p className="text-[11px] text-slate-500">
                Address: 5/B Beribandh Main Road, Dhaka 1207 (23.767065° N, 90.3449554° E)
              </p>
            </div>
          )}
        </section>
      </main>

      {/* Lightbox Modal for Gallery Photos */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center cursor-pointer"
              aria-label="Close preview"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={selectedPhoto.src}
              alt={selectedPhoto.title}
              className="w-full max-h-[75vh] object-contain bg-slate-950"
            />
            <div className="p-4 flex items-center justify-between gap-2 bg-white">
              <div>
                <h4 className="text-sm font-bold text-slate-900">{selectedPhoto.title}</h4>
                <span className="text-[11px] text-slate-500">{selectedPhoto.tag}</span>
              </div>
              <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                Offline Ready
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CampusLifePageView;
