export type CampusRole = 'student' | 'teacher' | 'coordinator' | 'admin';

export interface RoleTheme {
  role: CampusRole;
  label: string;
  roleTitle: string;
  primaryColor: string;
  bgPrimary: string;
  bgHover: string;
  bgSecondary: string;
  textPrimary: string;
  borderPrimary: string;
  ringPrimary: string;
  bannerGradient: string;
  badgeBg: string;
  badgeText: string;
  navActiveBg: string;
  cardAccentBg: string;
  mainSectionBg: string; // The dark background for the main section card as shown in the mockup
}

export const ROLE_THEMES: Record<CampusRole, RoleTheme> = {
  student: {
    role: 'student',
    label: 'student',
    roleTitle: 'BU Campus student',
    primaryColor: '#dc2626', // Bangladesh University Signature Logo Red
    bgPrimary: 'bg-red-600',
    bgHover: 'hover:bg-red-700',
    bgSecondary: 'bg-red-50',
    textPrimary: 'text-red-600',
    borderPrimary: 'border-red-200',
    ringPrimary: 'focus:ring-red-500',
    bannerGradient: 'from-red-950/95 via-red-900/75 to-transparent',
    badgeBg: 'bg-red-100',
    badgeText: 'text-red-900',
    navActiveBg: 'bg-white/20',
    cardAccentBg: 'bg-red-50/70',
    mainSectionBg: 'bg-[#8b0000]', // Dark Red exactly as shown in mockup
  },
  teacher: {
    role: 'teacher',
    label: 'Teacher',
    roleTitle: 'BU Campus Teacher',
    primaryColor: '#7c3aed', // Purple
    bgPrimary: 'bg-purple-600',
    bgHover: 'hover:bg-purple-700',
    bgSecondary: 'bg-purple-50',
    textPrimary: 'text-purple-700',
    borderPrimary: 'border-purple-200',
    ringPrimary: 'focus:ring-purple-500',
    bannerGradient: 'from-purple-950/95 via-purple-900/75 to-transparent',
    badgeBg: 'bg-purple-100',
    badgeText: 'text-purple-900',
    navActiveBg: 'bg-white/20',
    cardAccentBg: 'bg-purple-50/70',
    mainSectionBg: 'bg-[#4a044e]', // Deep Dark Purple
  },
  coordinator: {
    role: 'coordinator',
    label: 'co-ordinator',
    roleTitle: 'BU Campus co-ordinator',
    primaryColor: '#16a34a', // Emerald Green
    bgPrimary: 'bg-emerald-600',
    bgHover: 'hover:bg-emerald-700',
    bgSecondary: 'bg-emerald-50',
    textPrimary: 'text-emerald-700',
    borderPrimary: 'border-emerald-200',
    ringPrimary: 'focus:ring-emerald-500',
    bannerGradient: 'from-emerald-950/95 via-emerald-900/75 to-transparent',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-900',
    navActiveBg: 'bg-white/20',
    cardAccentBg: 'bg-emerald-50/70',
    mainSectionBg: 'bg-[#064e3b]', // Deep Dark Green
  },
  admin: {
    role: 'admin',
    label: 'admin',
    roleTitle: 'BU Campus admin',
    primaryColor: '#b91c1c', // Deep Campus Admin Red
    bgPrimary: 'bg-red-700',
    bgHover: 'hover:bg-red-800',
    bgSecondary: 'bg-red-50',
    textPrimary: 'text-red-700',
    borderPrimary: 'border-red-200',
    ringPrimary: 'focus:ring-red-600',
    bannerGradient: 'from-red-950/95 via-red-900/80 to-transparent',
    badgeBg: 'bg-red-100',
    badgeText: 'text-red-900',
    navActiveBg: 'bg-white/20',
    cardAccentBg: 'bg-red-50/70',
    mainSectionBg: 'bg-[#7f1d1d]', // Deep Maroon Red
  },
};

export type ActiveNavTab = 'home' | 'routine' | 'activities' | 'notice' | 'profile' | 'course' | 'number' | 'bus';

export const getActiveCampusRole = (): CampusRole => {
  const saved = localStorage.getItem('dailycampus_role');
  if (saved === 'teacher' || saved === 'coordinator' || saved === 'admin' || saved === 'student') {
    return saved as CampusRole;
  }
  return 'student';
};

export const setActiveCampusRole = (role: CampusRole): void => {
  localStorage.setItem('dailycampus_role', role);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('campus_role_change'));
  }
};

export const resolveDeptCodeFromProfile = (deptInput?: string): string => {
  if (!deptInput) return 'cse';
  const lower = deptInput.toLowerCase();
  if (lower.includes('comp') || lower.includes('cse')) return 'cse';
  if (lower.includes('elec') || lower.includes('eee')) return 'eee';
  if (lower.includes('bus') || lower.includes('bba')) return 'bba';
  if (lower.includes('civ') || lower.includes('ce')) return 'civil';
  if (lower.includes('arch')) return 'arch';
  if (lower.includes('pharm')) return 'pharm';
  if (lower.includes('law') || lower.includes('llb')) return 'law';
  if (lower.includes('eng')) return 'eng';
  if (lower.includes('math')) return 'math';
  if (lower.includes('econ')) return 'econ';
  if (lower.includes('soc')) return 'soc';
  return 'cse';
};

export const getStudentRoutineUrl = (): string => {
  try {
    const savedAuth = localStorage.getItem('dailycampus_auth');
    if (savedAuth) {
      const auth = JSON.parse(savedAuth);
      const prof = auth?.profile;
      const user = auth?.user;
      if (prof || user) {
        const rawDept =
          prof?.departmentId?.shortCode ||
          prof?.deptCode ||
          prof?.department ||
          user?.departmentCode ||
          'CSE';
        const deptCode = resolveDeptCodeFromProfile(rawDept);
        const rawBatch =
          prof?.currentBatchId?.batchCode ||
          prof?.currentBatchId?.batchName ||
          prof?.currentBatch ||
          prof?.batchCode ||
          prof?.batch;
        const cleanBatch = rawBatch ? String(rawBatch).replace(/\D/g, '') : '';
        const rawSection = prof?.currentSection || prof?.section || 'A';
        const section = String(rawSection).trim().toUpperCase() || 'A';
        const batch = cleanBatch || '65';
        return `/routine/dept-${deptCode}/batch-${batch}/section-${section}`;
      }
    }
    const saved = localStorage.getItem('dailycampus_user_profile');
    if (saved) {
      const p = JSON.parse(saved);
      const deptCode = resolveDeptCodeFromProfile(p.dept || p.department);
      const rawBatch = p.batch || p.batchCode || p.batchNumber;
      const cleanBatch = rawBatch ? String(rawBatch).replace(/\D/g, '') : '';
      const batch = cleanBatch || '65';
      const section = (p.section || 'A').toString().trim().toUpperCase();
      return `/routine/dept-${deptCode}/batch-${batch}/section-${section}`;
    }
  } catch {}
  return '/routine/dept-cse/batch-65/section-A';
};
