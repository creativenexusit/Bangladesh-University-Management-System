import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CampusDashboardView } from '../../components/campus/CampusDashboardView';
import { TeacherLayout } from './TeacherLayout';
import { TeacherDashboardPage } from './TeacherDashboardPage';

export const TeacherHomeDispatcher: React.FC = () => {
  const [searchParams] = useSearchParams();
  const modeParam = searchParams.get('mode');

  const [mode, setMode] = useState<'dashboard' | 'app'>(() => {
    if (modeParam === 'app') return 'app';
    if (modeParam === 'dashboard') return 'dashboard';
    const saved = localStorage.getItem('dailycampus_teacher_mode');
    return saved === 'app' ? 'app' : 'dashboard';
  });

  useEffect(() => {
    if (modeParam === 'app') {
      setMode('app');
      localStorage.setItem('dailycampus_teacher_mode', 'app');
    } else if (modeParam === 'dashboard') {
      setMode('dashboard');
      localStorage.setItem('dailycampus_teacher_mode', 'dashboard');
    }
  }, [modeParam]);

  if (mode === 'app') {
    return <CampusDashboardView initialRole="teacher" />;
  }

  return (
    <TeacherLayout>
      <TeacherDashboardPage />
    </TeacherLayout>
  );
};

export default TeacherHomeDispatcher;
