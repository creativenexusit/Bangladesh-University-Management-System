import React, { useState, useMemo } from 'react';
import { TeachersManagementView } from './components/TeachersManagementView';
import { useGetTeachersQuery } from '../../features/identity/identityApi';
import { Users, ShieldCheck, Mail, RefreshCw } from 'lucide-react';

export const CentralAdminUsersPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'teachers' | 'roles'>('teachers');

  // Fetch live accounts from database
  const { data: teachersData, isLoading: isTeachersLoading, refetch } = useGetTeachersQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const privilegeAccounts = useMemo(() => {
    // 1. Fixed Central Super Admin
    const list: Array<{
      id: string;
      name: string;
      email: string;
      role: 'CENTRAL_ADMIN' | 'DEPT_ADMIN' | 'COORDINATOR' | 'TEACHER' | 'STUDENT';
      dept: string;
      status: string;
    }> = [
        {
          id: 'admin_root',
          name: 'Central Super Admin',
          email: 'admin@dailycampus.edu',
          role: 'CENTRAL_ADMIN',
          dept: 'Admin',
          status: 'Active',
        },
      ];

    // 2. Add Live Teachers / Dept Heads / Coordinators from MongoDB Atlas
    const liveTeachers: any[] = teachersData?.teachers || (teachersData as any)?.data || [];
    liveTeachers.forEach(t => {
      const user = t.userId || {};
      const dept = t.departmentId || {};
      const deptCode = dept.shortCode || dept.code || 'CSE';
      const email = t.officialEmail || user.email || '';

      // Determine role short code
      let role: 'DEPT_ADMIN' | 'COORDINATOR' | 'TEACHER' = 'TEACHER';
      if (user.departmentRole === 'HEAD') {
        role = 'DEPT_ADMIN';
      } else if (user.departmentRole === 'COORDINATOR') {
        role = 'COORDINATOR';
      }

      // Avoid duplicate emails
      if (!list.some(a => a.email.toLowerCase() === email.toLowerCase())) {
        list.push({
          id: t._id,
          name: user.name || 'Faculty Member',
          email,
          role,
          dept: deptCode,
          status: user.status === 'BANNED' ? 'On Leave' : 'Active',
        });
      }
    });

    return list;
  }, [teachersData]);

  const renderRoleBadge = (role: string) => {
    switch (role) {
      case 'CENTRAL_ADMIN':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-[#8E040D] border border-red-200">
            Admin
          </span>
        );
      case 'DEPT_ADMIN':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
            Dept Head
          </span>
        );
      case 'COORDINATOR':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
            Coordinator
          </span>
        );
      case 'TEACHER':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            Faculty
          </span>
        );
      case 'STUDENT':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Student
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
            {role}
          </span>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Clean Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveTab('teachers')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'teachers'
            ? 'bg-[#8E040D] text-white shadow-2xs'
            : 'text-slate-700 hover:bg-slate-100'
            }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Faculty Registry</span>
        </button>

        <button
          onClick={() => setActiveTab('roles')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'roles'
            ? 'bg-[#8E040D] text-white shadow-2xs'
            : 'text-slate-700 hover:bg-slate-100'
            }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Privilege Accounts</span>
        </button>
      </div>

      {activeTab === 'teachers' ? (
        <TeachersManagementView />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#8E040D] tracking-tight">Privilege Accounts</h1>
              <div className="h-0.5 w-12 bg-[#8E040D] mt-1" />
            </div>
            <button
              onClick={() => refetch()}
              className="p-2 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer flex items-center gap-1.5"
              title="Refresh Accounts"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-semibold">
                    <th className="py-3 px-4 font-bold">User & Email</th>
                    <th className="py-3 px-4 font-bold">Role</th>
                    <th className="py-3 px-4 font-bold">Department</th>
                    <th className="py-3 px-4 text-center font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {privilegeAccounts.map(account => (
                    <tr key={account.email} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{account.name}</div>
                        <div className="flex items-center gap-1 text-slate-500 font-mono text-[11px] mt-0.5">
                          <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{account.email}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium">
                        {renderRoleBadge(account.role)}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-800">{account.dept}</td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${account.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                        >
                          {account.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CentralAdminUsersPage;
