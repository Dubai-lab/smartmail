import { createContext, useContext } from 'react';

interface DashboardContextType {
  refreshStats: () => Promise<void>;
}

const DashboardContext = createContext<DashboardContextType | null>(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within DashboardProvider');
  }
  return context;
};

export { DashboardContext };
