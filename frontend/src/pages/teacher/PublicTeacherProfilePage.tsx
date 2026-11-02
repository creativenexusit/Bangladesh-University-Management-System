import React, { useMemo, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { useGetTeachersQuery } from '../../features/identity/identityApi';
import { useToast } from '../../components/common/Toast';
import { cleanTeacherSlug, cleanDesignationSlug, getTeacherSeoUrl } from './teacherUrlHelper';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Clock,
  Sparkles,
  Award,
  ArrowLeft,
  Share2,
  Download,
  Check,
  Building2,
  BookOpen,
} from 'lucide-react';

export const PublicTeacherProfilePage: React.FC = () => {
  const { deptCode = 'cse', teacherSlug = '', designationSlug = '' } = useParams<{
    deptCode: string;
    teacherSlug: string;
    designationSlug?: string;
  }>();
  const navigate = useNavigate();

  const { showToast } = useToast();
  const [copied, setCopied] = React.useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  // Fetch all teachers in department to resolve the specific teacher by SEO slug
  const { data: teachersData, isLoading } = useGetTeachersQuery();

  const teachers = teachersData?.teachers || [];

  // Match teacher by department and SEO slug
  const matchedTeacher = useMemo(() => {
    if (!teachers.length || !teacherSlug) return null;

    const normalizedDept = deptCode.toLowerCase();
    const deptTeachers = teachers.filter((t: any) => {
      const code = (t.departmentId?.shortCode || t.deptCode || 'cse').toLowerCase();
      return code === normalizedDept;
    });

    // Match by SEO URL helper
    for (const t of deptTeachers) {
      const tName = t.userId?.name || t.name || '';
      const tDesig = t.designation || '';
      const tId = (t._id || t.userId?._id || '').toString();
      const seo = getTeacherSeoUrl(tName, tDesig, normalizedDept, deptTeachers, tId);

      if (seo.slug === teacherSlug.toLowerCase()) {
        return {
          ...t,
          seo,
        };
      }
    }

    // Fallback: match by loose slug
    const looseMatch = deptTeachers.find((t: any) => {
      const tName = t.userId?.name || t.name || '';
      return cleanTeacherSlug(tName) === cleanTeacherSlug(teacherSlug);
    });

    if (looseMatch) {
      return {
        ...looseMatch,
        seo: getTeacherSeoUrl(
          looseMatch.userId?.name || looseMatch.name || '',
          looseMatch.designation || '',
          normalizedDept,
          deptTeachers,
          looseMatch._id
        ),
      };
    }

    return null;
  }, [teachers, deptCode, teacherSlug]);

  const teacherName = matchedTeacher?.userId?.name || matchedTeacher?.name || 'Prof. Dr. Rafiqul Islam';
  const designation = matchedTeacher?.designation || 'Associate Professor';
  const departmentName = matchedTeacher?.departmentId?.name || `${deptCode.toUpperCase()} Department`;
  const email = matchedTeacher?.officialEmail || matchedTeacher?.userId?.email || `${cleanTeacherSlug(teacherName)}@bu.edu.bd`;
  const phone = matchedTeacher?.phone || '+880 1712-345678';
  const roomNumber = matchedTeacher?.roomNumber || 'Room-402, Academic Building 2';
  const initials = matchedTeacher?.initials || 'MRI';
  const facultyCode = matchedTeacher?.facultyCode || 'CSE-FAC-012';
  const officeHours = matchedTeacher?.officeHours || 'Sun & Tue: 2:00 PM - 4:00 PM | Wed: 11:30 AM - 1:00 PM';
  const bio = matchedTeacher?.bio || 'Teaching and conducting research at Bangladesh University.';
  const researchInterests = matchedTeacher?.researchInterests || 'Distributed Systems, Machine Learning, Cloud Computing';

  const currentUrl = typeof window !== 'undefined' ? window.location.href : `http://localhost:5173/${deptCode}/${teacherSlug}/${designationSlug}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    showToast('Profile link copied to clipboard', 'info');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${teacherName} — Faculty Profile`,
          text: `${teacherName}, ${designation} at Bangladesh University`,
          url: currentUrl,
        });
      } catch {
        handleCopyLink();
      }
    } else {
      handleCopyLink();
    }
  };

  const handleDownloadQr = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `${cleanTeacherSlug(teacherName)}-qr.png`;
    a.click();
    showToast('QR code downloaded', 'success');
  };

  const avatarInitial = teacherName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-12">
      {/* Top University Brand Bar */}
      <header className="bg-[#990000] text-white border-b border-[#800000] sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 h-12 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-sm tracking-tight hover:opacity-90">
            <Building2 className="w-4 h-4 text-red-200" />
            <span>Bangladesh University</span>
          </Link>

          <Link
            to={`/department/${deptCode.toLowerCase()}/faculty`}
            className="text-xs text-white/90 hover:text-white flex items-center gap-1 font-medium bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Faculty List</span>
          </Link>
        </div>
      </header>

      {/* Main Profile Container */}
      <main className="max-w-4xl mx-auto px-4 pt-4 sm:pt-6 space-y-3 sm:space-y-4">
        {/* Top Navigation Row: Left = Back Button, Right = Share & QR Code */}
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs transition-colors cursor-pointer text-xs font-bold shrink-0"
            title="Back"
          >
            <ArrowLeft className="w-4 h-4 text-slate-700" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleShare}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              title="Share Profile"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Share'}</span>
            </button>

            <button
              onClick={handleDownloadQr}
              className="px-3 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              title="Download QR Code"
            >
              <Download className="w-3.5 h-3.5" />
              <span>QR Code</span>
            </button>
          </div>
        </div>

        {/* Profile Header Card */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-2xs border-t-3 border-t-[#990000]">
          <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
            <div className="w-14 h-14 rounded-full bg-red-50 border border-[#990000]/20 flex items-center justify-center text-xl font-bold text-[#990000] shrink-0 shadow-inner">
              {avatarInitial}
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                {teacherName}
              </h1>
              <p className="text-xs text-[#990000] font-semibold">{designation}</p>
              <p className="text-[11px] text-slate-500">{departmentName}</p>
            </div>
          </div>

          {/* Quick Badges Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 text-xs">
            <div className="p-2 rounded bg-slate-50 border border-slate-100">
              <span className="text-[10px] uppercase font-mono text-slate-400 block font-bold">Initials</span>
              <span className="font-bold text-slate-800 font-mono text-xs">{initials}</span>
            </div>
            <div className="p-2 rounded bg-slate-50 border border-slate-100">
              <span className="text-[10px] uppercase font-mono text-slate-400 block font-bold">Faculty Code</span>
              <span className="font-bold text-slate-800 font-mono text-xs">{facultyCode}</span>
            </div>
            <div className="p-2 rounded bg-slate-50 border border-slate-100">
              <span className="text-[10px] uppercase font-mono text-slate-400 block font-bold">Chamber</span>
              <span className="font-bold text-slate-800 text-xs truncate block">{roomNumber}</span>
            </div>
            <div className="p-2 rounded bg-slate-50 border border-slate-100">
              <span className="text-[10px] uppercase font-mono text-slate-400 block font-bold">Department</span>
              <span className="font-bold text-[#990000] text-xs font-mono uppercase">{deptCode}</span>
            </div>
          </div>
        </div>

        {/* 2-Column Details Grid: On mobile (phone), Contact Card appears first! */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* Main Details (8 of 12 cols): On mobile order-2, on desktop order-1 */}
          <div className="order-2 md:order-1 md:col-span-8 space-y-4">
            {/* Consultation Schedule Box */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-2xs space-y-2">
              <div className="flex items-center gap-1.5 text-[#990000] font-bold text-xs uppercase font-mono">
                <Clock className="w-3.5 h-3.5" />
                <span>Consultation & Advising Hours</span>
              </div>
              <p className="text-xs text-slate-800 font-medium bg-red-50/50 p-2.5 rounded border border-red-100">
                {officeHours}
              </p>
            </div>

            {/* Research & Specialization */}
            {researchInterests && (
              <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-2xs space-y-2">
                <div className="flex items-center gap-1.5 text-slate-800 font-bold text-xs uppercase font-mono">
                  <Sparkles className="w-3.5 h-3.5 text-[#990000]" />
                  <span>Research Specialization</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {researchInterests.split(',').map((tag: string, i: number) => (
                    <span
                      key={i}
                      className="text-xs px-2.5 py-1 rounded bg-slate-100 text-slate-800 border border-slate-200"
                    >
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Academic Bio / Statement */}
            {bio && (
              <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-2xs space-y-2">
                <div className="flex items-center gap-1.5 text-slate-800 font-bold text-xs uppercase font-mono">
                  <BookOpen className="w-3.5 h-3.5 text-[#990000]" />
                  <span>Academic Statement</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                  {bio}
                </p>
              </div>
            )}

            {/* QR Code Box (Mobile view: at bottom) */}
            <div className="block md:hidden bg-white border border-slate-200 rounded-lg p-4 shadow-2xs text-center space-y-3">
              <h3 className="text-xs font-bold text-slate-800 uppercase font-mono">
                Scan Profile QR
              </h3>

              <div className="flex justify-center p-2 bg-white rounded border border-slate-200 shadow-2xs inline-block mx-auto">
                <QRCodeCanvas
                  value={currentUrl}
                  size={120}
                  level="M"
                  marginSize={1}
                />
              </div>

              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>Download</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-[#990000] hover:bg-[#7a0000] text-white rounded transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Share2 className="w-3 h-3" />
                  <span>Share</span>
                </button>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <p className="text-[10px] font-mono text-slate-400 truncate select-all" title={currentUrl}>
                  {currentUrl}
                </p>
              </div>
            </div>
          </div>

          {/* Right Sidebar (4 of 12 cols): On mobile order-1 (Contact Details comes FIRST!) */}
          <div className="order-1 md:order-2 md:col-span-4 space-y-4">
            {/* Contact Card */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-2xs space-y-3">
              <h3 className="text-xs font-bold text-slate-800 uppercase font-mono border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#990000]" />
                <span>Direct Contact</span>
              </h3>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded bg-slate-50 border border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-mono uppercase">Official Email</span>
                  <a
                    href={`mailto:${email}`}
                    className="font-medium text-[#990000] hover:underline break-all"
                  >
                    {email}
                  </a>
                </div>

                <div className="p-2.5 rounded bg-slate-50 border border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-mono uppercase">Hotline / Phone</span>
                  <a href={`tel:${phone}`} className="font-medium text-slate-800 hover:text-[#990000]">
                    {phone}
                  </a>
                </div>

                <div className="p-2.5 rounded bg-slate-50 border border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-mono uppercase">Office Chamber</span>
                  <span className="font-medium text-slate-800 block">{roomNumber}</span>
                </div>
              </div>
            </div>

            {/* QR Code Box (Desktop view: inside sidebar) */}
            <div className="hidden md:block bg-white border border-slate-200 rounded-lg p-4 shadow-2xs text-center space-y-3">
              <h3 className="text-xs font-bold text-slate-800 uppercase font-mono">
                Scan Profile QR
              </h3>

              <div ref={qrRef} className="flex justify-center p-2 bg-white rounded border border-slate-200 shadow-2xs inline-block mx-auto">
                <QRCodeCanvas
                  value={currentUrl}
                  size={120}
                  level="M"
                  marginSize={1}
                />
              </div>

              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>Download</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-[#990000] hover:bg-[#7a0000] text-white rounded transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Share2 className="w-3 h-3" />
                  <span>Share</span>
                </button>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <p className="text-[10px] font-mono text-slate-400 truncate select-all" title={currentUrl}>
                  {currentUrl}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PublicTeacherProfilePage;
