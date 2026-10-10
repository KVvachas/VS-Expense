import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Houses from './pages/Houses';
import HouseDetails from './pages/HouseDetails';
import Rooms from './pages/Rooms';
import RoomDetails from './pages/RoomDetails';
import Members from './pages/Members';
import MemberDetails from './pages/MemberDetails';
import Bills from './pages/Bills';
import Payments from './pages/Payments';
import Expenses from './pages/Expenses';
import Categories from './pages/Categories';
import MonthlyReports from './pages/MonthlyReports';
import AuditLogs from './pages/AuditLogs';
import Settings from './pages/Settings';
import ResidentPortal from './pages/ResidentPortal';
import CreateBillModal from './components/CreateBillModal';
import HelpModal from './components/HelpModal';
import { getCurrentMonthString } from './utils/formatters';

const AppContent = () => {
  const { isAuthenticated, loading, user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(getCurrentMonthString());
  const [refreshKey, setRefreshKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Sub-detail view states
  const [selectedHouseId, setSelectedHouseId] = useState(null);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [selectedMemberId, setSelectedMemberId] = useState(null);

  // Global Quick Action Modal States
  const [isCreateBillOpen, setIsCreateBillOpen] = useState(false);
  const [isRecordPaymentOpen, setIsRecordPaymentOpen] = useState(false);
  const [isRecordExpenseOpen, setIsRecordExpenseOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-400" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onOpenHelp={() => setIsHelpOpen(true)} />;
  }

  if (user?.role === 'ROLE_MEMBER') {
    return <ResidentPortal onOpenHelp={() => setIsHelpOpen(true)} />;
  }

  const handleRefresh = () => {
    setIsRefreshing(true);
    setRefreshKey((prev) => prev + 1);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const handleSelectHouse = (id) => {
    setSelectedHouseId(id);
    setActiveTab('house-details');
  };

  const handleSelectRoom = (id) => {
    setSelectedRoomId(id);
    setActiveTab('room-details');
  };

  const handleSelectMember = (id) => {
    setSelectedMemberId(id);
    setActiveTab('member-details');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            key={refreshKey}
            currentMonth={currentMonth}
            setActiveTab={setActiveTab}
            onSelectHouse={handleSelectHouse}
            onSelectRoom={handleSelectRoom}
            onSelectMember={handleSelectMember}
            onOpenCreateBill={() => setIsCreateBillOpen(true)}
            onOpenRecordPayment={() => setIsRecordPaymentOpen(true)}
            onOpenRecordExpense={() => setIsRecordExpenseOpen(true)}
            onOpenHelp={() => setIsHelpOpen(true)}
          />
        );
      case 'resident-preview':
        return <ResidentPortal />;
      case 'houses':
        return <Houses onSelectHouse={handleSelectHouse} />;
      case 'house-details':
        return (
          <HouseDetails
            houseId={selectedHouseId}
            onBack={() => setActiveTab('houses')}
            onSelectRoom={handleSelectRoom}
            onSelectMember={handleSelectMember}
          />
        );
      case 'rooms':
        return <Rooms onSelectRoom={handleSelectRoom} />;
      case 'room-details':
        return (
          <RoomDetails
            roomId={selectedRoomId}
            onBack={() => setActiveTab('rooms')}
            onSelectMember={handleSelectMember}
          />
        );
      case 'members':
        return <Members onSelectMember={handleSelectMember} />;
      case 'member-details':
        return (
          <MemberDetails
            memberId={selectedMemberId}
            onBack={() => setActiveTab('members')}
          />
        );
      case 'bills':
        return (
          <Bills
            currentMonth={currentMonth}
            isCreateOpen={isCreateBillOpen}
            setIsCreateOpen={setIsCreateBillOpen}
          />
        );
      case 'payments':
        return (
          <Payments
            isRecordOpen={isRecordPaymentOpen}
            setIsRecordOpen={setIsRecordPaymentOpen}
          />
        );
      case 'expenses':
        return (
          <Expenses
            isRecordOpen={isRecordExpenseOpen}
            setIsRecordOpen={setIsRecordExpenseOpen}
          />
        );
      case 'categories':
        return <Categories />;
      case 'reports':
        return <MonthlyReports currentMonth={currentMonth} />;
      case 'audit':
        return <AuditLogs />;
      case 'settings':
        return <Settings onDataReset={handleRefresh} />;
      default:
        return (
          <Dashboard
            currentMonth={currentMonth}
            setActiveTab={setActiveTab}
            onSelectHouse={handleSelectHouse}
            onSelectRoom={handleSelectRoom}
            onSelectMember={handleSelectMember}
            onOpenCreateBill={() => setIsCreateBillOpen(true)}
            onOpenRecordPayment={() => setIsRecordPaymentOpen(true)}
            onOpenRecordExpense={() => setIsRecordExpenseOpen(true)}
            onOpenHelp={() => setIsHelpOpen(true)}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab.replace('-details', 's')}
        setActiveTab={(tab) => {
          setSelectedHouseId(null);
          setSelectedRoomId(null);
          setSelectedMemberId(null);
          setActiveTab(tab);
        }}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <Navbar
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          currentMonth={currentMonth}
          setCurrentMonth={setCurrentMonth}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
          onOpenHelp={() => setIsHelpOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderContent()}
        </main>
      </div>

      {/* Global Quick Action Modals */}
      <CreateBillModal
        isOpen={isCreateBillOpen}
        onClose={() => setIsCreateBillOpen(false)}
        onSuccess={handleRefresh}
      />

      {/* Help & Support Modal */}
      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
