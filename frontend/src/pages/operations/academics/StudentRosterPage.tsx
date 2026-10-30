import React, { useState } from 'react';
import { useAppSelector } from '../../../app/hooks';
import { RedCardStudentItem, RedCardStudent } from '../../../components/reusable/RedCardStudentItem';
import { useToast } from '../../../components/common/Toast';
import { AlertOctagon, Search, Users } from 'lucide-react';

const INITIAL_RED_CARD_STUDENTS: RedCardStudent[] = [
  {
    id: 's_old_1',
    studentId: '20190104012',
    fullName: 'Jamil Hasan',
    admissionBatch: '48',
    passingYear: 2023,
    completedCredits: 148,
    cgpa: 3.78,
    status: 'GRADUATED',
  },
  {
    id: 's_old_2',
    studentId: '20180104089',
    fullName: 'Shakil Ahmed',
    admissionBatch: '46',
    passingYear: 2022,
    completedCredits: 135,
    cgpa: 2.85,
    status: 'TENURE_EXPIRED',
  },
];

const ACTIVE_STUDENTS = [
  { studentId: '20230104056', fullName: 'Rahim Ahmed', batch: '56', section: 'A', credits: 45, cgpa: 3.82 },
  { studentId: '20230104057', fullName: 'Karim Ullah', batch: '56', section: 'A', credits: 45, cgpa: 3.65 },
  { studentId: '20230104058', fullName: 'Samia Noor', batch: '56', section: 'B', credits: 45, cgpa: 3.91 },
  { studentId: '20220104012', fullName: 'Tanvir Hossain', batch: '54', section: 'A', credits: 82, cgpa: 3.54 },
];

export const StudentRosterPage: React.FC = () => {
  const { user } = useAppSelector(state => state.auth);
  const { showToast } = useToast();
  const isCoordinator = user?.role === 'DEPT_ADMIN' || user?.role === 'CENTRAL_ADMIN';

  const [redCards, setRedCards] = useState<RedCardStudent[]>(INITIAL_RED_CARD_STUDENTS);
  const [activeList] = useState(ACTIVE_STUDENTS);
  const [search, setSearch] = useState('');

  const handleDeleteRedCard = (id: string) => {
    setRedCards(prev => prev.filter(s => s.id !== id));
    showToast('Student record deleted', 'success');
  };

  const handleArchiveRedCard = (id: string) => {
    setRedCards(prev => prev.filter(s => s.id !== id));
    showToast('Student profile archived', 'info');
  };

  const filteredActive = activeList.filter(
    s =>
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.studentId.includes(search) ||
      s.batch.includes(search)
  );

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-[#990000]" />
          <h2 className="text-base font-bold text-slate-900">Student Roster</h2>
        </div>
        <span className="text-[11px] font-mono text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200 font-bold">
          {filteredActive.length} Active Enrolled
        </span>
      </div>

      {/* Red Card Warning Section */}
      {isCoordinator && redCards.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#990000]">
            <AlertOctagon className="w-3.5 h-3.5 text-[#990000]" />
            <span>Tenure Expired / Graduated Attention Required ({redCards.length})</span>
          </div>

          <div className="space-y-2">
            {redCards.map(student => (
              <RedCardStudentItem
                key={student.id}
                student={student}
                onDelete={handleDeleteRedCard}
                onArchive={handleArchiveRedCard}
              />
            ))}
          </div>
        </div>
      )}

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search student ID, name, batch..."
          className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#990000]"
        />
      </div>

      {/* Active Students List */}
      <div className="space-y-2.5">
        {filteredActive.map(st => (
          <div
            key={st.studentId}
            className="p-3.5 bg-white border border-slate-200 hover:border-[#990000]/40 rounded flex items-center justify-between transition-colors"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-xs text-[#990000] bg-red-50 px-2 py-0.5 rounded border border-red-200">
                  {st.studentId}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700 font-bold">
                  Batch {st.batch}-{st.section}
                </span>
              </div>
              <div className="text-xs font-bold text-slate-900 mt-1">{st.fullName}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {st.credits} Credits • CGPA {st.cgpa.toFixed(2)}
              </div>
            </div>

            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              Active
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
