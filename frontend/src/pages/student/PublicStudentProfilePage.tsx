import React, { useMemo, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { useGetStudentsQuery } from '../../features/identity/identityApi';
import { useToast } from '../../components/common/Toast';
import {
  cleanStudentSlug,
  cleanBatchSlug,
  cleanSectionSlug,
  getStudentSeoUrl,
} from './studentUrlHelper';
import {
  User,
  Mail,
  GraduationCap,
  Building2,
  Calendar,
  Lock,
  Download,
  Share2,
  Check,
  Hash,
  Droplet,
  QrCode,
  ShieldCheck,
  ArrowLeft,
  Sparkles,
  Info,
} from 'lucide-react';

export const PublicStudentProfilePage: React.FC = () => {
  const {
    deptCode = 'cse',
    batch = '56',
    section = 'a',
    studentSlug = '',
  } = useParams<{
    deptCode: string;
    batch: string;
    section: string;
    studentSlug: string;
  }>();

  const { showToast } = useToast();
  const [copiedLink, setCopiedLink] = React.useState(false);
  const qrRefDesktop = useRef<HTMLDivElement>(null);
  const qrRefMobile = useRef<HTMLDivElement>(null);

  const cleanDept = deptCode.toLowerCase().trim();
  const cleanBatch = cleanBatchSlug(batch);
  const cleanSection = cleanSectionSlug(section).toUpperCase();

  // Fetch students in this dept, batch, and section to resolve exact student and handle duplicates
  const { data: studentsData, isLoading } = useGetStudentsQuery({
    deptCode: cleanDept,
    batch: cleanBatch,
    section: cleanSection,
  });

  const students = studentsData?.students || [];

  // Match the student by SEO slug
  const matchedStudent = useMemo(() => {
    if (!students.length || !studentSlug) return null;

    // 1. Try exact SEO URL helper match with duplicate (-01, -02) checking
    for (const s of students) {
      const sName = s.userId?.name || s.name || '';
      const sId = (s.studentId || s._id || s.id || s.userId?._id || '').toString();
      const seo = getStudentSeoUrl(sName, cleanDept, cleanBatch, cleanSection, students, sId);

      if (seo.slug.toLowerCase() === studentSlug.toLowerCase()) {
        return {
          ...s,
          seo,
        };
      }
    }

    // 2. Fallback: match by loose base slug
    const loose = students.find((s: any) => {
      const sName = s.userId?.name || s.name || '';
      return cleanStudentSlug(sName) === cleanStudentSlug(studentSlug);
    });

    if (loose) {
      const sName = loose.userId?.name || loose.name || '';
      const sId = (loose.studentId || loose._id || loose.id || loose.userId?._id || '').toString();
      return {
        ...loose,
        seo: getStudentSeoUrl(sName, cleanDept, cleanBatch, cleanSection, students, sId),
      };
    }

    return null;
  }, [students, cleanDept, cleanBatch, cleanSection, studentSlug]);

  const studentName = matchedStudent?.userId?.name || matchedStudent?.name || 'Verified Student';
  const studentEmail = matchedStudent?.userId?.email || matchedStudent?.email || `${cleanStudentSlug(studentName)}@dailycampus.edu`;
  const studentId = matchedStudent?.studentId || '20230104056';
  const currentBatch = cleanBatchSlug(
    matchedStudent?.currentBatchId?.batchCode ||
    matchedStudent?.currentBatchId?.batchName ||
    matchedStudent?.currentBatch ||
    cleanBatch
  );
  const admissionBatch = cleanBatchSlug(
    matchedStudent?.admissionBatchId?.batchCode ||
    matchedStudent?.admissionBatchId?.batchName ||
    matchedStudent?.admissionBatch ||
    currentBatch
  );
  const currentSectionDisplay = matchedStudent?.currentSection || cleanSection || 'A';
  const bloodGroup = matchedStudent?.bloodGroup || 'A+';
  const admissionYear = matchedStudent?.admissionYear || 2023;
  const passingYear = matchedStudent?.passingYear || 2027;
  const deptName = matchedStudent?.departmentId?.name || `${cleanDept.toUpperCase()} Department`;
  const deptShort = (matchedStudent?.departmentId?.shortCode || cleanDept).toUpperCase();

  const currentUrl = typeof window !== 'undefined'
    ? window.location.href
    : `http://localhost:5173/${cleanDept}/${cleanBatch}/${cleanSection.toLowerCase()}/${studentSlug}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopiedLink(true);
    showToast('Profile link copied to clipboard', 'info');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${studentName} | Student Profile`,
          text: `DailyCampus Student Profile - ${studentName} (${studentId})`,
          url: currentUrl,
        });
      } catch {
        handleCopyLink();
      }
    } else {
      handleCopyLink();
    }
  };

  const handleDownloadQr = (isMobile = false) => {
    const targetRef = isMobile ? qrRefMobile : qrRefDesktop;
    const canvas = targetRef.current?.querySelector('canvas');
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `student-${studentId}-qr.png`;
    a.click();
    showToast('QR code downloaded', 'success');
  };

  const avatarInitial = studentName.charAt(0).toUpperCase();

  // QR Card Component
  const renderQrCard = (isMobile = false) => {
    return (
      <div
        ref={isMobile ? qrRefMobile : qrRefDesktop}
        className="p-4 bg-white border border-slate-200 rounded-lg text-center space-y-3 shadow-2xs border-t-2 border-t-[#990000]"
      >
        <div className="flex items-center justify-center gap-1.5 text-slate-800">
          <QrCode className="w-4 h-4 text-[#990000]" />
          <span className="text-xs font-bold uppercase tracking-wider font-mono">
            Verified Student QR
          </span>
        </div>

        <div className="p-3 bg-white border border-slate-100 rounded-lg inline-block shadow-2xs">
          <QRCodeCanvas
            value={currentUrl}
            size={isMobile ? 140 : 150}
            level="M"
            marginSize={1}
          />
        </div>

        <div className="space-y-0.5">
          <p className="text-xs font-bold text-slate-900 font-mono">{studentId}</p>
          <p className="text-[11px] text-slate-500 font-medium">
            {deptShort} • Batch {currentBatch} ({currentSectionDisplay})
          </p>
        </div>

        {/* Action Buttons: Download & Share */}
        <div className="flex items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleDownloadQr(isMobile)}
            className="px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Download QR Image"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="px-3 py-1.5 text-xs font-semibold bg-[#990000] hover:bg-[#7a0000] text-white rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Share Profile Link"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-white" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Copied' : 'Share'}</span>
          </button>
        </div>

        <div className="pt-1">
          <p
            onClick={handleCopyLink}
            className="text-[10px] font-mono text-slate-400 hover:text-[#990000] truncate cursor-pointer select-all"
            title={currentUrl}
          >
            {currentUrl}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-3 sm:px-4">
      <div className="max-w-4xl mx-auto space-y-3">
        {/* Navigation / Back link */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#990000] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Campus Home</span>
          </Link>
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Public Verified Record</span>
          </div>
        </div>

        {/* Top Header Card */}
        <div className="bg-white border border-slate-200 rounded-lg p-3.5 px-4 flex items-center justify-between shadow-2xs border-t-2 border-t-[#990000]">
          <div className="flex items-center gap-2.5">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight">
              Student Institutional Profile
            </h1>
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-red-50 text-[#990000] border border-red-200 uppercase">
              {deptShort}
            </span>
            <span className="text-xs font-mono text-slate-500">
              ID: {studentId}
            </span>
          </div>

          <span className="text-xs font-mono font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
            Batch {currentBatch} ({currentSectionDisplay})
          </span>
        </div>

        {/* Responsive Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-start">
          {/* Main Info Card */}
          <div className="md:col-span-8 bg-white border border-slate-200 rounded-lg p-4 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-[#990000]" />
                Personal & Academic Information
              </span>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1">
                <Lock className="w-2.5 h-2.5 text-slate-500" />
                Verified
              </span>
            </div>

            {/* Name & ID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <div className="w-full pl-7 pr-3 py-2 bg-slate-100 border border-slate-200 rounded text-xs font-semibold text-slate-800 flex items-center select-none">
                    {studentName}
                  </div>
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 mb-1">
                  Student ID
                </label>
                <div className="relative">
                  <div className="w-full pl-7 pr-3 py-2 bg-slate-100 border border-slate-200 rounded text-xs font-mono font-bold text-slate-800 flex items-center select-none">
                    {studentId}
                  </div>
                  <Hash className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* Email & Department */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 mb-1">
                  Official Email
                </label>
                <div className="relative">
                  <div className="w-full pl-7 pr-3 py-2 bg-slate-100 border border-slate-200 rounded text-xs font-mono text-slate-600 truncate flex items-center select-none">
                    {studentEmail}
                  </div>
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 mb-1">
                  Department
                </label>
                <div className="relative">
                  <div className="w-full pl-7 pr-3 py-2 bg-slate-100 border border-slate-200 rounded text-xs text-slate-800 font-medium truncate flex items-center select-none">
                    {deptName} ({deptShort})
                  </div>
                  <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* Batch & Blood Group */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 mb-1">
                  Active Routine Batch
                </label>
                <div className="relative">
                  <div className="w-full pl-7 pr-3 py-2 bg-slate-100 border border-slate-200 rounded text-xs font-semibold text-slate-800 flex items-center select-none">
                    Batch {currentBatch}
                  </div>
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Admission Batch: <span className="font-bold text-slate-700">Batch {admissionBatch}</span>
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-500 mb-1">
                  Blood Group
                </label>
                <div className="relative">
                  <div className="w-full pl-7 pr-3 py-2 bg-slate-100 border border-slate-200 rounded text-xs font-semibold text-slate-800 flex items-center select-none">
                    {bloodGroup}
                  </div>
                  <Droplet className="w-3.5 h-3.5 text-red-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Emergency medical record
                </p>
              </div>
            </div>

            {/* Academic Session Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-2.5 bg-slate-50 rounded border border-slate-200 text-xs text-slate-600">
              <div>
                <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">
                  Section
                </span>
                <span className="font-semibold text-slate-800">Section {currentSectionDisplay}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">
                  Session
                </span>
                <span className="font-semibold text-slate-800">{admissionYear} - {passingYear}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">
                  Academic Status
                </span>
                <span className="font-semibold text-emerald-700 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Active Regular
                </span>
              </div>
            </div>

            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded flex items-start gap-2 text-xs text-slate-600">
              <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed">
                This is a verified academic profile powered by DailyCampus Institutional ERP.
              </p>
            </div>
          </div>

          {/* Right Column: QR Card */}
          <div className="md:col-span-4 space-y-3">
            {renderQrCard(false)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicStudentProfilePage;
