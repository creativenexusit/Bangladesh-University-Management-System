import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, Search, ShieldAlert, HeartPulse, Bus, HelpCircle } from 'lucide-react';

interface PhoneDirectoryPageViewProps {
  role?: string;
  onBack?: () => void;
}

export const PhoneDirectoryPageView: React.FC<PhoneDirectoryPageViewProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const handleBack = onBack || (() => navigate('/'));
  const [searchQuery, setSearchQuery] = useState('');

  const contacts = [
    {
      dept: 'জরুরি হেল্পলাইন ও প্রক্টর অফিস',
      name: 'Central Campus Security & Proctorial Body',
      phone: '01700-112233',
      email: 'proctor@bu.edu.bd',
      isEmergency: true,
      icon: ShieldAlert,
    },
    {
      dept: 'মেডিকেল সেন্টার (২৪/৭)',
      name: 'University Healthcare & First Aid Center',
      phone: '01711-445566',
      email: 'medical@bu.edu.bd',
      isEmergency: true,
      icon: HeartPulse,
    },
    {
      dept: 'পরিবহন ও বাস সহায়তা সেল',
      name: 'Campus Fleet Officer (Transport Division)',
      phone: '01822-778899',
      email: 'transport@bu.edu.bd',
      isEmergency: false,
      icon: Bus,
    },
    {
      dept: 'রেজিস্ট্রার ও ভর্তি ইনফো ডেস্ক',
      name: 'Admission Office & Student Records',
      phone: '01933-223344',
      email: 'admission@bu.edu.bd',
      isEmergency: false,
      icon: HelpCircle,
    },
    {
      dept: 'সিএসই ডিপার্টমেন্ট অফিস',
      name: 'Department of Computer Science & Engineering',
      phone: '01644-889900',
      email: 'cse.office@bu.edu.bd',
      isEmergency: false,
      icon: HelpCircle,
    },
    {
      dept: 'আইটি ও ইআরপি সাপোর্ট হেল্পডেস্ক',
      name: 'Software, ERP & Portal Assistance',
      phone: '01511-990011',
      email: 'support@bu.edu.bd',
      isEmergency: false,
      icon: HelpCircle,
    },
  ];

  const filteredContacts = contacts.filter(
    (c) =>
      c.dept.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery)
  );

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] flex flex-col select-none pb-28">
      {/* Sticky Top Header */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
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
                HELPLINE
              </span>
              <h1 className="text-base font-bold text-slate-900 leading-tight">
                Phone Directory
              </h1>
            </div>
          </div>

          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-red-200 bg-red-50 text-[#990000]">
            24/7 HELPLINE
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full max-w-2xl mx-auto px-4 py-4 space-y-3.5">
        {/* Search bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by department, name or number..."
            className="w-full bg-white border border-slate-300 rounded pl-9 pr-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#990000] font-medium"
          />
        </div>

        {/* Contacts Cards List */}
        <div className="space-y-2.5">
          {filteredContacts.map((contact, idx) => {
            const Icon = contact.icon;
            return (
              <div
                key={idx}
                className={`bg-white rounded p-4 border transition-colors ${
                  contact.isEmergency
                    ? 'border-l-4 border-l-[#990000] border-slate-200'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded flex items-center justify-center shrink-0 border ${
                        contact.isEmergency
                          ? 'bg-red-50 text-[#990000] border-red-200'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 leading-tight truncate">
                        {contact.dept}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                        {contact.name}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-slate-800">
                    {contact.phone}
                  </span>

                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${contact.email}`}
                      className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors border border-slate-200"
                      title="Send Email"
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={`tel:${contact.phone}`}
                      className="flex items-center gap-1 font-bold text-xs text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded transition-colors"
                    >
                      <Phone className="w-3 h-3 text-emerald-600" />
                      <span>Call</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PhoneDirectoryPageView;
