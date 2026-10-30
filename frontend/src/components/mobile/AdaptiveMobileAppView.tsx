import React from 'react';
import { CampusDashboardView } from '../campus/CampusDashboardView';

export const AdaptiveMobileAppView: React.FC = () => {
  return <CampusDashboardView initialRole="student" />;
};

export default AdaptiveMobileAppView;
