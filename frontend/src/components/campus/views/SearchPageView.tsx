import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Clock, ArrowRight, BookOpen, Bus, FileText, Phone, Building2 } from 'lucide-react';

interface SearchPageViewProps {
  role?: string;
  onBack?: () => void;
  onSelectAction?: (action: string) => void;
}

export const SearchPageView: React.FC<SearchPageViewProps> = ({
  onBack,
  onSelectAction,
}) => {
  const navigate = useNavigate();
  const handleBack = onBack || (() => navigate('/'));
  const [query, setQuery] = useState('');

  const handleAction = (action: string) => {
    if (onSelectAction) {
      onSelectAction(action);
    } else {
      if (action === 'routine') navigate('/routine');
      else if (action === 'bus') navigate('/bus');
      else if (action === 'notice') navigate('/notices');
      else if (action === 'number') navigate('/directory');
      else if (action === 'dept') navigate('/department');
      else if (action === 'course') navigate('/courses');
    }
  };

  const quickLinks = [
    { label: 'Class Routine', action: 'routine', icon: Clock },
    { label: 'Bus Schedule', action: 'bus', icon: Bus },
    { label: 'Exam Routine', action: 'routine', icon: BookOpen },
    { label: 'Notice Board', action: 'notice', icon: FileText },
    { label: 'Phone Directory', action: 'number', icon: Phone },
    { label: 'Departments', action: 'dept', icon: Building2 },
  ];

  const searchResults = [
    { title: 'CSE 2101: Data Structures Routine', category: 'Routine', action: 'routine' },
    { title: 'Bus Route 01: Mirpur-10 to Campus', category: 'Transport', action: 'bus' },
    { title: 'Final Exam Schedule Summer 2026', category: 'Notice', action: 'notice' },
    { title: 'Proctor Office Emergency Contact', category: 'Emergency', action: 'number' },
    { title: 'Course Add/Drop & Waiver Form', category: 'Portal', action: 'course' },
  ].filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col select-none pb-28">
      {/* Sticky Top Search Header */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4 py-2.5 flex items-center gap-2.5">
          <button
            onClick={handleBack}
            className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 shrink-0 cursor-pointer"
            title="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search routine, bus, courses, notices..."
              className="w-full bg-slate-50 border border-slate-300 rounded pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#990000] font-medium transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full max-w-2xl mx-auto px-4 py-4 space-y-4">
        {/* Quick Suggestion Pills */}
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-2 px-1">
            Quick Shortcuts
          </span>
          <div className="flex flex-wrap gap-2">
            {quickLinks.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleAction(item.action)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5 text-[#990000]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Results */}
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-2 px-1">
            {query ? 'Search Results' : 'Trending Searches'}
          </span>

          <div className="space-y-1.5">
            {searchResults.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleAction(item.action)}
                className="w-full bg-white rounded p-3 border border-slate-200 hover:border-[#990000]/40 flex items-center justify-between text-left transition-colors cursor-pointer"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-900 leading-tight">
                    {item.title}
                  </h4>
                  <span className="text-[10px] text-slate-500 font-mono mt-0.5 inline-block">
                    {item.category}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchPageView;
