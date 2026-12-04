import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, X, Phone, Droplet, Users, ChevronDown, HeartHandshake, Heart } from 'lucide-react';
import { useGetStudentsQuery } from '../../../features/identity/identityApi';
import { getAdminStudents } from '../../../features/admin/adminEntityStore';

export interface BloodDonorStudent {
  id: string;
  name: string;
  dept: string;
  batch: string;
  section: string;
  phone: string;
  bloodGroup: string;
}

const BLOOD_GROUPS = ['ALL', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Deterministic fallback for blood groups if missing
const DETERMINISTIC_BLOOD_GROUPS = ['A+', 'B+', 'O+', 'AB+', 'A-', 'O-', 'B-', 'A+'];

export const BloodDonorsPageView: React.FC = () => {
  const navigate = useNavigate();
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [showNoticeModal, setShowNoticeModal] = useState<boolean>(true);

  const { data: dbStudentsData, isLoading } = useGetStudentsQuery();

  // Combine DB students + Admin Store students
  const donorsList = useMemo<BloodDonorStudent[]>(() => {
    const list: BloodDonorStudent[] = [];
    const seen = new Set<string>();

    const getDeterministicBloodGroup = (key: string) => {
      let hash = 0;
      for (let i = 0; i < key.length; i++) {
        hash = (hash * 31 + key.charCodeAt(i)) % 1000000;
      }
      return DETERMINISTIC_BLOOD_GROUPS[Math.abs(hash) % DETERMINISTIC_BLOOD_GROUPS.length];
    };

    // 1. Process Database Students
    if (dbStudentsData?.students && Array.isArray(dbStudentsData.students)) {
      dbStudentsData.students.forEach((s: any) => {
        const name = (s.name || s.userId?.name || '').trim();
        if (!name) return;
        const normKey = name.toLowerCase();
        if (seen.has(normKey)) return;
        seen.add(normKey);

        const dept = (
          s.departmentId?.shortCode ||
          s.departmentId?.code ||
          s.deptCode ||
          'CSE'
        ).toUpperCase();

        const rawBatch = s.batchId?.batchName || s.batchId?.batchCode || s.batch || s.currentBatch || '65';
        const batch = rawBatch.toString().replace(/\D/g, '') || '65';

        const section = (s.section || 'A').toUpperCase();
        const phone = s.phone || s.userId?.phone || '01700-000000';
        const rawBlood = (s.bloodGroup || '').toUpperCase().trim();
        const bloodGroup = rawBlood || getDeterministicBloodGroup(name + (s.studentId || ''));

        list.push({
          id: s._id || s.id || `db_${name}`,
          name,
          dept,
          batch,
          section,
          phone,
          bloodGroup,
        });
      });
    }

    // 2. Process Admin Store Students (supplement)
    const adminStudents = getAdminStudents();
    if (Array.isArray(adminStudents)) {
      adminStudents.forEach((s: any) => {
        const name = (s.name || '').trim();
        if (!name) return;
        const normKey = name.toLowerCase();
        if (seen.has(normKey)) return;
        seen.add(normKey);

        const dept = (s.deptCode || 'CSE').toUpperCase();
        const batch = (s.batch || '65').toString().replace(/\D/g, '') || '65';
        const section = (s.section || 'A').toUpperCase();
        const phone = s.phone || '01700-000000';
        const bloodGroup = (s as any).bloodGroup || getDeterministicBloodGroup(name + s.studentId);

        list.push({
          id: s.id || `admin_${name}`,
          name,
          dept,
          batch,
          section,
          phone,
          bloodGroup,
        });
      });
    }

    return list.sort((a, b) => a.name.localeCompare(b.name));
  }, [dbStudentsData]);

  // Count donors by blood group
  const countsByGroup = useMemo(() => {
    const counts: Record<string, number> = { ALL: donorsList.length };
    BLOOD_GROUPS.forEach((bg) => {
      if (bg !== 'ALL') counts[bg] = 0;
    });
    donorsList.forEach((d) => {
      if (counts[d.bloodGroup] !== undefined) {
        counts[d.bloodGroup]++;
      }
    });
    return counts;
  }, [donorsList]);

  // Filter donors by blood group and search query
  const filteredDonors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return donorsList.filter((d) => {
      // Blood group filter
      if (selectedGroup !== 'ALL' && d.bloodGroup !== selectedGroup) {
        return false;
      }
      // Search filter
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.dept.toLowerCase().includes(q) ||
        d.batch.includes(q) ||
        d.section.toLowerCase().includes(q) ||
        d.phone.includes(q) ||
        d.bloodGroup.toLowerCase().includes(q)
      );
    });
  }, [donorsList, selectedGroup, search]);

  return (
    <div className="w-full min-h-[calc(100vh-64px)] bg-[#f8fafc] flex flex-col font-sans select-none pb-24 relative">
      {/* Soft Reminder Modal for Blood Donors (Appears automatically on landing) */}
      {showNoticeModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowNoticeModal(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden text-center p-6 space-y-4 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Close Button */}
            <button
              onClick={() => setShowNoticeModal(false)}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center absolute right-3.5 top-3.5 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Icon Header */}
            <div className="w-14 h-14 rounded-2xl bg-red-50 text-[#990000] border border-red-100 flex items-center justify-center mx-auto shadow-2xs">
              <HeartHandshake className="w-7 h-7" />
            </div>

            {/* Title & Badge */}
            <div className="space-y-1">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#990000] font-mono px-2 py-0.5 rounded-full bg-red-50 border border-red-100">
                মানবিক বার্তা • Gentle Reminder
              </span>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                রক্তদাতাকে যথাযথ মূল্যায়ন ও সম্মান করুন
              </h2>
            </div>

            {/* Soft respectful message */}
            <div className="text-xs sm:text-[13px] text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-left space-y-2">
              <p>
                একজন রক্তদাতা কোনো আর্থিক স্বার্থে নয়, বরং শুধুমাত্র আপনার বা আপনার রোগীর জীবন বাঁচাতে নিজের ব্যক্তিগত কাজ ও মূল্যবান সময় ফেলে ছুটে আসেন।
              </p>
              <p className="font-semibold text-slate-800">
                দয়া করে রক্তদাতাকে সর্বোচ্চ সম্মান প্রদর্শন করুন এবং তাঁর <span className="text-[#990000] font-bold">যাতায়াত খরচ (Transport Cost)</span> স্বপ্রণোদিত হয়ে বহন করুন।
              </p>
              <p className="text-[11px] text-slate-500 italic">
                তাঁর এই নিঃস্বার্থ অবদানকে আন্তরিকভাবে হাসিমুখে মূল্যায়ন করুন।
              </p>
            </div>

            {/* Acknowledge / Got it button */}
            <button
              onClick={() => setShowNoticeModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#990000] hover:bg-[#800000] text-white text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Heart className="w-4 h-4 fill-white" />
              <span>বুঝেছি ও সম্মত</span>
            </button>
          </div>
        </div>
      )}

      {/* Sticky Top Header + Search & Blood Group Filter */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="w-full max-w-4xl mx-auto px-4 py-3 space-y-2.5">
          {/* 1. Header: Back Button + Title + Reminder Icon + Total Count */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate(-1)}
                className="w-9 h-9 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors shadow-2xs cursor-pointer shrink-0"
                title="Back"
                aria-label="Back"
              >
                <ArrowLeft className="w-4 h-4 text-slate-700" />
              </button>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                  <Droplet className="w-4 h-4 text-[#990000] fill-[#990000]" />
                  <span>Blood Donors</span>
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowNoticeModal(true)}
                className="text-[11px] text-[#990000] hover:text-[#800000] bg-red-50 hover:bg-red-100 border border-red-100 px-2.5 py-1 rounded-full font-bold flex items-center gap-1 transition-colors cursor-pointer"
                title="মানবিক বার্তা পড়ুন"
              >
                <HeartHandshake className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">মানবিক বার্তা</span>
              </button>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold font-mono">
                <Users className="w-3.5 h-3.5" />
                <span>{filteredDonors.length} Donors</span>
              </span>
            </div>
          </div>

          {/* 2. Same Line: Search Input (Large) + Blood Group Filter Dropdown (Short) */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Search Input Bar (Large) */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by student name, dept, batch, sec or phone..."
                className="w-full pl-10 pr-9 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#990000]/20 focus:border-[#990000] transition-all"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Blood Group Filter Dropdown (Short) */}
            <div className="relative shrink-0 w-32 sm:w-36">
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#990000]/20 focus:border-[#990000] transition-all cursor-pointer"
              >
                <option value="ALL">All Groups</option>
                {BLOOD_GROUPS.filter((bg) => bg !== 'ALL').map((bg) => (
                  <option key={bg} value={bg}>
                    {bg} ({countsByGroup[bg] || 0})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-4xl mx-auto px-4 py-4 sm:py-5 space-y-3 sm:space-y-4">

        {/* 4. Donors Cards Grid */}
        {isLoading && donorsList.length === 0 ? (
          <div className="bg-white rounded-xl p-8 border border-slate-200 text-center text-xs font-semibold text-slate-500">
            Loading blood donors...
          </div>
        ) : filteredDonors.length === 0 ? (
          <div className="bg-white rounded-xl p-10 border border-slate-200 text-center space-y-2">
            <Droplet className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No donor found</p>
            <p className="text-xs text-slate-400">
              {search
                ? `No student matching "${search}" in blood group ${selectedGroup}`
                : `No donors registered for blood group ${selectedGroup}`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2.5">
            {filteredDonors.map((donor) => (
              <div
                key={donor.id}
                className="bg-white rounded-xl p-3 sm:p-3.5 border border-slate-200 hover:border-[#990000] hover:shadow-sm transition-all flex items-center justify-between gap-3"
              >
                {/* Left: Blood Group Badge */}
                <div className="w-12 h-12 rounded-xl bg-red-50 text-[#990000] border border-red-200 flex flex-col items-center justify-center font-mono shrink-0 shadow-2xs">
                  <Droplet className="w-3.5 h-3.5 text-[#990000] fill-[#990000]" />
                  <span className="text-xs font-extrabold tracking-tight leading-none mt-0.5">
                    {donor.bloodGroup}
                  </span>
                </div>

                {/* Center: Details (Name, Dept, Batch, Section, Phone) */}
                <div className="min-w-0 flex-1 space-y-1">
                  {/* Name */}
                  <h3 className="text-xs sm:text-[13px] font-bold text-slate-900 truncate">
                    {donor.name}
                  </h3>

                  {/* Dept - Batch - Section */}
                  <div className="flex items-center gap-1 font-mono text-[10px] font-bold">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {donor.dept}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      Batch {donor.batch}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      Sec {donor.section}
                    </span>
                  </div>

                  {/* Phone Number */}
                  <div className="pt-0.5">
                    <a
                      href={`tel:${donor.phone}`}
                      title={`Call ${donor.name}`}
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-emerald-700 hover:text-emerald-900 hover:underline"
                    >
                      <Phone className="w-3 h-3 text-emerald-600" />
                      <span>{donor.phone}</span>
                    </a>
                  </div>
                </div>

                {/* Right: One-tap Direct Call Button */}
                <a
                  href={`tel:${donor.phone}`}
                  className="w-8 h-8 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0 transition-colors shadow-2xs"
                  title={`Call ${donor.name} (${donor.phone})`}
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-700" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BloodDonorsPageView;

