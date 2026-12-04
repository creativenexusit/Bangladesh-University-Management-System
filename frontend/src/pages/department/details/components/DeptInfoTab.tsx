import React, { useState, useEffect, useMemo } from 'react';
import { Building2, Save, Mail, Phone, MapPin, User, CheckCircle2 } from 'lucide-react';
import {
  useGetDepartmentsQuery,
  useUpdateDepartmentMutation,
} from '../../../../features/infrastructure/infrastructureApi';

interface DeptInfoTabProps {
  deptCode: string;
}

const STORAGE_KEY_DEPT_CUSTOM_INFO = 'dailycampus_dept_custom_info_';

export interface DepartmentCustomInfo {
  headName: string;
  headDesignation: string;
  headPhone: string;
  headEmail: string;
  officeRoom: string;
  building: string;
  description: string;
}

export const DEFAULT_DEPARTMENT_DESCRIPTIONS: Record<string, string> = {
  cse: 'The Department of Computer Science & Engineering (CSE) is committed to excellence in computing education, research, and innovation. The department offers comprehensive undergraduate curriculum covering Software Engineering, Artificial Intelligence, Data Science, Cyber Security, and Computer Networks with modern laboratory facilities.',
  bba: 'The Department of Business Administration is dedicated to developing future business leaders and entrepreneurs through rigorous education in marketing, finance, human resource management, and accounting.',
  arch: 'The Department of Architecture aims to foster creative design thinkers and sustainable urban planning professionals, combining artistic sensibility with technical proficiency.',
  eee: 'The Department of Electrical & Electronic Engineering (EEE) focuses on core disciplines including power systems, electronics, telecommunications, and control engineering.',
  pharm: 'The Department of Pharmacy provides high-quality pharmaceutical education, clinical research training, and laboratory skills to prepare future healthcare professionals and drug researchers.',
  pharmacy: 'The Department of Pharmacy provides high-quality pharmaceutical education, clinical research training, and laboratory skills to prepare future healthcare professionals and drug researchers.',
  econ: 'The Department of Economics offers an in-depth study of microeconomics, macroeconomics, econometrics, and development economics to analyze and solve contemporary socioeconomic challenges.',
  eng: 'The Department of English offers comprehensive programs in English literature, linguistics, and communicative skills to develop critical analysis and global communication competencies.',
  soc: 'The Department of Sociology focuses on understanding human society, social behavior, cultural dynamics, and social research methodologies to address societal issues.',
  math: 'The Department of Mathematics provides foundational and advanced training in pure and applied mathematics, mathematical modeling, and computational methods.',
};

export const getDepartmentCustomInfo = (deptCode: string, dbDept?: any): DepartmentCustomInfo => {
  const code = (deptCode || 'cse').toLowerCase().trim();

  const officialDescription =
    (typeof dbDept?.description === 'string' && dbDept.description.trim()) ||
    DEFAULT_DEPARTMENT_DESCRIPTIONS[code] ||
    `Welcome to the ${dbDept?.name || 'Department'}. The department is committed to academic excellence, innovative research, and producing skilled graduates.`;

  const fallback: DepartmentCustomInfo = {
    headName: dbDept?.headName || '',
    headDesignation: dbDept?.headName ? 'Head of Department' : '',
    headPhone: dbDept?.headContact || '',
    headEmail: dbDept?.email || '',
    officeRoom: dbDept?.officeRoom || '',
    building: dbDept?.building || '',
    description: officialDescription,
  };

  try {
    const raw =
      localStorage.getItem(`${STORAGE_KEY_DEPT_CUSTOM_INFO}${code}`) ||
      localStorage.getItem(`${STORAGE_KEY_DEPT_CUSTOM_INFO}${code.toUpperCase()}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...fallback,
        ...parsed,
        headName: parsed.headName || fallback.headName,
        headDesignation: parsed.headDesignation || fallback.headDesignation,
        headPhone: parsed.headPhone || fallback.headPhone,
        headEmail: parsed.headEmail || fallback.headEmail,
        officeRoom: parsed.officeRoom || fallback.officeRoom,
        building: parsed.building || fallback.building,
        description:
          typeof parsed.description === 'string' && parsed.description.trim().length > 0
            ? parsed.description.trim()
            : officialDescription,
      };
    }
  } catch {}

  return fallback;
};

export const saveDepartmentCustomInfo = (deptCode: string, data: DepartmentCustomInfo) => {
  const code = (deptCode || 'cse').toLowerCase().trim();
  try {
    localStorage.setItem(`${STORAGE_KEY_DEPT_CUSTOM_INFO}${code}`, JSON.stringify(data));
    
    // Also keep dailycampus_admin_departments_v1 synced
    const rawAdminDepts = localStorage.getItem('dailycampus_admin_departments_v1');
    if (rawAdminDepts) {
      try {
        const parsed = JSON.parse(rawAdminDepts);
        if (Array.isArray(parsed)) {
          const idx = parsed.findIndex((d: any) => d.code?.toLowerCase() === code || d.id?.toLowerCase() === `dept_${code}`);
          if (idx !== -1) {
            parsed[idx].headName = data.headName || parsed[idx].headName;
            parsed[idx].headEmail = data.headEmail || parsed[idx].headEmail;
            parsed[idx].officeLocation = `${data.building || ''}, ${data.officeRoom || ''}`.replace(/^,\s*|,\s*$/g, '');
            localStorage.setItem('dailycampus_admin_departments_v1', JSON.stringify(parsed));
          }
        }
      } catch {}
    }

    // Dispatch global sync events
    window.dispatchEvent(new CustomEvent('bu-dept-info-updated', { detail: { deptCode: code, data } }));
    window.dispatchEvent(new CustomEvent('bu-admin-store-updated'));
  } catch (e) {
    console.error('Failed to save dept custom info', e);
  }
};

export const DeptInfoTab: React.FC<DeptInfoTabProps> = ({ deptCode }) => {
  const { data: deptsData } = useGetDepartmentsQuery(undefined);
  const matchedDbDept = useMemo(() => {
    const list: any[] = (deptsData as any)?.departments || (deptsData as any)?.data || [];
    return list.find(
      (d) =>
        (d.shortCode && d.shortCode.toLowerCase() === deptCode.toLowerCase()) ||
        (d.name && d.name.toLowerCase().includes(deptCode.toLowerCase()))
    );
  }, [deptsData, deptCode]);

  const [updateDept] = useUpdateDepartmentMutation();
  const [formData, setFormData] = useState<DepartmentCustomInfo>(() =>
    getDepartmentCustomInfo(deptCode, matchedDbDept)
  );
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setFormData(getDepartmentCustomInfo(deptCode, matchedDbDept));
  }, [deptCode, matchedDbDept]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    saveDepartmentCustomInfo(deptCode, formData);

    if (matchedDbDept?._id) {
      try {
        await updateDept({
          id: matchedDbDept._id,
          headName: formData.headName,
          headContact: formData.headPhone,
          email: formData.headEmail,
          officeRoom: formData.officeRoom,
          building: formData.building,
          description: formData.description,
        }).unwrap();
      } catch (err) {
        console.warn('Backend update error, persisted in localStorage', err);
      }
    }

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3500);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#990000]" />
          Department Info
        </h2>

        {isSaved && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 animate-fade-in">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Saved Successfully
          </span>
        )}
      </div>

      {isSaved && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Department info saved. Updated live across the campus portal!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Head Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Head Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={formData.headName}
                onChange={(e) => setFormData({ ...formData, headName: e.target.value })}
                required
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
                placeholder="Head Name"
              />
            </div>
          </div>

          {/* Head Designation */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Designation
            </label>
            <input
              type="text"
              value={formData.headDesignation}
              onChange={(e) => setFormData({ ...formData, headDesignation: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
              placeholder="e.g. Associate Professor & Head"
            />
          </div>

          {/* Head Phone */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={formData.headPhone}
                onChange={(e) => setFormData({ ...formData, headPhone: e.target.value })}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
                placeholder="+880 1712-XXXXXX"
              />
            </div>
          </div>

          {/* Head Email */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={formData.headEmail}
                onChange={(e) => setFormData({ ...formData, headEmail: e.target.value })}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
                placeholder="head@bu.edu.bd"
              />
            </div>
          </div>

          {/* Office Room */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Office Room
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={formData.officeRoom}
                onChange={(e) => setFormData({ ...formData, officeRoom: e.target.value })}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
                placeholder="Room 401"
              />
            </div>
          </div>

          {/* Building */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Building
            </label>
            <input
              type="text"
              value={formData.building}
              onChange={(e) => setFormData({ ...formData, building: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
              placeholder="Academic Building A"
            />
          </div>
        </div>

        {/* Description / About */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            About Department
          </label>
          <textarea
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#990000]"
            placeholder="Write department description..."
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#990000] hover:bg-[#800000] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Info</span>
          </button>
        </div>
      </form>
    </div>
  );
};
