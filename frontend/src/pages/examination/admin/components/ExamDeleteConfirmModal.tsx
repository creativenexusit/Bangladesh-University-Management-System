import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

interface ExamDeleteConfirmModalProps {
  isOpen: boolean;
  targetTitle: string;
  slotsCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ExamDeleteConfirmModal: React.FC<ExamDeleteConfirmModalProps> = ({
  isOpen,
  targetTitle,
  slotsCount,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">
                Confirm Sheet Deletion
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                This action will permanently delete this date sheet.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message body */}
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl space-y-1.5 text-xs text-red-900">
          <p className="font-bold">
            Are you sure you want to delete <span className="underline font-black">{targetTitle}</span>?
          </p>
          <p className="text-[11px] text-red-700">
            {slotsCount > 0 ? (
              <>
                All <span className="font-bold">{slotsCount}</span> scheduled exam course slots and room allocations for this day will be removed.
              </>
            ) : (
              'This empty clean sheet will be removed.'
            )}
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Yes, Confirm Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
};

