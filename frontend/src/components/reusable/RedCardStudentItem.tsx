import React from 'react';
import { AlertOctagon, Trash2, Archive } from 'lucide-react';

export interface RedCardStudent {
  id: string;
  studentId: string;
  fullName: string;
  admissionBatch: string;
  passingYear: number;
  completedCredits: number;
  cgpa?: number;
  phone?: string;
  status: 'GRADUATED' | 'TENURE_EXPIRED';
}

interface RedCardStudentItemProps {
  student: RedCardStudent;
  onArchive: (studentId: string) => void;
  onDelete: (studentId: string) => void;
  isProcessing?: boolean;
}

export const RedCardStudentItem: React.FC<RedCardStudentItemProps> = ({
  student,
  onArchive,
  onDelete,
  isProcessing = false,
}) => {
  return (
    <div className="bg-red-50/70 border border-red-200 rounded p-3.5 transition-colors">
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded bg-red-100 border border-red-200 flex items-center justify-center text-[#990000] flex-shrink-0 mt-0.5">
            <AlertOctagon className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono font-bold text-xs text-[#990000]">
                {student.studentId}
              </span>
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-red-100 text-[#990000] border border-red-200">
                {student.status === 'GRADUATED' ? 'Graduated' : 'Expired'}
              </span>
            </div>
            <h4 className="text-xs font-bold text-slate-900 mt-0.5">{student.fullName}</h4>
            <p className="text-[11px] text-slate-500">
              Batch {student.admissionBatch} • Year {student.passingYear} • {student.completedCredits} Cr
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5 mt-2.5 pt-2 border-t border-red-100">
        <button
          disabled={isProcessing}
          onClick={() => onArchive(student.id)}
          className="px-2.5 py-1 text-[11px] font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded transition-colors flex items-center gap-1"
        >
          <Archive className="w-3 h-3 text-slate-500" />
          <span>Archive</span>
        </button>
        <button
          disabled={isProcessing}
          onClick={() => onDelete(student.id)}
          className="px-2.5 py-1 text-[11px] font-bold text-white bg-[#990000] hover:bg-[#7a0000] rounded transition-colors flex items-center gap-1"
        >
          <Trash2 className="w-3 h-3" />
          <span>Delete</span>
        </button>
      </div>
    </div>
  );
};
