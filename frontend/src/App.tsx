import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DashboardProvider } from './context/DashboardContext';
import Header from './components/Header';
import AlertsFeed from './components/AlertsFeed';
import KPICards from './components/KPICards';
import VehicleHealthMap from './components/VehicleHealthMap';
import AICallLog from './components/AICallLog';
import TodaysAppointments from './components/TodaysAppointments';

// Create QueryClient with caching configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minute
      gcTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <DashboardProvider>
        <div className="min-h-screen bg-black text-white">
          <Header />
          
          <div className="flex h-[calc(100vh-80px)]">
            {/* Left Sidebar - Alerts Feed (30%) */}
            <div className="w-[30%]">
              <AlertsFeed />
            </div>

            {/* Main Area (70%) */}
            <div className="w-[70%] overflow-y-auto p-6">
              {/* KPI Cards */}
              <KPICards />

              {/* Vehicle Health Map */}
              <VehicleHealthMap />

              {/* Bottom Panels */}
              <div className="grid grid-cols-2 gap-6">
                <AICallLog />
                <TodaysAppointments />
              </div>
            </div>
          </div>
        </div>
      </DashboardProvider>
    </QueryClientProvider>
  );
}

export default App;
