import React, { useState, useEffect } from 'react';
import {
  Award,
  Plus,
  Trash2,
  Edit3,
  Facebook,
  Youtube,
  Globe,
  Phone,
  X,
  Check,
  ExternalLink,
} from 'lucide-react';
import {
  DepartmentClubItem,
  getDepartmentClubsFromStore,
  saveDepartmentClub,
  deleteDepartmentClub,
} from '../../../../features/admin/adminEntityStore';
import {
  useUpsertCampusClubMutation,
  useDeleteCampusClubMutation,
} from '../../../../features/campus/campusApi';

interface ClubsTabProps {
  deptCode: string;
}

export const ClubsTab: React.FC<ClubsTabProps> = ({ deptCode }) => {
  const normDept = deptCode.toUpperCase();
  const [clubsList, setClubsList] = useState<DepartmentClubItem[]>(() =>
    getDepartmentClubsFromStore(normDept)
  );
  const [upsertCampusClub] = useUpsertCampusClubMutation();
  const [deleteCampusClubApi] = useDeleteCampusClubMutation();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [clubName, setClubName] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [contact1Name, setContact1Name] = useState('');
  const [contact1Phone, setContact1Phone] = useState('');
  const [contact2Name, setContact2Name] = useState('');
  const [contact2Phone, setContact2Phone] = useState('');

  const refreshList = () => {
    setClubsList(getDepartmentClubsFromStore(normDept));
  };

  useEffect(() => {
    refreshList();
    window.addEventListener('bu-admin-store-updated', refreshList);
    return () => window.removeEventListener('bu-admin-store-updated', refreshList);
  }, [normDept]);

  const resetForm = () => {
    setClubName('');
    setFacebookUrl('');
    setYoutubeUrl('');
    setWebsiteUrl('');
    setContact1Name('');
    setContact1Phone('');
    setContact2Name('');
    setContact2Phone('');
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEdit = (club: DepartmentClubItem) => {
    setEditingId(club.id);
    setClubName(club.name);
    setFacebookUrl(club.facebookUrl || '');
    setYoutubeUrl(club.youtubeUrl || '');
    setWebsiteUrl(club.websiteUrl || '');
    setContact1Name(club.contact1?.name || '');
    setContact1Phone(club.contact1?.phone || '');
    setContact2Name(club.contact2?.name || '');
    setContact2Phone(club.contact2?.phone || '');
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this club?')) {
      deleteDepartmentClub(id);
      if (!id.startsWith('club_')) {
        deleteCampusClubApi(id).catch(() => {});
      }
      refreshList();
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clubName.trim()) return;

    const payload = {
      id: editingId || undefined,
      deptCode: normDept,
      name: clubName.trim(),
      facebookUrl: facebookUrl.trim() || undefined,
      youtubeUrl: youtubeUrl.trim() || undefined,
      websiteUrl: websiteUrl.trim() || undefined,
      contact1: {
        name: contact1Name.trim(),
        phone: contact1Phone.trim(),
      },
      contact2: {
        name: contact2Name.trim(),
        phone: contact2Phone.trim(),
      },
    };

    saveDepartmentClub(payload);
    upsertCampusClub({
      ...payload,
      id: editingId && !editingId.startsWith('club_') ? editingId : undefined,
    }).catch(() => {});

    resetForm();
    refreshList();
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
          <Award className="w-4 h-4 text-[#990000]" />
          Clubs &amp; Societies
        </h2>

        {!isFormOpen && (
          <button
            onClick={() => {
              resetForm();
              setIsFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#990000] hover:bg-[#800000] text-white text-xs font-bold transition shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Club</span>
          </button>
        )}
      </div>

      {/* Todo-style Inline / Pop Add Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSave}
          className="bg-slate-50/80 rounded-xl border border-slate-200 p-4 space-y-3 animate-fade-in"
        >
          <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              {editingId ? 'Edit Club' : 'Add Club'}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {/* Club Name */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Club Name *
              </label>
              <input
                type="text"
                value={clubName}
                onChange={(e) => setClubName(e.target.value)}
                required
                placeholder="Club Name"
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
              />
            </div>

            {/* Social Links Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Facebook className="w-3 h-3 text-blue-600" />
                  <span>Facebook</span>
                </label>
                <input
                  type="url"
                  value={facebookUrl}
                  onChange={(e) => setFacebookUrl(e.target.value)}
                  placeholder="Facebook URL"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Youtube className="w-3 h-3 text-red-600" />
                  <span>YouTube</span>
                </label>
                <input
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="YouTube URL"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Globe className="w-3 h-3 text-emerald-600" />
                  <span>Website</span>
                </label>
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="Website URL"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
                />
              </div>
            </div>

            {/* Contacts Header */}
            <div className="pt-2 border-t border-slate-200/60">
              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-2">
                Contacts (Max 2)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Contact 1 */}
                <div className="bg-white p-2.5 rounded-lg border border-slate-200 space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Contact 1</span>
                  <input
                    type="text"
                    value={contact1Name}
                    onChange={(e) => setContact1Name(e.target.value)}
                    placeholder="Name"
                    className="w-full px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                  />
                  <input
                    type="text"
                    value={contact1Phone}
                    onChange={(e) => setContact1Phone(e.target.value)}
                    placeholder="Phone"
                    className="w-full px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                  />
                </div>

                {/* Contact 2 */}
                <div className="bg-white p-2.5 rounded-lg border border-slate-200 space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Contact 2</span>
                  <input
                    type="text"
                    value={contact2Name}
                    onChange={(e) => setContact2Name(e.target.value)}
                    placeholder="Name"
                    className="w-full px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                  />
                  <input
                    type="text"
                    value={contact2Phone}
                    onChange={(e) => setContact2Phone(e.target.value)}
                    placeholder="Phone"
                    className="w-full px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/60">
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#990000] text-white hover:bg-[#800000] text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{editingId ? 'Update' : 'Save'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Clubs List */}
      <div className="space-y-3">
        {clubsList.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
            No clubs added yet.
          </div>
        ) : (
          clubsList.map((club) => (
            <div
              key={club.id}
              className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-red-50 text-[#990000] border border-red-200 flex items-center justify-center font-bold text-xs shrink-0">
                    <Award className="w-5 h-5 text-[#990000]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 truncate">
                      {club.name}
                    </h4>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {normDept} Department Club
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleEdit(club)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
                    title="Edit club"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(club.id)}
                    className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition cursor-pointer"
                    title="Delete club"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Social Links Row */}
              <div className="flex items-center gap-2 flex-wrap">
                {club.facebookUrl && (
                  <a
                    href={club.facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition"
                  >
                    <Facebook className="w-3.5 h-3.5 text-blue-600" />
                    <span>Facebook</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60 ml-0.5" />
                  </a>
                )}
                {club.youtubeUrl && (
                  <a
                    href={club.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 transition"
                  >
                    <Youtube className="w-3.5 h-3.5 text-red-600" />
                    <span>YouTube</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60 ml-0.5" />
                  </a>
                )}
                {club.websiteUrl && (
                  <a
                    href={club.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition"
                  >
                    <Globe className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Website</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60 ml-0.5" />
                  </a>
                )}
              </div>

              {/* Contacts Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
                {club.contact1?.name && (
                  <div className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200/60">
                    <div className="min-w-0">
                      <span className="font-bold text-slate-800 text-[11px] block truncate">
                        {club.contact1.name}
                      </span>
                      <span className="font-mono text-slate-500 text-[10px] block">
                        {club.contact1.phone || 'No phone'}
                      </span>
                    </div>
                    {club.contact1.phone && (
                      <a
                        href={`tel:${club.contact1.phone}`}
                        className="w-6 h-6 rounded bg-white hover:bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200 transition"
                        title={`Call ${club.contact1.name}`}
                      >
                        <Phone className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
                {club.contact2?.name && (
                  <div className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200/60">
                    <div className="min-w-0">
                      <span className="font-bold text-slate-800 text-[11px] block truncate">
                        {club.contact2.name}
                      </span>
                      <span className="font-mono text-slate-500 text-[10px] block">
                        {club.contact2.phone || 'No phone'}
                      </span>
                    </div>
                    {club.contact2.phone && (
                      <a
                        href={`tel:${club.contact2.phone}`}
                        className="w-6 h-6 rounded bg-white hover:bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200 transition"
                        title={`Call ${club.contact2.name}`}
                      >
                        <Phone className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
