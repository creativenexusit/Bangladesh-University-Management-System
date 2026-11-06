import React, { useState, useEffect } from 'react';
import { Briefcase, Plus, Trash2, Edit3, Phone, X, Check, User } from 'lucide-react';
import {
  DepartmentOfficeStaffItem,
  getDepartmentOfficesFromStore,
  saveDepartmentOfficeStaff,
  deleteDepartmentOfficeStaff,
} from '../../../../features/admin/adminEntityStore';

interface OfficesTabProps {
  deptCode: string;
}

export const OfficesTab: React.FC<OfficesTabProps> = ({ deptCode }) => {
  const normDept = deptCode.toUpperCase();
  const [staffList, setStaffList] = useState<DepartmentOfficeStaffItem[]>(() =>
    getDepartmentOfficesFromStore(normDept)
  );

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [designation, setDesignation] = useState('');

  const refreshList = () => {
    setStaffList(getDepartmentOfficesFromStore(normDept));
  };

  useEffect(() => {
    refreshList();
    window.addEventListener('bu-admin-store-updated', refreshList);
    return () => window.removeEventListener('bu-admin-store-updated', refreshList);
  }, [normDept]);

  const resetForm = () => {
    setName('');
    setPhone('');
    setDesignation('');
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEdit = (item: DepartmentOfficeStaffItem) => {
    setEditingId(item.id);
    setName(item.name);
    setPhone(item.phone);
    setDesignation(item.designation);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this staff member?')) {
      deleteDepartmentOfficeStaff(id);
      refreshList();
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !designation.trim()) return;

    saveDepartmentOfficeStaff({
      id: editingId || undefined,
      deptCode: normDept,
      name: name.trim(),
      phone: phone.trim(),
      designation: designation.trim(),
    });

    resetForm();
    refreshList();
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-[#990000]" />
          Offices &amp; Staff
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
            <span>Add Staff</span>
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
              {editingId ? 'Edit Staff' : 'Add Staff'}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Full Name"
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Designation *
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                required
                placeholder="Designation"
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1712-XXXXXX"
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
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

      {/* Staff List */}
      <div className="space-y-2.5">
        {staffList.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
            No staff added yet.
          </div>
        ) : (
          staffList.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all shadow-sm gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs shrink-0">
                  <User className="w-4 h-4 text-slate-600" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {item.name}
                    </h4>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">
                      {item.designation}
                    </span>
                  </div>
                  {item.phone && (
                    <div className="flex items-center gap-1 mt-1 text-[11px] text-slate-500">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span className="font-mono">{item.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => handleEdit(item)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
                  title="Edit staff"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition cursor-pointer"
                  title="Delete staff"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
