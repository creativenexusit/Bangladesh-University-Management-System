// Helper utility for generating SEO-friendly URLs for teachers

export const cleanTeacherSlug = (name: string): string => {
  if (!name) return 'faculty';
  return name
    .toLowerCase()
    .replace(/^(prof\.|dr\.|mr\.|ms\.|mrs\.|engr\.|lecturer)\s+/gi, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
};

export const cleanDesignationSlug = (desig: string): string => {
  if (!desig) return 'faculty';
  return desig
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
};

export const getTeacherSeoUrl = (
  teacherName: string,
  designation: string,
  deptCode: string,
  allTeachersInDept: any[] = [],
  currentTeacherId?: string
): { slug: string; desigSlug: string; path: string; fullUrl: string } => {
  const baseNameSlug = cleanTeacherSlug(teacherName) || 'faculty';
  const desigSlug = cleanDesignationSlug(designation) || 'faculty';
  const cleanDept = (deptCode || 'cse').toLowerCase().trim();

  // Find all teachers in the same department who share this base name slug
  const matching = (allTeachersInDept || []).filter(t => {
    const tName = t.name || t.userId?.name || '';
    return cleanTeacherSlug(tName) === baseNameSlug;
  });

  let finalNameSlug = baseNameSlug;

  if (matching.length > 1) {
    const sorted = [...matching].sort((a, b) => {
      const idA = (a._id || a.id || a.userId?._id || '').toString();
      const idB = (b._id || b.id || b.userId?._id || '').toString();
      return idA.localeCompare(idB);
    });

    const index = sorted.findIndex(t => {
      const tId = (t._id || t.id || t.userId?._id || '').toString();
      const currentId = (currentTeacherId || '').toString();
      return tId === currentId;
    });

    if (index > 0) {
      // Second duplicate gets -01, third gets -02, etc.
      const num = String(index).padStart(2, '0');
      finalNameSlug = `${baseNameSlug}-${num}`;
    }
  }

  const path = `/${cleanDept}/${finalNameSlug}/${desigSlug}`;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
  return {
    slug: finalNameSlug,
    desigSlug,
    path,
    fullUrl: `${origin}${path}`,
  };
};
