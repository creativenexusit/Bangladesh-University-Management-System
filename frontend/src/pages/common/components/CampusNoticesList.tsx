import React from 'react';
import { Radio, ChevronRight } from 'lucide-react';

interface NoticeItem {
  id: number;
  tag: string;
  tagColor: string;
  title: string;
  date: string;
  author: string;
  pinned: boolean;
}

export const CampusNoticesList: React.FC = () => {
  const campusNotices: NoticeItem[] = [
    {
      id: 1,
      tag: 'EXAMINATION',
      tagColor: 'text-red-700 bg-red-50 border-red-200',
      title: 'Spring 2026 Final Semester Examination Schedule Published',
      date: 'Today, 10:30 AM',
      author: 'Office of the Controller of Examinations',
      pinned: true,
    },
    {
      id: 2,
      tag: 'ACADEMIC',
      tagColor: 'text-slate-700 bg-slate-100 border-slate-200',
      title: 'Batch 56 & 57 Routine Matrix Update with Lab-302 Realignment',
      date: 'Yesterday',
      author: 'Dept. Routine Committee',
      pinned: false,
    },
    {
      id: 3,
      tag: 'CLEARANCE',
      tagColor: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      title: 'Admit Card Digital Clearance Open on Student Portal',
      date: '2 days ago',
      author: 'Accounts & Registration Section',
      pinned: false,
    },
  ];

  return (
    <div className="space-y-3">
      <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
        <Radio className="w-4 h-4 text-[#990000]" />
        Official University Notices & Circulars
      </h3>
      <div className="grid gap-2.5">
        {campusNotices.map(notice => (
          <div
            key={notice.id}
            className="bg-white border border-slate-200 hover:border-[#990000] rounded p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${notice.tagColor}`}>
                  {notice.tag}
                </span>
                {notice.pinned && (
                  <span className="text-[10px] font-bold text-[#990000] bg-red-50 px-1.5 py-0.5 rounded border border-red-200">
                    PINNED
                  </span>
                )}
                <span className="text-[11px] text-slate-400">{notice.date}</span>
              </div>
              <h4 className="text-xs md:text-sm font-bold text-slate-900">{notice.title}</h4>
              <p className="text-[11px] text-slate-500">
                Issued by: {notice.author}
              </p>
            </div>
            <button className="self-start md:self-center px-3 py-1 bg-slate-50 hover:bg-red-50 hover:text-[#990000] border border-slate-200 hover:border-red-200 text-slate-700 text-xs font-semibold rounded transition-colors flex items-center gap-1">
              <span>View Details</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
