import React, { useState, useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  useGetAdminOfficesQuery,
  useGetAdminDocsQuery,
} from '../../../features/infrastructure/infrastructureApi';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Copy,
  Check,
} from 'lucide-react';

interface AdministrationPageViewProps {
  role?: string;
  onBack?: () => void;
}

type AdminTab = 'offices' | 'documents';

export const AdministrationPageView: React.FC<AdministrationPageViewProps> = ({
  onBack,
}) => {
  const navigate = useNavigate();
  const params = useParams<{ tab?: string; docId?: string }>();
  const location = useLocation();

  const pathSegments = location.pathname.split('/').filter(Boolean);

  const currentTab: AdminTab =
    params.tab === 'documents' || pathSegments[1] === 'documents'
      ? 'documents'
      : 'offices';

  const activeDocId =
    params.docId || (pathSegments[1] === 'documents' ? pathSegments[2] : undefined);

  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleTabChange = (newTab: AdminTab) => {
    if (newTab === 'offices') {
      navigate('/administration');
    } else {
      navigate(`/administration/${newTab}`);
    }
  };

  const handleOpenDocDetails = (docId: string) => {
    navigate(`/administration/documents/${docId}`);
  };

  const handleBackToDocumentsList = () => {
    navigate('/administration/documents');
  };

  const handleBack =
    onBack ||
    (() => {
      navigate('/');
    });

  const { data: officesData } = useGetAdminOfficesQuery();
  const { data: docsData } = useGetAdminDocsQuery();

  // 1. University Key Authorities & Offices grouped by Department
  const DEFAULT_OFFICE_GROUPS = [
    {
      dept: 'Vice Chancellor',
      cards: [
        {
          id: 'vc',
          type: 'leadership' as const,
          name: 'Prof. Dr. Md. Jahangir Alam',
          designation: 'Vice Chancellor',
          room: 'Room 601, 6th Floor',
          phones: ['0175555 9300', '02-58155101'],
          email: 'vc@bu.edu.bd',
        },
      ],
    },
    {
      dept: 'Registrar',
      cards: [
        {
          id: 'registrar',
          type: 'leadership' as const,
          name: 'Dr. Md. Tariqul Islam',
          designation: 'Registrar',
          room: 'Room 501, 5th Floor',
          phones: ['0175555 9310', '02-58155102'],
          email: 'registrar@bu.edu.bd',
        },
        {
          id: 'sub_registrar',
          type: 'leadership' as const,
          name: 'Md. Aminul Islam',
          designation: 'Deputy / Sub-Registrar',
          room: 'Room 503, 5th Floor',
          phones: ['0175555 9315'],
          email: 'subregistrar@bu.edu.bd',
        },
      ],
    },
    {
      dept: 'Admission',
      cards: [
        {
          id: 'admission',
          type: 'service' as const,
          title: 'Admission Section',
          location: 'Ground Floor, Admission Lounge',
          phones: ['0175555 9301', '0175555 9320'],
          email: 'admission@bu.edu.bd',
        },
      ],
    },
    {
      dept: 'Exam Controller',
      cards: [
        {
          id: 'exam_controller',
          type: 'service' as const,
          title: 'Exam Controller Office',
          location: '2nd Floor, Room 202–205',
          phones: ['0174024 3896', '017555 11975'],
          email: 'controller@bu.edu.bd',
        },
      ],
    },
    {
      dept: 'Accounts',
      cards: [
        {
          id: 'accounts',
          type: 'service' as const,
          title: 'Accounts & Finance',
          location: '1st Floor, Room 103 (Counters 1–4)',
          phones: ['0175555 9327'],
          email: 'director.af@bu.edu.bd',
        },
      ],
    },
  ];

  // 2. University Documents
  const DEFAULT_DOCUMENT_GUIDES = [
    {
      id: 'provisional',
      dept: 'Exam Controller',
      title: 'Provisional Certificate',
      bnTitle: 'সাময়িক সনদপত্র',
      collectionDesk: 'Exam Controller Office (Room 204, Counter 2)',
      contactPerson: 'Md. Shariful Islam',
      contactPhone: '0174024 3896',
      contactEmail: 'controller@bu.edu.bd',
      timeline: '৭-১০ কর্মদিবস',
      steps: [
        'সব সেমিস্টারের সমস্ত ক্রেডিট ও কোর্স সম্পন্ন থাকতে হবে।',
        'ক্লিয়ারেন্স ফরম পূরণ করে বিভাগীয় প্রধান ও লাইব্রেরি সিল নিন।',
        'সনদ ফি প্রদান করে ব্যাংক রশিদসহ আবেদনপত্র জমা দিন।',
        'টোকেন স্লিপ দেখিয়ে সনদপত্র সংগ্রহ করুন।',
      ],
      requiredDocs: [
        'স্টুডেন্ট আইডি কার্ড (মূল ও ফটোকপি)',
        'এসএসসি ও এইচএসসি সনদের ফটোকপি',
        'সর্বশেষ কমপ্লিশন গ্রেডশিট প্রিন্ট',
        'অ্যাকাউন্টস সেকশন ক্লিয়ারেন্স ও ব্যাংক ফি রশিদ',
      ],
    },
    {
      id: 'transcript',
      dept: 'Exam Controller',
      title: 'Official Academic Transcript',
      bnTitle: 'অফিসিয়াল ট্রান্সক্রিপ্ট ও গ্রেডশিট',
      collectionDesk: 'Exam Controller Office (Room 202, Counter 1)',
      contactPerson: 'Kazi Kamrul Hasan',
      contactPhone: '017555 11975',
      contactEmail: 'controller@bu.edu.bd',
      timeline: '৫-৭ কর্মদিবস',
      steps: [
        'এক্সাম কন্ট্রোলার অফিস থেকে Transcript Form সংগ্রহ করুন।',
        'কপির সংখ্যা অনুযায়ী ফি জমা দিন।',
        'ফর্ম ও জমা রশিদ রুম ২০২-এ জমা দিন।',
        'প্রয়োজনে সিলযুক্ত খামে (Sealed Envelope) ট্রান্সক্রিপ্ট সংগ্রহ করুন।',
      ],
      requiredDocs: [
        'স্টুডেন্ট আইডি কার্ডের ফটোকপি',
        'অনলাইন রেজাল্টের কপি / গ্রেডশিট প্রিন্ট',
        'ট্রান্সক্রিপ্ট ফি প্রদানের ব্যাংক রশিদ',
      ],
    },
    {
      id: 'main-certificate',
      dept: 'Registrar',
      title: 'Main Certificate',
      bnTitle: 'মূল সনদপত্র (কনভোকেশন পরবর্তী)',
      collectionDesk: 'Registrar Desk (Room 502)',
      contactPerson: 'Dr. Md. Tariqul Islam',
      contactPhone: '0175555 9310',
      contactEmail: 'registrar@bu.edu.bd',
      timeline: 'কনভোকেশন পরবর্তী সময়ে',
      steps: [
        'কেন্দ্রীয় সমাবর্তন সম্পন্ন হওয়ার পর নোটিশ অনুযায়ী আবেদন করুন।',
        'পূর্বে গৃহীত প্রভিশনাল সার্টিফিকেটটি জমা দিন।',
        'আইডি প্রদর্শন করে মূল সনদপত্র গ্রহণ করুন।',
      ],
      requiredDocs: [
        'মূল প্রভিশনাল সার্টিফিকেট',
        'সমাবর্তন রেজিস্ট্রেশন স্লিপ',
        'জাতীয় পরিচয়পত্র অথবা স্টুডেন্ট আইডি কার্ড',
      ],
    },
    {
      id: 'testimonial',
      dept: 'Department',
      title: 'Testimonial',
      bnTitle: 'প্রশংসাপত্র / চারিত্রিক সনদ',
      collectionDesk: 'Respective Department Office',
      contactPerson: 'Department Coordinator / Head',
      contactPhone: '0175555 9301',
      contactEmail: 'admission@bu.edu.bd',
      timeline: '২-৩ কর্মদিবস',
      steps: [
        'নিজ ডিপার্টমেন্ট অফিসে আবেদন ফরম জমা দিন।',
        'বিভাগীয় প্রধানের স্বাক্ষর নিয়ে প্রশংসাপত্র সংগ্রহ করুন।',
      ],
      requiredDocs: [
        'স্টুডেন্ট আইডি কার্ডের ফটোকপি',
        'সর্বশেষ রেজাল্ট কার্ডের কপি',
      ],
    },
    {
      id: 'moi',
      dept: 'Exam Controller',
      title: 'Medium of Instruction (MOI)',
      bnTitle: 'ইংরেজি মাধ্যমে পাঠদানের প্রত্যয়নপত্র',
      collectionDesk: 'Exam Controller Office (Room 205)',
      contactPerson: 'Mohammad Ali',
      contactPhone: '0174024 3896',
      contactEmail: 'controller@bu.edu.bd',
      timeline: '২-৩ কর্মদিবস',
      steps: [
        'এক্সাম কন্ট্রোলার অফিসে আবেদনপত্র জমা দিন।',
        'নির্ধারিত ফি পরিশোধের রশিদ সংযুক্ত করুন।',
        'অফিসিয়াল প্যাডে মুদ্রিত MOI সার্টিফিকেট সংগ্রহ করুন।',
      ],
      requiredDocs: [
        'স্টুডেন্ট আইডি কার্ড ও ট্রান্সক্রিপ্ট কপি',
        'ফি পরিশোধের ব্যাংক রশিদ',
      ],
    },
    {
      id: 'clearance',
      dept: 'Accounts',
      title: 'Semester Clearance (No-Dues)',
      bnTitle: 'সেমিস্টার ফি ক্লিয়ারেন্স',
      collectionDesk: 'Accounts Section (Room 103)',
      contactPerson: 'Md. Rafiqul Alam',
      contactPhone: '0175555 9327',
      contactEmail: 'director.af@bu.edu.bd',
      timeline: 'তাত্ক্ষণিক',
      steps: [
        'স্টুডেন্ট পোর্টালে মোট ফি ও বকেয়া চেক করুন।',
        'ব্যাংক বা ডিজিটাল পেমেন্টে ফি পরিশোধ করুন।',
        'অ্যাকাউন্টস কাউন্টারে জমা স্লিপ দেখিয়ে ক্লিয়ারেন্স নিশ্চিত করুন।',
      ],
      requiredDocs: [
        'পেমেন্ট স্লিপ / ট্রানজেকশন আইডি',
        'স্টুডেন্ট আইডি নম্বর',
      ],
    },
  ];

  const officeGroups = useMemo(() => {
    if (officesData?.offices && officesData.offices.length > 0) {
      const grouped: Record<string, any[]> = {};
      officesData.offices.forEach(off => {
        const d = off.department || 'Other';
        if (!grouped[d]) grouped[d] = [];
        grouped[d].push({
          id: off.id || off._id,
          type: off.type,
          name: off.name,
          designation: off.designation,
          title: off.title,
          room: off.room,
          location: off.location,
          phones: off.phones || [],
          email: off.email,
        });
      });
      return Object.keys(grouped).map(dept => ({
        dept,
        cards: grouped[dept],
      }));
    }
    return DEFAULT_OFFICE_GROUPS;
  }, [officesData]);

  const documentGuides = useMemo(() => {
    if (docsData?.documents && docsData.documents.length > 0) {
      return docsData.documents.map(d => ({
        id: d.id,
        dept: d.dept,
        title: d.title,
        bnTitle: d.bnTitle || '',
        collectionDesk: d.collectionDesk,
        contactPerson: d.contactPerson,
        contactPhone: d.contactPhone,
        contactEmail: d.contactEmail,
        timeline: d.timeline,
        steps: d.steps || [],
        requiredDocs: d.requiredDocs || [],
      }));
    }
    return DEFAULT_DOCUMENT_GUIDES;
  }, [docsData]);

  // Document groups categorized by department
  const documentGroups = [
    {
      dept: 'Exam Controller',
      items: documentGuides.filter((d) => d.dept === 'Exam Controller'),
    },
    {
      dept: 'Registrar',
      items: documentGuides.filter((d) => d.dept === 'Registrar'),
    },
    {
      dept: 'Department',
      items: documentGuides.filter((d) => d.dept === 'Department'),
    },
    {
      dept: 'Accounts',
      items: documentGuides.filter((d) => d.dept === 'Accounts'),
    },
  ];

  // =========================================================================
  // VIEW MODE 1: DEDICATED DOCUMENT DETAILS SUBPAGE
  // =========================================================================
  if (activeDocId) {
    const selectedDoc =
      documentGuides.find((d) => d.id === activeDocId) || documentGuides[0];

    return (
      <div className="w-full min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans select-none pb-24">
        {/* Sticky Header */}
        <div className="sticky top-0 z-30 bg-white border-b border-slate-200">
          <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
            <button
              onClick={handleBackToDocumentsList}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors border border-slate-200 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <h1 className="text-sm font-bold text-slate-900 truncate">
              {selectedDoc.title}
            </h1>
          </div>
        </div>

        {/* Content */}
        <div className="w-full max-w-3xl mx-auto px-4 py-4 space-y-3 flex-1">
          {/* Location & Contact */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block px-1">
              {selectedDoc.dept}
            </span>

            <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 leading-tight">
                    {selectedDoc.title}
                  </h2>
                  <p className="text-xs text-slate-500 font-medium mt-1">
                    {selectedDoc.collectionDesk}
                  </p>
                  <p className="text-xs text-slate-700 font-medium mt-1">
                    দায়িত্বপ্রাপ্ত: <strong className="text-slate-900">{selectedDoc.contactPerson}</strong>
                  </p>
                </div>

                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md shrink-0">
                  {selectedDoc.timeline}
                </span>
              </div>

              {/* Numbers & email placed below in a clean row */}
              <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
                <a
                  href={`tel:${selectedDoc.contactPhone.replace(/[^0-9]/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold font-mono text-xs border border-emerald-200 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{selectedDoc.contactPhone}</span>
                </a>

                <a
                  href={`mailto:${selectedDoc.contactEmail}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 font-mono text-xs border border-slate-200 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  <span>{selectedDoc.contactEmail}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Steps */}
          <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              ধাপসমূহ
            </h3>
            <ol className="space-y-1.5">
              {selectedDoc.steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                  <span className="w-4 h-4 rounded-full bg-red-50 text-[#990000] border border-red-200 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed font-medium">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Required Documents */}
          <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              প্রয়োজনীয় কাগজপত্র
            </h3>
            <ul className="space-y-1.5">
              {selectedDoc.requiredDocs.map((doc, idx) => (
                <li key={idx} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW MODE 2: MAIN ADMINISTRATION PAGE
  // =========================================================================
  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans select-none pb-24">
      {/* 1. TOP HEADER */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="text-base font-bold text-slate-900 leading-tight">
              Administration
            </h1>
          </div>
        </div>

        {/* 2. TABS */}
        <div className="max-w-3xl mx-auto px-4 flex items-center gap-2 border-t border-slate-100 bg-white py-2">
          <button
            onClick={() => handleTabChange('offices')}
            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${currentTab === 'offices'
                ? 'bg-[#990000] text-white'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 border border-slate-200'
              }`}
          >
            <span>Offices & Authority</span>
          </button>

          <button
            onClick={() => handleTabChange('documents')}
            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${currentTab === 'documents'
                ? 'bg-[#990000] text-white'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 border border-slate-200'
              }`}
          >
            <span>Documents</span>
          </button>
        </div>
      </div>

      {/* 3. BODY CONTENT */}
      <div className="w-full max-w-3xl mx-auto px-4 py-4 space-y-4 flex-1">
        {/* =================================================================== */}
        {/* TAB 1: OFFICES & AUTHORITY                                          */}
        {/* =================================================================== */}
        {currentTab === 'offices' && (
          <div className="space-y-4">
            {officeGroups.map((group) => (
              <div key={group.dept} className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block px-1">
                  {group.dept}
                </span>

                <div className="space-y-2.5">
                  {group.cards.map((card) =>
                    card.type === 'leadership' ? (
                      <div
                        key={card.id}
                        className="bg-white rounded-xl p-4 border border-slate-200 hover:border-slate-300 transition-colors space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h2 className="text-sm font-bold text-slate-900 leading-tight">
                              {card.name}
                            </h2>
                            <p className="text-xs text-slate-500 font-medium mt-1">
                              {card.designation}
                            </p>
                          </div>

                          <span className="text-[11px] font-medium text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-md shrink-0">
                            {card.room}
                          </span>
                        </div>

                        {/* Numbers & Email placed below in a professional row */}
                        <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {(card.phones || []).map((phoneNum: string, pIdx: number) => (
                              <a
                                key={pIdx}
                                href={`tel:${phoneNum.replace(/[^0-9]/g, '')}`}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold font-mono text-xs border border-emerald-200 transition-colors"
                              >
                                <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span>{phoneNum}</span>
                              </a>
                            ))}
                          </div>

                          <a
                            href={`mailto:${card.email}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 font-mono text-xs border border-slate-200 transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span>{card.email}</span>
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div
                        key={card.id}
                        className="bg-white rounded-xl p-4 border border-slate-200 hover:border-slate-300 transition-colors space-y-3"
                      >
                        <div>
                          <h2 className="text-sm font-bold text-slate-900 leading-tight">
                            {card.title}
                          </h2>
                          <p className="text-xs text-slate-500 font-medium mt-1">
                            {card.location}
                          </p>
                        </div>

                        {/* Numbers & Email placed below */}
                        <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {(card.phones || []).map((phoneNum: string, pIdx: number) => (
                              <a
                                key={pIdx}
                                href={`tel:${phoneNum.replace(/[^0-9]/g, '')}`}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold font-mono text-xs border border-emerald-200 transition-colors"
                              >
                                <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span>{phoneNum}</span>
                              </a>
                            ))}
                          </div>

                          <a
                            href={`mailto:${card.email}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 font-mono text-xs border border-slate-200 transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span>{card.email}</span>
                          </a>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            ))}

            {/* Permanent Campus Address Card */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block px-1">
                Campus
              </span>

              <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 leading-tight">
                      Permanent Campus
                    </h2>
                    <p className="text-xs text-slate-500 font-medium mt-1">
                      5/B, Beribandh Main Road, Adabar, Mohammadpur, Dhaka 1207
                    </p>
                  </div>

                  <a
                    href="https://maps.google.com/?q=Bangladesh+University+Permanent+Campus+Adabar+Mohammadpur+Dhaka"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs border border-blue-200 transition-colors shrink-0"
                  >
                    <MapPin className="w-3.5 h-3.5 text-blue-600" />
                    <span>Maps</span>
                    <ExternalLink className="w-3 h-3 text-blue-500" />
                  </a>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <a
                    href="tel:01755559301"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold font-mono text-xs border border-emerald-200 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Operator: 0175555 9301</span>
                  </a>

                  <button
                    onClick={() =>
                      handleCopy('5/B, Beribandh Main Road, Adabar, Mohammadpur, Dhaka 1207')
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 font-semibold text-xs border border-slate-200 transition-colors cursor-pointer"
                  >
                    {copiedText ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                    )}
                    <span>{copiedText ? 'Copied' : 'Copy Address'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: UNIVERSITY DOCUMENTS DIRECTORY                               */}
        {/* =================================================================== */}
        {currentTab === 'documents' && (
          <div className="space-y-4">
            {documentGroups.map((group) => (
              <div key={group.dept} className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block px-1">
                  {group.dept}
                </span>

                <div className="space-y-2">
                  {group.items.map((doc) => (
                    <div
                      key={doc.id}
                      onClick={() => handleOpenDocDetails(doc.id)}
                      className="group bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200 hover:border-[#990000] hover:shadow-sm transition-all duration-200 cursor-pointer flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <h2 className="text-sm font-bold text-slate-900 group-hover:text-[#990000] transition-colors truncate">
                          {doc.title}
                        </h2>
                        <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                          {doc.collectionDesk}
                        </p>
                      </div>

                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#990000] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdministrationPageView;
