import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  useGetAdminOfficesQuery,
  useCreateAdminOfficeMutation,
  useUpdateAdminOfficeMutation,
  AdministrationOffice,
} from '../../features/infrastructure/infrastructureApi';
import { useToast } from '../../components/common/Toast';
import {
  ArrowLeft,
  Building2,
  Save,
  User,
  MapPin,
  Phone,
  Mail,
  Layers,
  CheckCircle2,
} from 'lucide-react';

export const CentralAdminOfficeFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);
  const { showToast } = useToast();

  const { data: officesData, isLoading: isFetchingOffices } = useGetAdminOfficesQuery();
  const [createOffice, { isLoading: isCreating }] = useCreateAdminOfficeMutation();
  const [updateOffice, { isLoading: isUpdating }] = useUpdateAdminOfficeMutation();

  const [formData, setFormData] = useState({
    type: 'leadership' as 'leadership' | 'service',
    department: '',
    name: '',
    designation: '',
    title: '',
    room: '',
    location: '',
    phones: '',
    email: '',
    order: 1,
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
  });

  // Find office if in edit mode
  useEffect(() => {
    if (isEditing && officesData?.offices) {
      const existing = officesData.offices.find(
        o => o._id === id || o.id === id
      );
      if (existing) {
        setFormData({
          type: existing.type || 'leadership',
          department: existing.department || '',
          name: existing.name || '',
          designation: existing.designation || '',
          title: existing.title || '',
          room: existing.room || '',
          location: existing.location || '',
          phones: Array.isArray(existing.phones) ? existing.phones.join(', ') : '',
          email: existing.email || '',
          order: existing.order ?? 1,
          status: existing.status || 'ACTIVE',
        });
      }
    }
  }, [isEditing, id, officesData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const phonesArr = formData.phones
      .split(',')
      .map(p => p.trim())
      .filter(Boolean);

    const slug = (formData.name || formData.title || `off_${Date.now()}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_');

    const payload: Partial<AdministrationOffice> = {
      id: isEditing ? (id as string) : slug,
      type: formData.type,
      department: formData.department.trim(),
      name: formData.type === 'leadership' ? formData.name.trim() : undefined,
      designation: formData.type === 'leadership' ? formData.designation.trim() : undefined,
      title: formData.type === 'service' ? formData.title.trim() : undefined,
      room: formData.room.trim(),
      location: formData.location.trim() || formData.room.trim(),
      phones: phonesArr,
      email: formData.email.trim(),
      order: Number(formData.order) || 1,
      status: formData.status,
    };

    try {
      if (isEditing && id) {
        await updateOffice({ id, ...payload }).unwrap();
        showToast('Administrative office updated successfully!', 'success');
      } else {
        await createOffice(payload).unwrap();
        showToast('Administrative office created successfully!', 'success');
      }
      navigate('/admin/administration');
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Failed to save office', 'error');
    }
  };

  const DEPT_SUGGESTIONS = [
    'Vice Chancellor',
    'Pro-Vice Chancellor',
    'Registrar',
    'Proctor Office',
    'Exam Controller',
    'Accounts & Finance',
    'Admission Lounge',
    'Medical Center',
    'Central Library',
  ];

  return (
    <div className="space-y-5 max-w-4xl mx-auto pb-12">
      {/* ── Top Header Navigation ────────────────────────────────────────────── */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <button
          onClick={() => navigate('/admin/administration')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#990000] transition-colors py-1 px-2 rounded hover:bg-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Administration</span>
        </button>

        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
          {isEditing ? 'Editing Office ID: ' + id : 'New Office Entry'}
        </span>
      </div>

      {/* ── Title Banner ──────────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-bold text-[#990000] tracking-tight">
          {isEditing ? 'Edit Office / Authority' : 'Create New Office / Authority'}
        </h1>
        <div className="h-0.5 w-12 bg-[#990000] mt-1" />
      </div>

      {/* ── Form Card ─────────────────────────────────────────────────────────── */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-xs">
        {/* Section 1: Classification & Department */}
        <div className="space-y-3 pb-5 border-b border-slate-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-[#990000]" />
            <span>Category &amp; Department</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Entry Classification *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'leadership' })}
                  className={`p-2.5 rounded-lg border text-xs font-bold transition-all cursor-pointer text-center ${
                    formData.type === 'leadership'
                      ? 'border-[#990000] bg-red-50 text-[#990000]'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-white'
                  }`}
                >
                  Leadership Authority
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'service' })}
                  className={`p-2.5 rounded-lg border text-xs font-bold transition-all cursor-pointer text-center ${
                    formData.type === 'service'
                      ? 'border-[#990000] bg-red-50 text-[#990000]'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-white'
                  }`}
                >
                  Service Desk / Office
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Department / Office Group *
              </label>
              <input
                type="text"
                required
                value={formData.department}
                onChange={e => setFormData({ ...formData, department: e.target.value })}
                placeholder="e.g. Vice Chancellor, Registrar, Exam Controller"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
              />
              <div className="flex flex-wrap gap-1 mt-1.5">
                {DEPT_SUGGESTIONS.map(dept => (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setFormData({ ...formData, department: dept })}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium transition-colors cursor-pointer"
                  >
                    + {dept}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Officer / Desk Information */}
        <div className="space-y-3 pb-5 border-b border-slate-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <User className="w-4 h-4 text-[#990000]" />
            <span>{formData.type === 'leadership' ? 'Officer & Designation' : 'Desk & Office Title'}</span>
          </h2>

          {formData.type === 'leadership' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Officer Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Prof. Dr. Md. Jahangir Alam"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Designation / Role *
                </label>
                <input
                  type="text"
                  required
                  value={formData.designation}
                  onChange={e => setFormData({ ...formData, designation: e.target.value })}
                  placeholder="e.g. Vice Chancellor, Registrar, Proctor"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Service Desk / Counter Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Admission Section, Accounts & Finance Counter"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
              />
            </div>
          )}
        </div>

        {/* Section 3: Room, Contacts & Order */}
        <div className="space-y-3 pb-5 border-b border-slate-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-[#990000]" />
            <span>Location &amp; Contact Details</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Room / Floor Location *
              </label>
              <input
                type="text"
                required
                value={formData.room || formData.location}
                onChange={e => setFormData({ ...formData, room: e.target.value, location: e.target.value })}
                placeholder="e.g. Room 601, 6th Floor"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Official Institutional Email *
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g. vc@bu.edu.bd"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Phone Numbers (comma-separated)
              </label>
              <input
                type="text"
                value={formData.phones}
                onChange={e => setFormData({ ...formData, phones: e.target.value })}
                placeholder="e.g. 0175555 9300, 02-58155101"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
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
          </div>
        </div>

        {/* ── Form Actions ────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/admin/administration')}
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
            <span>{isEditing ? 'Save Changes' : 'Create Office'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CentralAdminOfficeFormPage;

