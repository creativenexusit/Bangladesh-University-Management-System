import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  useGetAdminDocsQuery,
  useCreateAdminDocMutation,
  useUpdateAdminDocMutation,
  AdministrationDocument,
} from '../../features/infrastructure/infrastructureApi';
import { useToast } from '../../components/common/Toast';
import {
  ArrowLeft,
  FileText,
  Save,
  Plus,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Clock,
  DollarSign,
  CheckCircle2,
} from 'lucide-react';

export const CentralAdminDocFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);
  const { showToast } = useToast();

  const { data: docsData, isLoading: isFetchingDocs } = useGetAdminDocsQuery();
  const [createDoc, { isLoading: isCreating }] = useCreateAdminDocMutation();
  const [updateDoc, { isLoading: isUpdating }] = useUpdateAdminDocMutation();

  const [formData, setFormData] = useState({
    title: '',
    bnTitle: '',
    dept: 'Exam Controller',
    collectionDesk: '',
    contactPerson: '',
    contactPhone: '',
    contactEmail: '',
    timeline: '৫-৭ কর্মদিবস',
    fee: '৳ 500',
    order: 1,
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
  });

  const [steps, setSteps] = useState<string[]>([
    'সব সেমিস্টারের সমস্ত ক্রেডিট ও কোর্স সম্পন্ন থাকতে হবে।',
    'ক্লিয়ারেন্স ফরম পূরণ করে বিভাগীয় প্রধান ও লাইব্রেরি সিল নিন।',
    'সনদ ফি প্রদান করে ব্যাংক রশিদসহ আবেদনপত্র জমা দিন।',
    'টোকেন স্লিপ দেখিয়ে সনদপত্র সংগ্রহ করুন।',
  ]);

  const [requiredDocs, setRequiredDocs] = useState<string[]>([
    'স্টুডেন্ট আইডি কার্ড (মূল ও ফটোকপি)',
    'সর্বশেষ কমপ্লিশন গ্রেডশিট প্রিন্ট',
    'অ্যাকাউন্টস সেকশন ক্লিয়ারেন্স ও ব্যাংক ফি রশিদ',
  ]);

  // Load existing doc if editing
  useEffect(() => {
    if (isEditing && docsData?.documents) {
      const existing = docsData.documents.find(
        d => d._id === id || d.id === id
      );
      if (existing) {
        setFormData({
          title: existing.title || '',
          bnTitle: existing.bnTitle || '',
          dept: existing.dept || 'Exam Controller',
          collectionDesk: existing.collectionDesk || '',
          contactPerson: existing.contactPerson || '',
          contactPhone: existing.contactPhone || '',
          contactEmail: existing.contactEmail || '',
          timeline: existing.timeline || '৫-৭ কর্মদিবস',
          fee: existing.fee || '৳ 500',
          order: existing.order ?? 1,
          status: existing.status || 'ACTIVE',
        });
        if (Array.isArray(existing.steps) && existing.steps.length > 0) {
          setSteps(existing.steps);
        }
        if (Array.isArray(existing.requiredDocs) && existing.requiredDocs.length > 0) {
          setRequiredDocs(existing.requiredDocs);
        }
      }
    }
  }, [isEditing, id, docsData]);

  // Step handlers
  const handleAddStep = () => {
    setSteps([...steps, '']);
  };
  const handleUpdateStep = (index: number, val: string) => {
    const updated = [...steps];
    updated[index] = val;
    setSteps(updated);
  };
  const handleRemoveStep = (index: number) => {
    setSteps(steps.filter((_, i) => i !== index));
  };

  // Required Docs handlers
  const handleAddReqDoc = () => {
    setRequiredDocs([...requiredDocs, '']);
  };
  const handleUpdateReqDoc = (index: number, val: string) => {
    const updated = [...requiredDocs];
    updated[index] = val;
    setRequiredDocs(updated);
  };
  const handleRemoveReqDoc = (index: number) => {
    setRequiredDocs(requiredDocs.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanSteps = steps.map(s => s.trim()).filter(Boolean);
    const cleanDocs = requiredDocs.map(d => d.trim()).filter(Boolean);

    const slug = formData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_');

    const payload: Partial<AdministrationDocument> = {
      id: isEditing ? (id as string) : slug,
      dept: formData.dept.trim(),
      title: formData.title.trim(),
      bnTitle: formData.bnTitle.trim(),
      collectionDesk: formData.collectionDesk.trim(),
      contactPerson: formData.contactPerson.trim(),
      contactPhone: formData.contactPhone.trim(),
      contactEmail: formData.contactEmail.trim(),
      timeline: formData.timeline.trim(),
      fee: formData.fee.trim(),
      steps: cleanSteps,
      requiredDocs: cleanDocs,
      order: Number(formData.order) || 1,
      status: formData.status,
    };

    try {
      if (isEditing && id) {
        await updateDoc({ id, ...payload }).unwrap();
        showToast('Document guide updated successfully!', 'success');
      } else {
        await createDoc(payload).unwrap();
        showToast('Document guide created successfully!', 'success');
      }
      navigate('/admin/administration?tab=documents');
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Failed to save document guide', 'error');
    }
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto pb-12">
      {/* ── Top Header Navigation ────────────────────────────────────────────── */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <button
          onClick={() => navigate('/admin/administration?tab=documents')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#990000] transition-colors py-1 px-2 rounded hover:bg-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Documents</span>
        </button>

        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
          {isEditing ? 'Editing Guide ID: ' + id : 'New Document Guide'}
        </span>
      </div>

      {/* ── Title Banner ──────────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-bold text-[#990000] tracking-tight">
          {isEditing ? 'Edit Document & Service Guide' : 'Create New Document Guide'}
        </h1>
        <div className="h-0.5 w-12 bg-[#990000] mt-1" />
      </div>

      {/* ── Form Card ─────────────────────────────────────────────────────────── */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-xs">
        {/* Section 1: Basic Info */}
        <div className="space-y-3 pb-5 border-b border-slate-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-[#990000]" />
            <span>Document Details</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Document Title (English) *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Provisional Certificate"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Bengali Title
              </label>
              <input
                type="text"
                value={formData.bnTitle}
                onChange={e => setFormData({ ...formData, bnTitle: e.target.value })}
                placeholder="e.g. সাময়িক সনদপত্র"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Issuing Department *
              </label>
              <input
                type="text"
                required
                value={formData.dept}
                onChange={e => setFormData({ ...formData, dept: e.target.value })}
                placeholder="e.g. Exam Controller, Registrar, Accounts, Department"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Collection Desk / Room *
              </label>
              <input
                type="text"
                required
                value={formData.collectionDesk}
                onChange={e => setFormData({ ...formData, collectionDesk: e.target.value })}
                placeholder="e.g. Exam Controller Office (Room 204, Counter 2)"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Processing Timeline *
              </label>
              <input
                type="text"
                required
                value={formData.timeline}
                onChange={e => setFormData({ ...formData, timeline: e.target.value })}
                placeholder="e.g. ৫-৭ কর্মদিবস"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Fee
              </label>
              <input
                type="text"
                value={formData.fee}
                onChange={e => setFormData({ ...formData, fee: e.target.value })}
                placeholder="e.g. ৳ 500 or Free"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Contact Person */}
        <div className="space-y-3 pb-5 border-b border-slate-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-[#990000]" />
            <span>Assigned Officer &amp; Contact Info</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Contact Person *
              </label>
              <input
                type="text"
                required
                value={formData.contactPerson}
                onChange={e => setFormData({ ...formData, contactPerson: e.target.value })}
                placeholder="e.g. Md. Shariful Islam"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Contact Phone *
              </label>
              <input
                type="text"
                required
                value={formData.contactPhone}
                onChange={e => setFormData({ ...formData, contactPhone: e.target.value })}
                placeholder="e.g. 0174024 3896"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Contact Email *
              </label>
              <input
                type="email"
                required
                value={formData.contactEmail}
                onChange={e => setFormData({ ...formData, contactEmail: e.target.value })}
                placeholder="e.g. controller@bu.edu.bd"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Process Steps */}
        <div className="space-y-3 pb-5 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#990000]" />
              <span>Application Steps (ধাপসমূহ)</span>
            </h2>
            <button
              type="button"
              onClick={handleAddStep}
              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Step</span>
            </button>
          </div>

          <div className="space-y-2">
            {steps.map((step, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-red-50 text-[#990000] border border-red-200 font-bold text-xs flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  value={step}
                  onChange={e => handleUpdateStep(idx, e.target.value)}
                  placeholder={`Step ${idx + 1}`}
                  className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveStep(idx)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                  title="Remove step"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Required Documents */}
        <div className="space-y-3 pb-5 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#990000]" />
              <span>Required Documents (প্রয়োজনীয় কাগজপত্র)</span>
            </h2>
            <button
              type="button"
              onClick={handleAddReqDoc}
              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Document</span>
            </button>
          </div>

          <div className="space-y-2">
            {requiredDocs.map((doc, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <input
                  type="text"
                  value={doc}
                  onChange={e => handleUpdateReqDoc(idx, e.target.value)}
                  placeholder={`Document ${idx + 1}`}
                  className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveReqDoc(idx)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                  title="Remove document"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 5: Order & Status */}
        <div className="grid grid-cols-2 gap-4 pb-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Display Order
            </label>
            <input
              type="number"
              value={formData.order}
              onChange={e => setFormData({ ...formData, order: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Status
            </label>
            <select
              value={formData.status}
              onChange={e => setFormData({ ...formData, status: e.target.value as any })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        {/* ── Form Actions ────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => navigate('/admin/administration?tab=documents')}
            className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isCreating || isUpdating}
            className="px-6 py-2 rounded-lg bg-[#990000] hover:bg-[#800000] text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isEditing ? 'Save Changes' : 'Create Guide'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CentralAdminDocFormPage;

