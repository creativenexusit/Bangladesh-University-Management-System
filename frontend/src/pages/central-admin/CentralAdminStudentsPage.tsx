import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import { DepartmentSwitcher } from '../department/components/DepartmentSwitcher';
import {
  useGetStudentsQuery,
  useCreateStudentMutation,
  useUpdateStudentMutation,
  useDeleteStudentMutation,
  useBulkUpsertStudentsMutation,
} from '../../features/identity/identityApi';
import {
  useGetDepartmentsQuery,
  useGetAllBatchesQuery,
  Department,
  Batch,
} from '../../features/infrastructure/infrastructureApi';
import {
  saveAdminStudent,
  deleteAdminStudent,
} from '../../features/admin/adminEntityStore';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Mail,
  Phone,
  X,
  LayoutGrid,
  Table,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Copy,
  Check,
  GraduationCap,
  ShieldCheck,
  Droplet,
  UploadCloud,
  Download,
  FileSpreadsheet,
  FileUp,
} from 'lucide-react';

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

interface StudentItem {
  id: string;
  studentId: string;
  name: string;
  email: string;
  phone: string;
  bloodGroup: string;
  deptCode: string;
  department: string;
  batch: string;
  section: string;
  semester: number;
  status: 'Active' | 'On Leave' | 'Expired';
  isCR?: boolean;
}

export const CentralAdminStudentsPage: React.FC = () => {
  // 1. Dynamic Departments Query from DB
  const { data: deptsData, refetch: refetchDepts } = useGetDepartmentsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const departmentList: { id: string; code: string; name: string }[] = useMemo(() => {
    const list: Department[] =
      deptsData?.departments ||
      (deptsData as any)?.data ||
      (Array.isArray(deptsData) ? (deptsData as Department[]) : []);

    if (list && list.length > 0) {
      return list.map(d => ({
        id: d._id,
        code: (d.shortCode || d.code || 'CSE').toUpperCase().trim(),
        name: d.name,
      }));
    }

    return [
      { id: '', code: 'CSE', name: 'Department of Computer Science & Engineering' },
      { id: '', code: 'ARCH', name: 'Department of Architecture' },
      { id: '', code: 'BBA', name: 'Department of Business Administration' },
      { id: '', code: 'EEE', name: 'Department of Electrical & Electronic Engineering' },
      { id: '', code: 'LAW', name: 'Department of Law' },
      { id: '', code: 'PHARM', name: 'Department of Pharmacy' },
      { id: '', code: 'ENG', name: 'Department of English' },
      { id: '', code: 'ECO', name: 'Department of Economics' },
      { id: '', code: 'MATH', name: 'Department of Mathematics' },
      { id: '', code: 'SOC', name: 'Department of Sociology' },
    ];
  }, [deptsData]);

  const { deptmentshort, deptCode } = useParams<{ deptmentshort?: string; deptCode?: string }>();
  const { user } = useAppSelector((state) => state.auth);
  const isCentralAdmin = user?.role === 'CENTRAL_ADMIN';

  const routeDept = (deptmentshort || deptCode || '').toUpperCase().trim();
  const [selectedDept, setSelectedDept] = useState<string>(routeDept || 'ALL');

  useEffect(() => {
    if (routeDept) {
      setSelectedDept(routeDept);
    }
  }, [routeDept]);

  // 2. Dynamic Batches Query for Page Filter
  const { data: batchesData } = useGetAllBatchesQuery(
    selectedDept === 'ALL' ? undefined : { deptCode: selectedDept }
  );

  const batchList: string[] = useMemo(() => {
    const raw: Batch[] = (batchesData as any)?.batches || [];
    const set = new Set<string>();
    raw.forEach(b => {
      if (b.batchCode) set.add(b.batchCode);
      else if (b.batchName) set.add(b.batchName.replace(/[^0-9]/g, ''));
    });
    return Array.from(set).sort((a, b) => Number(a) - Number(b));
  }, [batchesData]);

  // 3. Live Students Query from MongoDB Atlas
  const {
    data: studentsData,
    isLoading: isStudentsLoading,
    isFetching: isStudentsFetching,
    refetch: refetchStudents,
  } = useGetStudentsQuery(
    selectedDept === 'ALL' ? undefined : { deptCode: selectedDept },
    { refetchOnMountOrArgChange: true }
  );

  const [createStudentApi] = useCreateStudentMutation();
  const [updateStudentApi] = useUpdateStudentMutation();
  const [deleteStudentApi] = useDeleteStudentMutation();
  const [bulkUpsertStudentsApi, { isLoading: isBulkSubmitting }] = useBulkUpsertStudentsMutation();

  // Local state
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBatch, setSelectedBatch] = useState<string>('ALL');
  const [selectedSection, setSelectedSection] = useState<string>('ALL');
  const [selectedSemester, setSelectedSemester] = useState<string>('ALL');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [copiedField, setCopiedField] = useState<{ id: string; type: 'email' | 'phone' } | null>(null);

  // Dynamic Sections based on selectedBatch for the Filter Bar
  const availableSections: string[] = useMemo(() => {
    const rawBatches: Batch[] = (batchesData as any)?.batches || [];
    const secSet = new Set<string>();

    if (selectedBatch !== 'ALL') {
      const cleanSelected = selectedBatch.trim().toUpperCase();

      // 1. From batchesData matching selectedBatch (by batchCode or batchName)
      rawBatches.forEach((b: Batch) => {
        const code = b.batchCode?.trim().toUpperCase();
        const num = b.batchName ? b.batchName.replace(/[^0-9]/g, '') : '';
        if (code === cleanSelected || num === cleanSelected) {
          if (Array.isArray(b.sections)) {
            b.sections.forEach((s) => {
              const sec = s?.trim().toUpperCase();
              if (sec) secSet.add(sec);
            });
          }
        }
      });

      // 2. From actual students in current list matching this batch
      students.forEach((s) => {
        if (s.batch?.trim().toUpperCase() === cleanSelected && s.section?.trim()) {
          secSet.add(s.section.trim().toUpperCase());
        }
      });
    } else {
      // Gather all unique sections across the department
      rawBatches.forEach((b: Batch) => {
        if (Array.isArray(b.sections)) {
          b.sections.forEach((s) => {
            const sec = s?.trim().toUpperCase();
            if (sec) secSet.add(sec);
          });
        }
      });
      students.forEach((s) => {
        if (s.section?.trim()) {
          secSet.add(s.section.trim().toUpperCase());
        }
      });
    }

    if (secSet.size === 0) {
      secSet.add('A');
    }

    return Array.from(secSet).sort();
  }, [batchesData, students, selectedBatch]);

  // Keep selectedSection valid if availableSections changes
  useEffect(() => {
    if (selectedSection !== 'ALL' && !availableSections.includes(selectedSection)) {
      setSelectedSection('ALL');
    }
  }, [availableSections, selectedSection]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  // Bulk CSV Upload State
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkParsedRows, setBulkParsedRows] = useState<Array<{
    studentId: string;
    name: string;
    email: string;
    deptCode?: string;
    batch: string;
    section: string;
    semester: number;
    phone: string;
    bloodGroup: string;
    status: string;
    isExisting: boolean;
  }>>([]);
  const [bulkFileName, setBulkFileName] = useState('');
  const [bulkParseError, setBulkParseError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [formStudentId, setFormStudentId] = useState('');
  const [formName, setFormName] = useState('');
  const [formDeptCode, setFormDeptCode] = useState('CSE');
  const [formBatch, setFormBatch] = useState('56');
  const [formSection, setFormSection] = useState('A');
  const [formSemester, setFormSemester] = useState<number>(1);
  const [formBloodGroup, setFormBloodGroup] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formStatus, setFormStatus] = useState<StudentItem['status']>('Active');
  const [formIsCR, setFormIsCR] = useState<boolean>(false);

  // Form Cascading: Dependent Batches based on formDeptCode
  const formDeptObj = useMemo(() => {
    return departmentList.find(d => d.code === formDeptCode);
  }, [departmentList, formDeptCode]);

  const { data: formBatchesData } = useGetAllBatchesQuery(
    formDeptObj?.id ? { departmentId: formDeptObj.id } : { deptCode: formDeptCode }
  );

  const formAvailableBatches: Batch[] = useMemo(() => {
    return formBatchesData?.batches || [];
  }, [formBatchesData]);

  // Unified, deduplicated batches for the modal dropdown (grouped by batchCode with all sections merged)
  const formUniqueBatches = useMemo(() => {
    const map = new Map<string, { batchCode: string; name: string; currentSemester?: number; sections: string[] }>();

    const addBatchToMap = (b: Batch) => {
      const code = b.batchCode?.trim().toUpperCase();
      if (!code) return;
      const bSecs = Array.isArray(b.sections) ? b.sections.map((s) => s.trim().toUpperCase()).filter(Boolean) : [];
      if (!map.has(code)) {
        map.set(code, {
          batchCode: code,
          name: b.batchName || `Batch ${code}`,
          currentSemester: b.currentSemester,
          sections: bSecs.length > 0 ? bSecs : ['A'],
        });
      } else {
        const item = map.get(code)!;
        bSecs.forEach((sec) => {
          if (!item.sections.includes(sec)) item.sections.push(sec);
        });
      }
    };

    // 1. From formBatchesData (department-specific query)
    (formBatchesData?.batches || []).forEach(addBatchToMap);

    // 2. From current student list
    students.forEach((s) => {
      if (s.deptCode === formDeptCode && s.batch) {
        const code = s.batch.trim().toUpperCase();
        const sec = s.section?.trim().toUpperCase();
        if (!map.has(code)) {
          map.set(code, {
            batchCode: code,
            name: `Batch ${code}`,
            currentSemester: s.semester,
            sections: sec ? [sec] : ['A'],
          });
        } else if (sec) {
          const item = map.get(code)!;
          if (!item.sections.includes(sec)) item.sections.push(sec);
        }
      }
    });

    // 3. Ensure editing student's batch is available
    if (editingStudent?.batch) {
      const code = editingStudent.batch.trim().toUpperCase();
      const sec = editingStudent.section?.trim().toUpperCase();
      if (!map.has(code)) {
        map.set(code, {
          batchCode: code,
          name: `Batch ${code}`,
          currentSemester: editingStudent.semester,
          sections: sec ? [sec] : ['A'],
        });
      } else if (sec) {
        const item = map.get(code)!;
        if (!item.sections.includes(sec)) item.sections.push(sec);
      }
    }

    const arr = Array.from(map.values());
    return arr.sort((a, b) => {
      const numA = Number(a.batchCode);
      const numB = Number(b.batchCode);
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      return a.batchCode.localeCompare(b.batchCode);
    });
  }, [formBatchesData, formDeptCode, students, editingStudent]);

  // When batches load or change, ensure valid formBatch if creating new student
  useEffect(() => {
    if (formUniqueBatches.length > 0 && !editingStudent) {
      const exists = formUniqueBatches.some((b) => b.batchCode === formBatch?.trim().toUpperCase());
      if (!exists) {
        const first = formUniqueBatches[0];
        setFormBatch(first.batchCode);
        if (first.sections && first.sections.length > 0) {
          setFormSection(first.sections[0]);
        }
      }
    }
  }, [formUniqueBatches, formBatch, editingStudent]);

  // Auto-derived sections belonging strictly to the selected batch
  const formAvailableSections: string[] = useMemo(() => {
    if (!formBatch) return ['A'];
    const cleanBatch = formBatch.trim().toUpperCase();
    const batchInfo = formUniqueBatches.find((b) => b.batchCode === cleanBatch);

    const secSet = new Set<string>();

    if (batchInfo?.sections && batchInfo.sections.length > 0) {
      batchInfo.sections.forEach((s) => secSet.add(s.toUpperCase()));
    }

    // Also include editing student's section if same batch
    if (editingStudent && editingStudent.batch?.trim().toUpperCase() === cleanBatch && editingStudent.section?.trim()) {
      secSet.add(editingStudent.section.trim().toUpperCase());
    }

    // Fallback if batch somehow has no section
    if (secSet.size === 0) {
      secSet.add('A');
    }

    return Array.from(secSet).sort();
  }, [formBatch, formUniqueBatches, editingStudent]);

  // Keep formSection valid whenever formAvailableSections changes
  useEffect(() => {
    if (formAvailableSections.length > 0 && !editingStudent) {
      if (!formAvailableSections.includes(formSection)) {
        setFormSection(formAvailableSections[0]);
      }
    }
  }, [formAvailableSections, formSection, editingStudent]);

  // Sync MongoDB Atlas response to state
  useEffect(() => {
    const rawList: any[] =
      studentsData?.students ||
      (studentsData as any)?.data ||
      (Array.isArray(studentsData) ? studentsData : []);

    if (rawList && Array.isArray(rawList)) {
      const mapped: StudentItem[] = rawList.map(s => {
        const user = s.userId || {};
        const dept = s.departmentId || {};
        const batchObj = s.currentBatchId || s.admissionBatchId || {};
        const bCode = batchObj.batchCode || (batchObj.batchName ? batchObj.batchName.replace(/[^0-9]/g, '') : '56');

        let status: StudentItem['status'] = 'Active';
        if (s.tenureStatus === 'EXPIRED') status = 'Expired';
        else if (user.status === 'BANNED') status = 'On Leave';

        return {
          id: s._id,
          studentId: s.studentId || '',
          name: user.name || 'Student',
          email: user.email || `${s.studentId}@students.bu.edu.bd`,
          phone: s.phone || '',
          bloodGroup: s.bloodGroup || '',
          deptCode: (dept.shortCode || dept.code || 'CSE').toUpperCase(),
          department: dept.name || 'Academic Department',
          batch: bCode || '56',
          section: s.currentSection || 'A',
          semester: s.currentSemester || 1,
          status,
        };
      });

      setStudents(mapped);

      // Synchronize in-memory mirror for legacy routine pickers
      mapped.forEach(st => {
        saveAdminStudent({
          id: st.id,
          studentId: st.studentId,
          name: st.name,
          email: st.email,
          phone: st.phone,
          department: st.department,
          deptCode: st.deptCode,
          batch: st.batch,
          section: st.section,
          status: st.status === 'Expired' ? 'Graduated' : st.status,
        });
      });
    }
  }, [studentsData]);

  const showToast = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(prev => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const handleCopyText = (text: string, type: 'email' | 'phone', studentId: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField({ id: studentId, type });
    showToast(`Copied ${label}: ${text}`, 'success');
    setTimeout(() => {
      setCopiedField(prev => (prev?.id === studentId && prev?.type === type ? null : prev));
    }, 2000);
  };

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        q === '' ||
        s.name.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q);

      const matchesDept = selectedDept === 'ALL' || s.deptCode.toUpperCase() === selectedDept.toUpperCase();
      const matchesBatch = selectedBatch === 'ALL' || s.batch === selectedBatch;
      const matchesSection =
        selectedSection === 'ALL' ||
        (s.section && s.section.trim().toUpperCase() === selectedSection.trim().toUpperCase());
      const matchesSemester = selectedSemester === 'ALL' || String(s.semester) === selectedSemester;
      const matchesBlood = selectedBloodGroup === 'ALL' || s.bloodGroup === selectedBloodGroup;

      return matchesSearch && matchesDept && matchesBatch && matchesSection && matchesSemester && matchesBlood;
    });
  }, [students, searchQuery, selectedDept, selectedBatch, selectedSection, selectedSemester, selectedBloodGroup]);

  
  const handleToggleCR = async (student: StudentItem) => {
    if (student.isCR) {
      try {
        await updateStudentApi({ id: student.id, data: { isCR: false } }).unwrap();
        showToast(`${student.name} is no longer CR.`, 'success');
        refetchStudents();
      } catch (e: any) {
        showToast(e?.data?.message || 'Failed to update CR status', 'error');
      }
    } else {
      const batchCRCount = students.filter(
        s => s.deptCode === student.deptCode && s.batch === student.batch && s.isCR
      ).length;

      if (batchCRCount >= 2) {
        showToast(
          `ব্যাচ ${student.batch}-এ ইতিমধ্যেই ২ জন CR আছেন! এক ব্যাচে সর্বোচ্চ ২ জন CR হতে পারে।`,
          'warning'
        );
        return;
      }

      try {
        await updateStudentApi({ id: student.id, data: { isCR: true } }).unwrap();
        showToast(`${student.name} কে Batch ${student.batch}-এর CR নির্ধারণ করা হয়েছে।`, 'success');
        refetchStudents();
      } catch (e: any) {
        showToast(e?.data?.message || 'Failed to update CR status', 'error');
      }
    }
  };

  const handleOpenCreateModal = () => {
    setEditingStudent(null);
    setFormStudentId('');
    setFormName('');
    const defaultDept = selectedDept === 'ALL' ? 'CSE' : selectedDept;
    setFormDeptCode(defaultDept);
    const initialBatch = formUniqueBatches[0]?.batchCode || batchList[0] || '56';
    setFormBatch(initialBatch);
    const initialBatchInfo = formUniqueBatches.find((b) => b.batchCode === initialBatch);
    const initialSec = initialBatchInfo?.sections?.[0] || 'A';
    setFormSection(initialSec);
    setFormSemester(initialBatchInfo?.currentSemester || 1);
    setFormBloodGroup('');
    setFormEmail('');
    setFormPhone('');
    setFormStatus('Active');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (student: StudentItem) => {
    setEditingStudent(student);
    setFormStudentId(student.studentId);
    setFormName(student.name);
    setFormDeptCode(student.deptCode || 'CSE');
    setFormBatch(student.batch || '56');
    setFormSection(student.section || 'A');
    setFormSemester(student.semester || 1);
    setFormBloodGroup(student.bloodGroup || '');
    setFormEmail(student.email);
    setFormPhone(student.phone);
    setFormStatus(student.status);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formStudentId.trim() || !formName.trim()) {
      showToast('Please fill out student ID and full name.', 'warning');
      return;
    }

    const cleanId = formStudentId.trim().toUpperCase();
    const cleanEmail = (
      formEmail.trim() || `${cleanId.toLowerCase()}@students.bu.edu.bd`
    ).toLowerCase();

    // Strict Unique Student ID Check
    const duplicateId = students.find(
      s => s.studentId.toUpperCase() === cleanId && s.id !== editingStudent?.id
    );
    if (duplicateId) {
      showToast(
        `The Student ID "${cleanId}" is already registered to ${duplicateId.name}. Every student must have a unique Student ID.`,
        'error'
      );
      return;
    }

    // Strict Unique Email Check
    const duplicateEmail = students.find(
      s => s.email.toLowerCase() === cleanEmail && s.id !== editingStudent?.id
    );
    if (duplicateEmail) {
      showToast(
        `The email "${cleanEmail}" is already registered to ${duplicateEmail.name}. Since email is used for login, every student must have a unique email.`,
        'error'
      );
      return;
    }

    const payload = {
      studentId: cleanId,
      name: formName.trim(),
      deptCode: formDeptCode,
      batch: formBatch.trim(),
      batchNumber: formBatch.trim(),
      section: formSection.trim().toUpperCase(),
      currentSection: formSection.trim().toUpperCase(),
      currentSemester: Number(formSemester) || 1,
      semester: Number(formSemester) || 1,
      bloodGroup: formBloodGroup.trim(),
      email: cleanEmail,
      phone: formPhone.trim(),
      status: formStatus,
      tenureStatus: formStatus === 'Expired' ? 'EXPIRED' : 'ACTIVE',
      password: 'student123',
    };

    try {
      if (editingStudent) {
        await updateStudentApi({ id: editingStudent.id, ...payload }).unwrap();
        setIsModalOpen(false);
        showToast(`🎉 Student ${cleanId} (${formName}) updated in database!`, 'success');
        refetchStudents();
      } else {
        await createStudentApi(payload).unwrap();
        setIsModalOpen(false);
        showToast(`🎉 Student ${cleanId} (${formName}) enrolled in database!`, 'success');
        refetchStudents();
      }
    } catch (err: any) {
      console.error('Student Save Error:', err);
      showToast(
        err?.data?.message || err?.message || 'Failed to save student to database',
        'error'
      );
    }
  };

  const handleDelete = async (id: string, studentId: string, name: string) => {
    try {
      await deleteStudentApi(id).unwrap();
      deleteAdminStudent(id);
      setDeleteConfirmId(null);
      showToast(`Student ${studentId} (${name}) permanently deleted from database.`, 'success');
      refetchStudents();
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Could not delete student from database', 'error');
    }
  };

  // Export current students to CSV
  const handleExportCSV = () => {
    const targetStudents = filteredStudents.length > 0 ? filteredStudents : students;
    if (targetStudents.length === 0) {
      showToast('No student records available to export.', 'warning');
      return;
    }

    const headers = ['Student ID', 'Full Name', 'Department', 'Email', 'Batch', 'Section', 'Semester', 'Phone', 'Blood Group', 'Status'];
    const rows = targetStudents.map((s) => [
      `"${s.studentId}"`,
      `"${s.name.replace(/"/g, '""')}"`,
      `"${s.deptCode}"`,
      `"${s.email}"`,
      `"${s.batch}"`,
      `"${s.section}"`,
      `"${s.semester || 1}"`,
      `"${s.phone}"`,
      `"${s.bloodGroup}"`,
      `"${s.status}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `DailyCampus_${selectedDept}_Students_Roster.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${targetStudents.length} student(s) to CSV file.`, 'success');
  };

  // Download Sample CSV Template
  const handleDownloadSampleCSV = () => {
    const headers = ['Student ID', 'Full Name', 'Department', 'Email', 'Batch', 'Section', 'Semester', 'Phone', 'Blood Group', 'Status'];
    const sampleRows = [
      ['0421-2101', 'Md. Tanvir Hasan', 'CSE', '0421-2101@students.bu.edu.bd', '65', 'A', '1', '01712345678', 'B+', 'Active'],
      ['0421-2102', 'Fatema Tuz Zohra', 'CSE', '0421-2102@students.bu.edu.bd', '65', 'B', '1', '01812345678', 'A+', 'Active'],
      ['0421-2103', 'Ashraful Alam', 'ARCH', '0421-2103@students.bu.edu.bd', '66', 'A', '2', '01912345678', 'O+', 'Active'],
    ];

    const csvContent = '\uFEFF' + [headers.join(','), ...sampleRows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `DailyCampus_Student_Upload_Template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Downloaded sample student CSV template.', 'success');
  };

  // Robust CSV Line Parser
  const parseCSVText = (text: string) => {
    const lines = text.split(/\r\n|\n|\r/).filter((l) => l.trim() !== '');
    if (lines.length < 2) {
      throw new Error('CSV file must contain a header row and at least one student data row.');
    }

    const parseLine = (line: string): string[] => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          if (inQuotes && line[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if ((char === ',' || char === ';' || char === '\t') && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result;
    };

    const rawHeaders = parseLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));

    const findCol = (aliases: string[]) => {
      return rawHeaders.findIndex((h) => aliases.some((a) => h.includes(a)));
    };

    const idIdx = findCol(['studentid', 'id', 'roll', 'student']);
    const nameIdx = findCol(['name', 'fullname', 'studentname']);
    const deptIdx = findCol(['dept', 'department', 'deptcode']);
    const emailIdx = findCol(['email', 'mail']);
    const batchIdx = findCol(['batch', 'batchcode', 'batchnumber']);
    const secIdx = findCol(['section', 'sec']);
    const semIdx = findCol(['semester', 'sem']);
    const phoneIdx = findCol(['phone', 'mobile', 'contact', 'cell']);
    const bloodIdx = findCol(['blood', 'group', 'bloodgroup']);
    const statusIdx = findCol(['status']);

    if (idIdx === -1 || nameIdx === -1) {
      throw new Error('CSV must contain "Student ID" and "Full Name" columns.');
    }

    const parsed: typeof bulkParsedRows = [];

    for (let i = 1; i < lines.length; i++) {
      const cells = parseLine(lines[i]);
      if (cells.length === 0 || (cells.length === 1 && !cells[0])) continue;

      const studentId = (cells[idIdx] || '').trim().toUpperCase();
      const name = (cells[nameIdx] || '').trim();
      if (!studentId || !name) continue;

      const deptCode = deptIdx !== -1 && cells[deptIdx] ? cells[deptIdx].trim().toUpperCase() : selectedDept !== 'ALL' ? selectedDept : 'CSE';
      const email = emailIdx !== -1 && cells[emailIdx] ? cells[emailIdx].trim().toLowerCase() : `${studentId.toLowerCase()}@students.bu.edu.bd`;
      const batch = batchIdx !== -1 && cells[batchIdx] ? cells[batchIdx].trim() : '65';
      const section = secIdx !== -1 && cells[secIdx] ? cells[secIdx].trim().toUpperCase() : 'A';
      const semester = semIdx !== -1 && cells[semIdx] ? parseInt(cells[semIdx], 10) || 1 : 1;
      const phone = phoneIdx !== -1 && cells[phoneIdx] ? cells[phoneIdx].trim() : '';
      const bloodGroup = bloodIdx !== -1 && cells[bloodIdx] ? cells[bloodIdx].trim().toUpperCase() : '';
      const status = statusIdx !== -1 && cells[statusIdx] ? cells[statusIdx].trim() : 'Active';

      const isExisting = students.some((s) => s.studentId.toUpperCase() === studentId);

      parsed.push({
        studentId,
        name,
        deptCode,
        email,
        batch,
        section,
        semester,
        phone,
        bloodGroup,
        status,
        isExisting,
      });
    }

    if (parsed.length === 0) {
      throw new Error('No valid student rows found in the CSV.');
    }

    return parsed;
  };

  // Handle CSV file selection
  const handleBulkFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setBulkFileName(file.name);
    setBulkParseError(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = parseCSVText(text);
        setBulkParsedRows(parsed);
      } catch (err: any) {
        setBulkParseError(err.message || 'Failed to parse CSV file.');
        setBulkParsedRows([]);
      }
    };
    reader.onerror = () => {
      setBulkParseError('Failed to read file from disk.');
    };
    reader.readAsText(file);
  };

  // Confirm and submit bulk upsert
  const handleBulkSubmit = async () => {
    if (bulkParsedRows.length === 0) {
      showToast('No students to upload.', 'warning');
      return;
    }

    try {
      const res = await bulkUpsertStudentsApi({
        deptCode: selectedDept !== 'ALL' ? selectedDept : undefined,
        students: bulkParsedRows.map((r) => ({
          studentId: r.studentId,
          name: r.name,
          deptCode: r.deptCode,
          email: r.email,
          batch: r.batch,
          section: r.section,
          currentSection: r.section,
          currentSemester: r.semester,
          phone: r.phone,
          bloodGroup: r.bloodGroup,
          status: r.status,
          password: 'student123',
        })),
      }).unwrap();

      showToast(
        res.message || `Successfully processed ${res.total} students (${res.updatedCount} updated, ${res.createdCount} new).`,
        'success'
      );
      setIsBulkModalOpen(false);
      setBulkParsedRows([]);
      setBulkFileName('');
      refetchStudents();
    } catch (err: any) {
      showToast(err?.data?.message || err?.message || 'Bulk import failed.', 'error');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Toast Notification (Bottom Right, Clean & Dynamic) */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[9999] max-w-md bg-white text-slate-800 p-4 rounded-xl shadow-2xl border text-xs font-medium flex items-start gap-3 transition-all animate-in fade-in slide-in-from-bottom-3 duration-200 ${
            toast.type === 'error'
              ? 'border-red-300 ring-2 ring-red-100'
              : toast.type === 'warning'
              ? 'border-amber-300 ring-2 ring-amber-100'
              : 'border-emerald-300 ring-2 ring-emerald-100'
          }`}
        >
          {toast.type === 'error' && (
            <div className="w-6 h-6 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0 border border-red-200 mt-0.5">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
          )}
          {toast.type === 'warning' && (
            <div className="w-6 h-6 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200 mt-0.5">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
          )}
          {toast.type === 'success' && (
            <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200 mt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          )}
          <div className="flex-1 min-w-0 pr-1">
            <span
              className={`font-bold block text-xs ${
                toast.type === 'error'
                  ? 'text-red-700'
                  : toast.type === 'warning'
                  ? 'text-amber-700'
                  : 'text-slate-900'
              }`}
            >
              {toast.type === 'error' ? 'Notice Error' : toast.type === 'warning' ? 'Notice' : 'Success'}
            </span>
            <span className="text-slate-600 font-normal leading-relaxed text-[11px] mt-0.5 block">
              {toast.message}
            </span>
          </div>
          <button
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer shrink-0"
            title="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Department Switcher for Central Admin on Department Routes */}
      {routeDept && isCentralAdmin && (
        <DepartmentSwitcher
          currentDeptCode={routeDept.toLowerCase()}
          activeSubTab="students"
        />
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg sm:text-xl font-bold text-[#8E040D] tracking-tight">
              {routeDept ? `${routeDept} Department Students` : 'Central Student Registry'}
            </h1>
            <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
              ({students.length})
            </span>
          </div>
          <div className="h-0.5 w-12 bg-[#8E040D] mt-1" />
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Refresh Button */}
          <button
            onClick={() => {
              refetchStudents();
              refetchDepts();
            }}
            disabled={isStudentsFetching}
            className="p-2 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer flex items-center gap-1.5"
            title="Refresh from MongoDB Atlas"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isStudentsFetching ? 'animate-spin text-[#8E040D]' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-white border border-slate-200 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'table' ? 'bg-[#8E040D] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Table View"
            >
              <Table className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'cards' ? 'bg-[#8E040D] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Cards View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
          </div>

          {/* Export CSV Button */}
          <button
            onClick={handleExportCSV}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-2xs cursor-pointer"
            title="Download current students as CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          {/* Bulk CSV Upload Button */}
          <button
            onClick={() => {
              setBulkParsedRows([]);
              setBulkFileName('');
              setBulkParseError(null);
              setIsBulkModalOpen(true);
            }}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs cursor-pointer"
            title="Upload CSV to update existing rows or add new students"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
            <span>Bulk CSV</span>
          </button>

          {/* Add Student Button */}
          <button
            onClick={handleOpenCreateModal}
            className="flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors bg-[#8E040D] hover:bg-[#720209] text-white shadow-2xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by student ID, full name, email, or phone..."
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#8E040D] focus:bg-white bg-slate-50 transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Department Select */}
            <div className="flex items-center gap-1.5">
              <label className="text-xs font-bold text-slate-600 shrink-0">Department:</label>
              {!routeDept ? (
                <select
                  value={selectedDept}
                  onChange={e => {
                    setSelectedDept(e.target.value);
                    setSelectedBatch('ALL');
                    setSelectedSection('ALL');
                  }}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#8E040D] cursor-pointer"
                >
                  <option value="ALL">All Departments</option>
                  {departmentList.map(d => (
                    <option key={d.code} value={d.code}>
                      {d.code}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-800">
                  {routeDept}
                </div>
              )}
            </div>

            {/* Batch Select */}
            <div className="flex items-center gap-1.5">
              <label className="text-xs font-bold text-slate-600 shrink-0">Batch:</label>
              <select
                value={selectedBatch}
                onChange={e => {
                  setSelectedBatch(e.target.value);
                  setSelectedSection('ALL');
                }}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#8E040D] cursor-pointer"
              >
                <option value="ALL">All Batches</option>
                {batchList.map(b => (
                  <option key={b} value={b}>
                    Batch {b}
                  </option>
                ))}
              </select>
            </div>

            {/* Section Select (Dynamically populated based on selected Batch) */}
            <div className="flex items-center gap-1.5">
              <label className="text-xs font-bold text-slate-600 shrink-0">Section:</label>
              <select
                value={selectedSection}
                onChange={e => setSelectedSection(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#8E040D] cursor-pointer"
              >
                <option value="ALL">
                  {selectedBatch === 'ALL' ? 'All Sections' : `All Batch ${selectedBatch} Sections`}
                </option>
                {availableSections.map(sec => (
                  <option key={sec} value={sec}>
                    Section {sec}
                  </option>
                ))}
              </select>
            </div>

            {/* Blood Group Select */}
            <div className="flex items-center gap-1.5">
              <label className="text-xs font-bold text-slate-600 shrink-0">Blood:</label>
              <select
                value={selectedBloodGroup}
                onChange={e => setSelectedBloodGroup(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#8E040D] cursor-pointer"
              >
                <option value="ALL">All Groups</option>
                {BLOOD_GROUPS.map(bg => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            {/* Semester Select */}
            <div className="flex items-center gap-1.5">
              <label className="text-xs font-bold text-slate-600 shrink-0">Semester:</label>
              <select
                value={selectedSemester}
                onChange={e => setSelectedSemester(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#8E040D] cursor-pointer"
              >
                <option value="ALL">All Semesters</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(sem => (
                  <option key={sem} value={String(sem)}>
                    {sem === 1 ? '1st' : sem === 2 ? '2nd' : sem === 3 ? '3rd' : `${sem}th`} Sem
                  </option>
                ))}
              </select>
            </div>

            {/* Reset All Filters Button */}
            {(searchQuery || selectedBatch !== 'ALL' || selectedSection !== 'ALL' || selectedSemester !== 'ALL' || selectedBloodGroup !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedBatch('ALL');
                  setSelectedSection('ALL');
                  setSelectedBloodGroup('ALL');
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                title="Reset all filters"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Student List View */}
      {isStudentsLoading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-2xs">
          <RefreshCw className="w-6 h-6 text-[#8E040D] animate-spin mx-auto mb-2" />
          <div className="text-xs font-bold text-slate-700">Loading Students from MongoDB Atlas...</div>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-2xs">
          <GraduationCap className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <div className="text-base font-bold text-slate-800">No students found</div>
          <div className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchQuery || selectedDept !== 'ALL' || selectedBatch !== 'ALL' || selectedSection !== 'ALL' || selectedBloodGroup !== 'ALL'
              ? 'Try clearing your search or filters to view enrolled students.'
              : 'Enroll new students using the "Add Student" button above.'}
          </div>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-bold">
                  <th className="py-3 px-4">Student ID</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Department & Batch</th>
                  <th className="py-3 px-4">Semester</th>
                  <th className="py-3 px-4">Blood</th>
                  <th className="py-3 px-4">Login & Contact</th>
                  <th className="py-3 px-4 text-center">CR</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map(student => (
                  <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      <div className="flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-[#8E040D]" />
                        <span>{student.studentId}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{student.name}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">
                        <span className="font-mono text-[#8E040D] mr-1">{student.deptCode}</span>
                        <span>• Batch {student.batch} (Sec {student.section})</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-md font-mono text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {student.semester ? `${student.semester}${['th','st','nd','rd'][(student.semester%100-20)%10] || ['th','st','nd','rd'][student.semester%100] || 'th'} Sem` : '1st Sem'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {student.bloodGroup ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          <Droplet className="w-2.5 h-2.5 fill-rose-600 text-rose-600" />
                          <span>{student.bloodGroup}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 font-mono text-[11px]">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-1">
                        <button
                          onClick={() => handleCopyText(student.email, 'email', student.id, 'Email')}
                          className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer text-left group"
                          title="Click to copy email"
                        >
                          <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[170px] text-slate-600 group-hover:text-slate-900">
                            {student.email}
                          </span>
                          {copiedField?.id === student.id && copiedField.type === 'email' ? (
                            <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                          ) : (
                            <Copy className="w-3 h-3 text-slate-400 opacity-60 group-hover:opacity-100 shrink-0" />
                          )}
                        </button>
                        {student.phone && (
                          <button
                            onClick={() => handleCopyText(student.phone, 'phone', student.id, 'Phone')}
                            className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 cursor-pointer text-left group font-mono text-[11px]"
                            title="Click to copy phone"
                          >
                            <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{student.phone}</span>
                            {copiedField?.id === student.id && copiedField.type === 'phone' ? (
                              <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                            ) : (
                              <Copy className="w-3 h-3 text-slate-400 opacity-60 group-hover:opacity-100 shrink-0" />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          student.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : student.status === 'On Leave'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}
                      >
                        {student.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEditModal(student)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Edit Student"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(student.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete Student"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStudents.map(student => (
            <div
              key={student.id}
              className="bg-white border border-slate-200 border-l-4 border-l-[#8E040D] p-4 rounded-xl flex flex-col justify-between shadow-2xs hover:shadow-xs transition-shadow"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-1 font-mono text-xs font-bold text-slate-600">
                    <GraduationCap className="w-3.5 h-3.5 text-[#8E040D]" />
                    <span>{student.studentId}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {student.bloodGroup && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                        <Droplet className="w-2.5 h-2.5 fill-rose-600 text-rose-600" />
                        <span>{student.bloodGroup}</span>
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        student.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : student.status === 'On Leave'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}
                    >
                      {student.status}
                    </span>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-slate-900 mt-2">{student.name}</h3>
                <div className="text-xs font-semibold text-slate-700 mt-0.5 flex items-center gap-1.5 flex-wrap">
                  <span className="text-[#8E040D] font-mono mr-1">{student.deptCode}</span>
                  <span>• Batch {student.batch} (Sec {student.section})</span>
                  <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-mono font-bold">
                    {student.semester ? `${student.semester}${['th','st','nd','rd'][(student.semester%100-20)%10] || ['th','st','nd','rd'][student.semester%100] || 'th'} Sem` : '1st Sem'}
                  </span>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{student.email}</span>
                  </div>
                  {student.phone && (
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{student.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => handleOpenEditModal(student)}
                  className="px-2.5 py-1 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Edit
                </button>
                <button
                  onClick={() => setDeleteConfirmId(student.id)}
                  className="px-2.5 py-1 border border-red-200 text-red-700 rounded-lg text-xs font-semibold hover:bg-red-50 transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-xl p-5 max-w-sm w-full shadow-xl">
            <div className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="text-base font-bold text-slate-900">Confirm Student Removal</h3>
            </div>
            <div className="text-xs text-slate-600 mt-2 leading-relaxed">
              Are you sure you want to permanently remove this student record from MongoDB Atlas? The associated user login account will also be deleted.
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const target = students.find(s => s.id === deleteConfirmId);
                  if (target) handleDelete(target.id, target.studentId, target.name);
                }}
                className="px-3.5 py-1.5 bg-[#8E040D] hover:bg-[#720209] text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                Delete Student
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Student Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-5 max-h-[92vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-5 bg-[#8E040D] rounded-xs" />
                <h2 className="text-base font-bold text-slate-900">
                  {editingStudent ? `Edit Student (${editingStudent.studentId})` : 'Enroll New Student'}
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="py-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Student ID */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-mono uppercase font-bold text-slate-700">
                      Student ID *
                    </label>
                    {formStudentId.trim() &&
                      students.some(
                        s =>
                          s.studentId.toUpperCase() === formStudentId.trim().toUpperCase() &&
                          s.id !== editingStudent?.id
                      ) && (
                        <span className="text-[10px] text-red-600 font-bold animate-pulse">
                          ⚠️ Already in use
                        </span>
                      )}
                  </div>
                  <input
                    type="text"
                    required
                    value={formStudentId}
                    onChange={e => setFormStudentId(e.target.value.toUpperCase())}
                    placeholder="e.g. 20230104056"
                    className={`w-full rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none transition-colors ${
                      formStudentId.trim() &&
                      students.some(
                        s =>
                          s.studentId.toUpperCase() === formStudentId.trim().toUpperCase() &&
                          s.id !== editingStudent?.id
                      )
                        ? 'bg-red-50/70 border border-red-300 text-red-900 focus:border-red-500'
                        : 'bg-slate-50 border border-slate-200 text-slate-900 focus:border-slate-400 focus:bg-white'
                    }`}
                  />
                </div>

                {/* Full Name */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="e.g. Nazmul Hasan"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white"
                  />
                </div>

                {/* Department Select (Dynamic from DB) */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Department *
                  </label>
                  <select
                    value={formDeptCode}
                    onChange={e => setFormDeptCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer"
                  >
                    {departmentList.map(d => (
                      <option key={d.code} value={d.code}>
                        {d.code} - {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Cascading Batch Number */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Batch *
                  </label>
                  {formUniqueBatches.length > 0 ? (
                    <select
                      value={formBatch}
                      onChange={e => {
                        const newBatch = e.target.value.trim().toUpperCase();
                        setFormBatch(newBatch);
                        const bInfo = formUniqueBatches.find((b) => b.batchCode === newBatch);
                        if (bInfo) {
                          if (bInfo.sections && bInfo.sections.length > 0) {
                            setFormSection(bInfo.sections[0]);
                          }
                          if (bInfo.currentSemester) {
                            setFormSemester(bInfo.currentSemester);
                          }
                        }
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer"
                    >
                      {formUniqueBatches.map(b => (
                        <option key={b.batchCode} value={b.batchCode}>
                          Batch {b.batchCode} {b.sections.length > 0 ? `(${b.sections.map(s => `Sec ${s}`).join(', ')})` : ''}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      required
                      value={formBatch}
                      onChange={e => setFormBatch(e.target.value.trim().toUpperCase())}
                      placeholder="e.g. 56"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white"
                    />
                  )}
                </div>

                {/* Cascading Section */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-mono uppercase font-bold text-slate-700">
                      Section * <span className="text-slate-400 font-normal">(Batch {formBatch || 'N/A'})</span>
                    </label>
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-mono">
                      {formAvailableSections.length} {formAvailableSections.length === 1 ? 'Section' : 'Sections'}
                    </span>
                  </div>
                  <select
                    value={formSection}
                    onChange={e => setFormSection(e.target.value.toUpperCase())}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer"
                  >
                    {formAvailableSections.map(sec => (
                      <option key={sec} value={sec}>
                        Section {sec}
                      </option>
                    ))}
                  </select>

                  {/* Quick Selectable Badges for Sections in this Batch */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    <span className="text-[10px] text-slate-400 font-mono">Select:</span>
                    {formAvailableSections.map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setFormSection(sec)}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold font-mono transition-all cursor-pointer ${
                          formSection === sec
                            ? 'bg-[#8E040D] text-white shadow-2xs scale-105'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                        }`}
                      >
                        Section {sec}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Current Semester (Auto-populated from Batch, with manual edit option) */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-mono uppercase font-bold text-slate-700">
                      Current Semester *
                    </label>
                    <span className="text-[10px] text-red-700 font-bold bg-red-50 border border-red-200 px-1.5 py-0.5 rounded font-mono">
                      {formSemester === 1 ? '1st' : formSemester === 2 ? '2nd' : formSemester === 3 ? '3rd' : `${formSemester}th`} Semester
                    </span>
                  </div>
                  <select
                    value={formSemester}
                    onChange={e => setFormSemester(Number(e.target.value) || 1)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(sem => (
                      <option key={sem} value={sem}>
                        {sem === 1 ? '1st' : sem === 2 ? '2nd' : sem === 3 ? '3rd' : `${sem}th`} Semester
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Auto-synced from Batch {formBatch || 'current'}, or select manually.
                  </p>
                </div>

                {/* Blood Group & CR Switch (Same Line) */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-mono uppercase font-bold text-slate-700">
                      Blood Group
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={formBloodGroup}
                      onChange={e => setFormBloodGroup(e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer"
                    >
                      <option value="">Select Blood Group</option>
                      {BLOOD_GROUPS.map(bg => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>

                    {/* Compact CR and Switch */}
                    <div
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-colors shrink-0 ${
                        formIsCR
                          ? 'bg-amber-50 border-amber-300 text-amber-900'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                      title={formIsCR ? 'Student is Class Representative (CR)' : 'Click switch to mark as CR'}
                    >
                      <span className="text-xs font-bold font-mono">CR</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formIsCR}
                          onChange={(e) => setFormIsCR(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-7 h-4 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-amber-600"></div>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={e => setFormStatus(e.target.value as StudentItem['status'])}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>

                {/* Institutional Email */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-mono uppercase font-bold text-slate-700">
                      Email (Login ID - Unique)
                    </label>
                    {formEmail.trim() &&
                      students.some(
                        s =>
                          s.email.toLowerCase() === formEmail.trim().toLowerCase() &&
                          s.id !== editingStudent?.id
                      ) && (
                        <span className="text-[10px] text-red-600 font-bold animate-pulse">
                          ⚠️ Already in use
                        </span>
                      )}
                  </div>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={e => setFormEmail(e.target.value.toLowerCase())}
                    placeholder="e.g. 20230104056@students.bu.edu.bd"
                    className={`w-full rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none transition-colors ${
                      formEmail.trim() &&
                      students.some(
                        s =>
                          s.email.toLowerCase() === formEmail.trim().toLowerCase() &&
                          s.id !== editingStudent?.id
                      )
                        ? 'bg-red-50/70 border border-red-300 text-red-900 focus:border-red-500'
                        : 'bg-slate-50 border border-slate-200 text-slate-900 focus:border-slate-400 focus:bg-white'
                    }`}
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-[11px] font-mono uppercase font-bold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={e => setFormPhone(e.target.value)}
                    placeholder="e.g. 01711-224421"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#8E040D] hover:bg-[#720209] text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
                >
                  {editingStudent ? 'Save Changes' : 'Enroll Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Bulk CSV Import Modal ─────────────────────────────────────────── */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full p-6 shadow-2xl max-h-[92vh] flex flex-col animate-in zoom-in-95">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      Bulk Student CSV Import & Sync
                    </h2>
                    <span className="font-bold text-[#8E040D] bg-red-50 border border-red-100 px-2 py-0.5 rounded text-[11px] font-mono">
                      {selectedDept !== 'ALL' ? selectedDept : 'All Departments'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update existing students in their current row, or enroll new students in bulk.
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsBulkModalOpen(false);
                  setBulkParsedRows([]);
                  setBulkFileName('');
                  setBulkParseError(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* CSV Format & Headers Reference Card */}
            <div className="mt-3 bg-slate-50 border border-slate-200 rounded-xl p-3 shrink-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-200/80">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-[#8E040D]" />
                  <span className="text-xs font-bold text-slate-800">
                    Required CSV Header Format (Columns):
                  </span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const headers = ['Student ID', 'Full Name', 'Department', 'Email', 'Batch', 'Section', 'Semester', 'Phone', 'Blood Group', 'Status'];
                    const tsvText = headers.join('\t');
                    const htmlTable = `<table><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></table>`;

                    try {
                      if (navigator.clipboard && window.ClipboardItem) {
                        const blobText = new Blob([tsvText], { type: 'text/plain' });
                        const blobHtml = new Blob([htmlTable], { type: 'text/html' });
                        await navigator.clipboard.write([
                          new ClipboardItem({
                            'text/plain': blobText,
                            'text/html': blobHtml,
                          }),
                        ]);
                      } else {
                        await navigator.clipboard.writeText(tsvText);
                      }
                      showToast('Copied! Paste into Excel / Sheets (splits into 10 separate columns).', 'success');
                    } catch (e) {
                      navigator.clipboard.writeText(tsvText);
                      showToast('Copied! Paste into Excel / Sheets.', 'success');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg shadow-2xs transition-colors cursor-pointer w-fit"
                  title="Copy headers to paste across separate columns in Excel"
                >
                  <Copy className="w-3 h-3 text-slate-500" />
                  <span>Copy Headers (for Excel / CSV)</span>
                </button>
              </div>

              {/* Visual Column Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-10 gap-1.5 font-mono text-[11px]">
                <div className="bg-white border border-slate-200 rounded-lg p-1.5 text-center shadow-2xs">
                  <div className="font-bold text-slate-900 truncate">Student ID</div>
                  <div className="text-[9px] text-[#8E040D] font-sans font-semibold">Row Match Key*</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-1.5 text-center shadow-2xs">
                  <div className="font-bold text-slate-900 truncate">Full Name</div>
                  <div className="text-[9px] text-emerald-700 font-sans font-semibold">Required*</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-1.5 text-center shadow-2xs">
                  <div className="font-bold text-slate-900 truncate">Department</div>
                  <div className="text-[9px] text-slate-500 font-sans font-semibold">e.g. CSE</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-1.5 text-center shadow-2xs">
                  <div className="font-bold text-slate-900 truncate">Email</div>
                  <div className="text-[9px] text-slate-500 font-sans font-semibold">Login / Auto</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-1.5 text-center shadow-2xs">
                  <div className="font-bold text-slate-900 truncate">Batch</div>
                  <div className="text-[9px] text-blue-700 font-sans font-semibold">e.g. 56</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-1.5 text-center shadow-2xs">
                  <div className="font-bold text-slate-900 truncate">Section</div>
                  <div className="text-[9px] text-indigo-700 font-sans font-semibold">e.g. A / B</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-1.5 text-center shadow-2xs">
                  <div className="font-bold text-slate-900 truncate">Semester</div>
                  <div className="text-[9px] text-slate-500 font-sans font-semibold">1 to 12</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-1.5 text-center shadow-2xs">
                  <div className="font-bold text-slate-900 truncate">Phone</div>
                  <div className="text-[9px] text-slate-500 font-sans font-semibold">Mobile No</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-1.5 text-center shadow-2xs">
                  <div className="font-bold text-slate-900 truncate">Blood Group</div>
                  <div className="text-[9px] text-red-600 font-sans font-semibold">A+, B+, O+...</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-1.5 text-center shadow-2xs">
                  <div className="font-bold text-slate-900 truncate">Status</div>
                  <div className="text-[9px] text-slate-500 font-sans font-semibold">Active</div>
                </div>
              </div>

              {/* Bottom Helper Bar (No example row) */}
              <div className="mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-slate-500 pt-1.5 border-t border-slate-200/60 font-sans">
                <span className="text-slate-600">
                  💡 <strong>Copy Headers</strong>-এ ক্লিক করে এক্সেলে পেস্ট করলেই প্রতিটি কলাম আলাদা আলাদা সেলে চলে যাবে।
                </span>
                <span className="text-amber-800 font-medium shrink-0">
                  Default Password: <code className="font-mono font-bold bg-amber-100 text-amber-900 px-1 rounded">student123</code>
                </span>
              </div>
            </div>

            {/* File Upload & Sample Download Bar */}
            <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 flex-1">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".csv,text/csv"
                  onChange={handleBulkFileChange}
                  className="hidden"
                  id="csv-file-input-central"
                />
                <label
                  htmlFor="csv-file-input-central"
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  <FileUp className="w-4 h-4 text-[#8E040D]" />
                  <span>{bulkFileName ? 'Change CSV File' : 'Select CSV File'}</span>
                </label>

                {bulkFileName && (
                  <span className="text-xs font-mono text-slate-600 truncate max-w-xs bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-lg">
                    {bulkFileName}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleDownloadSampleCSV}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
                title="Download template with required headers"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Download Sample Template</span>
              </button>
            </div>

            {/* Error Message if parsing failed */}
            {bulkParseError && (
              <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium shrink-0 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{bulkParseError}</span>
              </div>
            )}

            {/* Preview Table */}
            <div className="mt-4 flex-1 overflow-hidden flex flex-col border border-slate-200 rounded-xl min-h-[220px]">
              <div className="bg-slate-50/90 px-4 py-2 border-b border-slate-200 flex items-center justify-between shrink-0">
                <span className="text-xs font-bold text-slate-700">
                  Parsed Data Preview
                </span>
                {bulkParsedRows.length > 0 && (
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 font-semibold border border-blue-200">
                      {bulkParsedRows.filter((r) => r.isExisting).length} Updates (Same Row)
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200">
                      {bulkParsedRows.filter((r) => !r.isExisting).length} New Students
                    </span>
                  </div>
                )}
              </div>

              {bulkParsedRows.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
                  <UploadCloud className="w-10 h-10 mb-2 text-slate-300" />
                  <p className="text-xs font-semibold text-slate-600">No CSV file loaded</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Select a .csv file above or download the sample template to get started.
                  </p>
                </div>
              ) : (
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[11px] font-bold uppercase sticky top-0">
                      <tr>
                        <th className="py-2.5 px-3">#</th>
                        <th className="py-2.5 px-3">Action Type</th>
                        <th className="py-2.5 px-3">Student ID</th>
                        <th className="py-2.5 px-3">Full Name</th>
                        <th className="py-2.5 px-3">Dept</th>
                        <th className="py-2.5 px-3">Batch & Sec</th>
                        <th className="py-2.5 px-3">Sem</th>
                        <th className="py-2.5 px-3">Phone</th>
                        <th className="py-2.5 px-3">Blood</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-sans">
                      {bulkParsedRows.map((r, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70">
                          <td className="py-2 px-3 text-slate-400 font-mono text-[11px]">
                            {idx + 1}
                          </td>
                          <td className="py-2 px-3">
                            {r.isExisting ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                Update Row
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                New Student
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3 font-mono font-bold text-slate-900">
                            {r.studentId}
                          </td>
                          <td className="py-2 px-3 font-medium text-slate-800">
                            {r.name}
                          </td>
                          <td className="py-2 px-3 font-mono text-[#8E040D] font-bold">
                            {r.deptCode || selectedDept}
                          </td>
                          <td className="py-2 px-3 font-mono">
                            Batch {r.batch}-{r.section}
                          </td>
                          <td className="py-2 px-3 font-mono">
                            {r.semester}
                          </td>
                          <td className="py-2 px-3 font-mono text-slate-600">
                            {r.phone || '-'}
                          </td>
                          <td className="py-2 px-3 font-mono font-bold text-red-600">
                            {r.bloodGroup || '-'}
                          </td>
                          <td className="py-2 px-3 text-slate-600">
                            {r.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-4 mt-3 border-t border-slate-100 shrink-0">
              <span className="text-[11px] text-slate-500 font-mono">
                {bulkParsedRows.length > 0 ? `${bulkParsedRows.length} total student record(s) ready` : 'Awaiting CSV file'}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsBulkModalOpen(false);
                    setBulkParsedRows([]);
                    setBulkFileName('');
                    setBulkParseError(null);
                  }}
                  disabled={isBulkSubmitting}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleBulkSubmit}
                  disabled={isBulkSubmitting || bulkParsedRows.length === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#8E040D] hover:bg-[#720209] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
                >
                  {isBulkSubmitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Syncing Students...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>Confirm & Sync {bulkParsedRows.length} Students</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CentralAdminStudentsPage;
