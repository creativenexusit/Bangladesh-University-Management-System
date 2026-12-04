import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Users,
  Search,
  Facebook,
  Youtube,
  Globe,
  Phone,
  Building2,
} from 'lucide-react';
import { useGetCampusClubsQuery, CampusClubItem } from '../../../features/campus/campusApi';
import { getDepartmentClubsFromStore } from '../../../features/admin/adminEntityStore';

interface UnifiedClubsPageViewProps {
  onBack?: () => void;
}

export const UnifiedClubsPageView: React.FC<UnifiedClubsPageViewProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const handleBack = onBack || (() => navigate('/'));

  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useGetCampusClubsQuery();

  // Merge backend clubs + local department store clubs (deduplicated by deptCode+name)
  const allClubs = useMemo(() => {
    const serverClubs = data?.clubs || [];
    const localClubs = getDepartmentClubsFromStore();

    const map = new Map<string, CampusClubItem>();

    for (const c of localClubs) {
      const key = `${(c.deptCode || '').toUpperCase()}::${c.name.trim().toLowerCase()}`;
      map.set(key, {
        _id: c.id,
        deptCode: (c.deptCode || 'GENERAL').toUpperCase(),
        name: c.name,
        facebookUrl: c.facebookUrl,
        youtubeUrl: c.youtubeUrl,
        websiteUrl: c.websiteUrl,
        contact1: c.contact1,
        contact2: c.contact2,
      });
    }

    for (const c of serverClubs) {
      const key = `${(c.deptCode || '').toUpperCase()}::${c.name.trim().toLowerCase()}`;
      map.set(key, c);
    }

    return Array.from(map.values()).sort((a, b) =>
      a.deptCode === b.deptCode ? a.name.localeCompare(b.name) : a.deptCode.localeCompare(b.deptCode)
    );
  }, [data]);

  const deptList = useMemo(() => {
    const set = new Set<string>(['ALL']);
    allClubs.forEach((c) => {
      if (c.deptCode) set.add(c.deptCode.toUpperCase());
    });
    return Array.from(set);
  }, [allClubs]);

  const filteredClubs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allClubs.filter((club) => {
      const matchesDept = selectedDept === 'ALL' || club.deptCode.toUpperCase() === selectedDept;
      const matchesQuery =
        !q ||
        club.name.toLowerCase().includes(q) ||
        club.deptCode.toLowerCase().includes(q) ||
        (club.description || '').toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [allClubs, selectedDept, search]);

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col pb-24">
      {/* Sticky Header + Search & Department Filter */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBack}
                className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer"
                title="Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h1 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#990000]" />
                  <span>Campus Clubs Directory</span>
                </h1>
              </div>
            </div>

            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-red-50 text-[#990000] border border-red-200">
              {filteredClubs.length} Clubs
            </span>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search clubs by name or department (e.g., CSE, Robotics, Debate)..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#990000] focus:border-[#990000]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {deptList.map((dept) => (
                <button
                  key={dept}
                  onClick={() => setSelectedDept(dept)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer border whitespace-nowrap shrink-0 ${
                    selectedDept === dept
                      ? 'bg-[#990000] text-white border-[#990000]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {dept === 'ALL' ? 'All Departments' : dept}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="w-full max-w-5xl mx-auto px-4 py-5 space-y-4 flex-1">

        {/* Clubs Grid */}
        {isLoading ? (
          <div className="py-12 text-center text-xs text-slate-500">Loading clubs...</div>
        ) : filteredClubs.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center space-y-1.5">
            <p className="text-sm font-bold text-slate-700">No clubs found</p>
            <p className="text-xs text-slate-500">
              Department Heads and Coordinators can add clubs from Department Details Management.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredClubs.map((club) => (
              <div
                key={club._id}
                className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3 hover:border-[#990000]/40 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">{club.name}</h3>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-red-50 text-[#990000] border border-red-200 shrink-0 uppercase">
                      <Building2 className="w-3 h-3" />
                      {club.deptCode}
                    </span>
                  </div>

                  {club.description && (
                    <p className="text-xs text-slate-600 line-clamp-2">{club.description}</p>
                  )}

                  {/* Contacts */}
                  {(club.contact1?.name || club.contact1?.phone || club.contact2?.name || club.contact2?.phone) && (
                    <div className="space-y-1 pt-1 text-[11px] text-slate-600">
                      {(club.contact1?.name || club.contact1?.phone) && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3 h-3 text-[#990000] shrink-0" />
                          <span className="truncate">
                            {club.contact1.name ? `${club.contact1.name}: ` : ''}
                            {club.contact1.phone}
                          </span>
                        </div>
                      )}
                      {(club.contact2?.name || club.contact2?.phone) && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3 h-3 text-[#990000] shrink-0" />
                          <span className="truncate">
                            {club.contact2.name ? `${club.contact2.name}: ` : ''}
                            {club.contact2.phone}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Social / Web Links */}
                {(club.facebookUrl || club.youtubeUrl || club.websiteUrl) && (
                  <div className="pt-2.5 border-t border-slate-100 flex items-center gap-2">
                    {club.facebookUrl && (
                      <a
                        href={club.facebookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Facebook className="w-3 h-3" /> Facebook
                      </a>
                    )}
                    {club.youtubeUrl && (
                      <a
                        href={club.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded bg-red-50 text-red-700 hover:bg-red-100 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Youtube className="w-3 h-3" /> YouTube
                      </a>
                    )}
                    {club.websiteUrl && (
                      <a
                        href={club.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Globe className="w-3 h-3" /> Web
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default UnifiedClubsPageView;
