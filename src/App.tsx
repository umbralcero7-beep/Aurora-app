import React from 'react';
import { AuroraProvider, useAurora } from './context/AuroraContext';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { BottomNav } from './components/common/BottomNav';
import { ThermalReceiptModal } from './components/common/ThermalReceiptModal';
import { DianXmlModal } from './components/common/DianXmlModal';
import { PwaInstallBanner } from './components/common/PwaInstallBanner';
import { LoginScreen } from './components/auth/LoginScreen';
import { LockScreenModal } from './components/auth/LockScreenModal';
import { RestrictedAccessView } from './components/common/RestrictedAccessView';

// 12 Gastronomic Modules
import { PosModule } from './components/modules/PosModule';
import { ReportsZModule } from './components/modules/ReportsZModule';
import { ExpensesModule } from './components/modules/ExpensesModule';
import { InventoryModule } from './components/modules/InventoryModule';
import { FinanceModule } from './components/modules/FinanceModule';
import { WaiterOrdersModule } from './components/modules/WaiterOrdersModule';
import { KdsModule } from './components/modules/KdsModule';
import { DeliveriesModule } from './components/modules/DeliveriesModule';
import { DriversModule } from './components/modules/DriversModule';
import { WaiterShiftsModule } from './components/modules/WaiterShiftsModule';
import { AiCopilotModule } from './components/modules/AiCopilotModule';
import { SuperAdminModule } from './components/modules/SuperAdminModule';
import { AdminSettingsModule } from './components/modules/AdminSettingsModule';

const MainContent: React.FC = () => {
  const {
    activeModule,
    viewingReceiptOrder,
    setViewingReceiptOrder,
    viewingXmlOrder,
    setViewingXmlOrder,
    isModuleAllowed
  } = useAurora();

  const renderActiveModule = () => {
    // 1. RBAC Guard: If user does not have permission for the requested module, show RestrictedAccessView
    if (!isModuleAllowed(activeModule)) {
      return <RestrictedAccessView />;
    }

    switch (activeModule) {
      case 'pos':
        return <PosModule />;
      case 'reports_z':
        return <ReportsZModule />;
      case 'expenses':
        return <ExpensesModule />;
      case 'inventory':
        return <InventoryModule />;
      case 'finance':
        return <FinanceModule />;
      case 'waiter_orders':
        return <WaiterOrdersModule />;
      case 'kds':
        return <KdsModule />;
      case 'deliveries':
        return <DeliveriesModule />;
      case 'drivers':
        return <DriversModule />;
      case 'waiter_shifts':
        return <WaiterShiftsModule />;
      case 'ai_copilot':
        return <AiCopilotModule />;
      case 'admin_settings':
        return <AdminSettingsModule />;
      case 'superadmin':
        return <SuperAdminModule />;
      default:
        return <PosModule />;
    }
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-3.5rem)] md:h-[calc(100vh-4.5rem)] overflow-hidden bg-[#EBE6D8] w-full max-w-full pb-14 md:pb-0">
      {renderActiveModule()}

      {/* Global Thermal Receipt ESC/POS Modal */}
      {viewingReceiptOrder && (
        <ThermalReceiptModal
          order={viewingReceiptOrder}
          onClose={() => setViewingReceiptOrder(null)}
          onOpenXml={(ord) => setViewingXmlOrder(ord)}
        />
      )}

      {/* Global DIAN XML UBL 2.1 Modal */}
      {viewingXmlOrder && (
        <DianXmlModal
          order={viewingXmlOrder}
          onClose={() => setViewingXmlOrder(null)}
        />
      )}
    </div>
  );
};

const AppRoot: React.FC = () => {
  const { isAuthenticated, isTerminalLocked } = useAurora();

  if (!isAuthenticated) {
    return (
      <>
        <LoginScreen />
        <PwaInstallBanner />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#EBE6D8] font-sans antialiased text-slate-900 overflow-x-hidden w-full max-w-full">
      <Header />
      <div className="flex-1 flex overflow-hidden w-full max-w-full relative">
        <Sidebar />
        <MainContent />
      </div>

      {/* Progressive Web App Install Prompt & Offline Banner */}
      <PwaInstallBanner />

      {/* Mobile Fixed Bottom Navigation Bar (sm: <768px) */}
      <BottomNav />

      {/* Quick Lock Screen Modal */}
      {isTerminalLocked && <LockScreenModal />}
    </div>
  );
};

export default function App() {
  return (
    <AuroraProvider>
      <AppRoot />
    </AuroraProvider>
  );
}

