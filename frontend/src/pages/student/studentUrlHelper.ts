// Helper utility for generating SEO-friendly URLs for students
// Format: /:dept/:batch/:section/:name (e.g. /cse/65/b/rahim-ahmed)
// If multiple students in the same batch & section share the same name, append -01, -02, etc.

export const cleanStudentSlug = (name: string): string => {
  if (!name) return 'student';
  return name
    .toLowerCase()
    .replace(/^(md\.|mst\.|mr\.|ms\.|mrs\.)\s+/gi, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
};

export const cleanBatchSlug = (batchVal: any, fallback: string = ''): string => {
  if (!batchVal) return fallback;
  if (typeof batchVal === 'number') {
    return String(batchVal);
  }
  if (typeof batchVal === 'string') {
    const trimmed = batchVal.trim();
    // Guard: Never extract numbers from raw 24-hex MongoDB ObjectIds
    if (/^[0-9a-fA-F]{24}$/.test(trimmed)) {
      return fallback;
    }
    const digits = trimmed.replace(/[^0-9]/g, '');
    return digits || trimmed.toLowerCase() || fallback;
  }
  if (typeof batchVal === 'object') {
    const raw = batchVal.batchCode || batchVal.batchName || batchVal.name || '';
    if (typeof raw === 'string' && /^[0-9a-fA-F]{24}$/.test(raw.trim())) {
      return fallback;
    }
    const digits = String(raw).replace(/[^0-9]/g, '');
    return digits || String(raw).toLowerCase().trim() || fallback;
  }
  const clean = String(batchVal).replace(/[^0-9]/g, '');
  return clean || fallback;
};

export const cleanSectionSlug = (secVal: any, fallback: string = 'a'): string => {
  if (!secVal) return fallback;
  if (typeof secVal === 'object') {
    const raw = secVal.section || secVal.name || secVal.code || '';
    return cleanSectionSlug(raw, fallback);
  }
  const raw = String(secVal).trim().toLowerCase().replace(/^section\s*/i, '');
  return raw || fallback;
};

export const cleanDeptSlug = (deptVal: any): string => {
  if (!deptVal) return 'cse';
  if (typeof deptVal === 'string') {
    return deptVal.toLowerCase().trim();
  }
  if (typeof deptVal === 'object') {
    const raw = deptVal.shortCode || deptVal.code || deptVal.name || '';
    return String(raw).toLowerCase().trim() || 'cse';
  }
  return 'cse';
};

export interface StudentSeoResult {
  slug: string;
  dept: string;
  batch: string;
  section: string;
  path: string;
  fullUrl: string;
}

export const getStudentSeoUrl = (
  studentName: string,
  deptCode: any,
  batch: any,
  section: string,
  allStudentsInBatch: any[] = [],
  currentStudentId?: string
): StudentSeoResult => {
  const baseNameSlug = cleanStudentSlug(studentName) || 'student';
  const cleanDept = cleanDeptSlug(deptCode) || 'cse';
  const cleanBatch = cleanBatchSlug(batch, '56') || '56';
  const cleanSection = cleanSectionSlug(section, 'a') || 'a';

  // Filter all students in the same department, batch, and section who have the same slug
  const matching = (allStudentsInBatch || []).filter((s) => {
    const sName = s.userId?.name || s.name || '';
    const sBatch = cleanBatchSlug(s.currentBatchId || s.admissionBatchId || s.currentBatch || s.batch);
    const sSection = cleanSectionSlug(s.currentSection || s.section);
    const sDept = cleanDeptSlug(s.departmentId?.shortCode || s.departmentId || s.deptCode);

    const isSameDept = !sDept || sDept === cleanDept;
    const isSameBatch = !sBatch || sBatch === cleanBatch;
    const isSameSection = !sSection || sSection === cleanSection;

    return (
      cleanStudentSlug(sName) === baseNameSlug &&
      isSameDept &&
      isSameBatch &&
      isSameSection
    );
  });

  let finalNameSlug = baseNameSlug;

  if (matching.length > 1) {
    // Sort by studentId or _id for deterministic order
    const sorted = [...matching].sort((a, b) => {
      const idA = (a.studentId || a._id || a.id || a.userId?._id || '').toString();
      const idB = (b.studentId || b._id || b.id || b.userId?._id || '').toString();
      return idA.localeCompare(idB);
    });

    const index = sorted.findIndex((s) => {
      const sId = (s.studentId || s._id || s.id || s.userId?._id || '').toString();
      const currentId = (currentStudentId || '').toString();
      return sId === currentId;
    });

    if (index > 0) {
      // Second duplicate gets -01, third gets -02, etc.
      const num = String(index).padStart(2, '0');
      finalNameSlug = `${baseNameSlug}-${num}`;
    }
  }

  const path = `/${cleanDept}/${cleanBatch}/${cleanSection}/${finalNameSlug}`;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';

  return {
    slug: finalNameSlug,
    dept: cleanDept,
    batch: cleanBatch,
    section: cleanSection,
    path,
    fullUrl: `${origin}${path}`,
  };
};
