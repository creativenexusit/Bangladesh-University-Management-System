import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CampusRole, ActiveNavTab, getActiveCampusRole, setActiveCampusRole, getStudentRoutineUrl } from './CampusTypes';
import { CampusResponsiveNav } from './CampusResponsiveNav';
import { CampusRoleSwitcher } from './CampusRoleSwitcher';

interface CampusSubpageWrapperProps {
  activeTab?: ActiveNavTab;
  children: React.ReactNode;
}

export const CampusSubpageWrapper: React.FC<CampusSubpageWrapperProps> = ({
  activeTab = 'home',
  children,
}) => {
  const navigate = useNavigate();
  const [currentRole, setCurrentRole] = useState<CampusRole>(getActiveCampusRole());
  const [isRoleSwitcherOpen, setIsRoleSwitcherOpen] = useState(false);

  useEffect(() => {
    const handleRoleChange = () => {
      setCurrentRole(getActiveCampusRole());
    };
    window.addEventListener('storage', handleRoleChange);
    window.addEventListener('campus_role_change', handleRoleChange);
    return () => {
      window.removeEventListener('storage', handleRoleChange);
      window.removeEventListener('campus_role_change', handleRoleChange);
    };
  }, []);

  const handleTabChange = (tab: ActiveNavTab) => {
    if (tab === 'home') navigate('/');
    else if (tab === 'routine') {
      if (currentRole === 'teacher') {
        navigate('/routine?mine=true');
      } else {
        navigate(getStudentRoutineUrl());
      }
    }
    else if (tab === 'bus') navigate('/bus');
    else if (tab === 'activities') {
      const isPhone = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
      navigate(isPhone ? '/courses' : '/student/courses');
    }
    else if (tab === 'notice') navigate('/notices');
    else if (tab === 'profile') {
      if (currentRole === 'teacher') navigate('/teacher/profile');
      else navigate('/student/profile');
    }
    else if (tab === 'course') {
      if (currentRole === 'teacher') {
        navigate('/teacher/courses');
      } else {
        const isPhone = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
        navigate(isPhone ? '/courses' : '/student/courses');
      }
    }
    else if (tab === 'number') navigate('/directory');
  };

  // Clone active role into children element so all subpages dynamically receive role
  const renderedChildren = React.isValidElement(children)
    ? React.cloneElement(children as React.ReactElement<{ role?: CampusRole }>, { role: currentRole })
    : children;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-slate-200 overflow-x-clip">
      {/* Responsive Navigation: Top Bar on Desktop, Bottom Nav on Mobile */}
      <CampusResponsiveNav
        role={currentRole}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onOpenSearch={() => navigate('/search')}
        onOpenProfile={() => navigate('/profile')}
        onOpenQrScan={() => navigate('/profile')}
        onOpenRoleSwitch={() => setIsRoleSwitcherOpen(true)}
      />

      {/* Subpage Content with Active Role Props */}
      <div className="flex-1 w-full">{renderedChildren}</div>

      {/* Quick Role Switcher Modal */}
      <CampusRoleSwitcher
        isOpen={isRoleSwitcherOpen}
        activeRole={currentRole}
        onSelectRole={(newRole) => {
          setActiveCampusRole(newRole);
          setCurrentRole(newRole);
          setIsRoleSwitcherOpen(false);
        }}
        onClose={() => setIsRoleSwitcherOpen(false)}
      />
    </div>
  );
};

export default CampusSubpageWrapper;
