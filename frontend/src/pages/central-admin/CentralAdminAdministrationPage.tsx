import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  useGetAdminOfficesQuery,
  useDeleteAdminOfficeMutation,
  useGetAdminDocsQuery,
  useDeleteAdminDocMutation,
  AdministrationOffice,
  AdministrationDocument,
} from '../../features/infrastructure/infrastructureApi';
import { useToast } from '../../components/common/Toast';
import {
  Building2,
  FileText,
  Plus,
  Edit2,
  Trash2,
  Search,
} from 'lucide-react';

export const CentralAdminAdministrationPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'documents' ? 'documents' : 'offices';
  const [activeTab, setActiveTab] = useState<'offices' | 'documents'>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'documents') {
      setActiveTab('documents');
    } else if (tab === 'offices') {
      setActiveTab('offices');
    }
  }, [searchParams]);

  const handleTabChange = (tab: 'offices' | 'documents') => {
    setActiveTab(tab);
    setSearchParams(tab === 'documents' ? { tab: 'documents' } : {});
  };

  // ── Queries & Mutations ──────────────────────────────────────────────────
  const { data: officesData, isLoading: isOfficesLoading, refetch: refetchOffices } =
    useGetAdminOfficesQuery();
  const { data: docsData, isLoading: isDocsLoading, refetch: refetchDocs } =
    useGetAdminDocsQuery();

  const [deleteOffice] = useDeleteAdminOfficeMutation();
  const [deleteDoc] = useDeleteAdminDocMutation();

  const handleDeleteOffice = async (off: AdministrationOffice) => {
    if (!window.confirm(`Delete office "${off.name || off.title}"?`)) return;
    try {
      await deleteOffice(off._id || off.id).unwrap();
      showToast('Office deleted successfully', 'success');
      refetchOffices();
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Error deleting office', 'error');
    }
  };

  const handleDeleteDoc = async (doc: AdministrationDocument) => {
    if (!window.confirm(`Delete document guide "${doc.title}"?`)) return;
    try {
      await deleteDoc(doc._id || doc.id).unwrap();
      showToast('Document guide deleted successfully', 'success');
      refetchDocs();
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Error deleting guide', 'error');
    }
  };

  // Filter lists
  const offices = (officesData?.offices || []).filter(o =>
    (o.name || o.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (o.designation || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const documents = (docsData?.documents || []).filter(d =>
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (d.bnTitle || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.dept.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* ── Page Header (Clean, NO subtitles, NO long text) ───────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#990000] tracking-tight">Administration</h1>
          <div className="h-0.5 w-12 bg-[#990000] mt-1" />
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'offices' ? (
            <button
              onClick={() => navigate('/admin/administration/offices/new')}
              className="px-3.5 py-1.5 rounded-lg bg-[#990000] hover:bg-[#800000] text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Office</span>
            </button>
          ) : (
            <button
              onClick={() => navigate('/admin/administration/documents/new')}
              className="px-3.5 py-1.5 rounded-lg bg-[#990000] hover:bg-[#800000] text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Document Guide</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Navigation Tabs & Search Bar ─────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 w-fit">
          <button
            onClick={() => handleTabChange('offices')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'offices'
                ? 'bg-white text-[#990000] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Offices &amp; Leadership ({officesData?.offices?.length || 0})</span>
          </button>
          <button
            onClick={() => handleTabChange('documents')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'documents'
                ? 'bg-white text-[#990000] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Official Documents ({docsData?.documents?.length || 0})</span>
          </button>
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={`Search ${activeTab === 'offices' ? 'offices...' : 'documents...'}`}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#990000]"
          />
        </div>
      </div>

      {/* ── TAB 1: OFFICES & AUTHORITIES ─────────────────────────────────────── */}
      {activeTab === 'offices' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Department / Section</th>
                  <th className="py-3 px-4">Officer / Desk Title</th>
                  <th className="py-3 px-4">Room / Location</th>
                  <th className="py-3 px-4">Contacts</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isOfficesLoading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Loading administration offices...
                    </td>
                  </tr>
                ) : offices.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No administration offices found. Click &quot;Add New Office&quot; to create one.
                    </td>
                  </tr>
                ) : (
                  offices.map((off, idx) => (
                    <tr key={off._id || off.id || idx} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-400">{off.order || idx + 1}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            off.type === 'leadership'
                              ? 'bg-purple-50 text-purple-700 border border-purple-200'
                              : 'bg-blue-50 text-blue-700 border border-blue-200'
                          }`}
                        >
                          {off.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{off.department}</td>
                      <td className="py-3 px-4">
                        {off.name ? (
                          <div>
                            <div className="font-bold text-slate-900">{off.name}</div>
                            <div className="text-slate-500 text-[11px]">{off.designation}</div>
                          </div>
                        ) : (
                          <div className="font-bold text-slate-900">{off.title}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-mono">
                        {off.room || off.location || '—'}
                      </td>
                      <td className="py-3 px-4 space-y-0.5">
                        <div className="text-slate-800 font-mono text-[11px]">{off.email}</div>
                        <div className="text-slate-500 font-mono text-[10px]">
                          {Array.isArray(off.phones) ? off.phones.join(', ') : '—'}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => navigate(`/admin/administration/offices/${off._id || off.id}/edit`)}
                            className="p-1.5 rounded hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                            title="Edit Office"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteOffice(off)}
                            className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                            title="Delete Office"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB 2: DOCUMENTS & GUIDES ────────────────────────────────────────── */}
      {activeTab === 'documents' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Document Title</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Collection Desk</th>
                  <th className="py-3 px-4">Timeline</th>
                  <th className="py-3 px-4">Fee</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isDocsLoading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Loading official document guides...
                    </td>
                  </tr>
                ) : documents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No document guides found. Click &quot;Add Document Guide&quot; to create one.
                    </td>
                  </tr>
                ) : (
                  documents.map((doc, idx) => (
                    <tr key={doc._id || doc.id || idx} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-400">{doc.order || idx + 1}</td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{doc.title}</div>
                        {doc.bnTitle && <div className="text-slate-500 text-[11px]">{doc.bnTitle}</div>}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">{doc.dept}</td>
                      <td className="py-3 px-4 text-slate-600">
                        <div>{doc.collectionDesk}</div>
                        <div className="text-slate-400 text-[10px] mt-0.5">
                          Officer: {doc.contactPerson} ({doc.contactPhone})
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                          {doc.timeline}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-slate-700">
                        {doc.fee || 'Free'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => navigate(`/admin/administration/documents/${doc._id || doc.id}/edit`)}
                            className="p-1.5 rounded hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                            title="Edit Document Guide"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteDoc(doc)}
                            className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                            title="Delete Document Guide"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CentralAdminAdministrationPage;
