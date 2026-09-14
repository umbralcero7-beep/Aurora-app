import React from 'react';
import { useAurora } from '../../context/AuroraContext';
import {
  Store,
  TabletSmartphone,
  ChefHat,
  Bike,
  Menu,
  Clock,
  Boxes,
  FileSpreadsheet,
  TrendingUp
} from 'lucide-react';

export const BottomNav: React.FC = () => {
  const {
    activeModule,
    setActiveModule,
    kdsItems,
    deliveries,
    parkedOrders,
    inventory,
    toggleMobileMenu,
    isMobileMenuOpen,
    isModuleAllowed
  } = useAurora();

  const activeKdsCount = kdsItems.filter(k => k.item.status !== 'served').length;
  const activeDeliveriesCount = deliveries.filter(d => d.status !== 'delivered' && d.status !== 'cancelled').length;
  const lowStockCount = inventory.filter(i => i.currentStock <= i.minimumStock).length;
  const otherAlertsCount = parkedOrders.length + lowStockCount;

  const rawNavItems = [
    {
      id: 'pos' as const,
      label: 'POS',
      icon: Store,
      badge: parkedOrders.length > 0 ? parkedOrders.length : 0,
      onClick: () => setActiveModule('pos')
    },
    {
      id: 'reports_z' as const,
      label: 'Reportes Z',
      icon: FileSpreadsheet,
      badge: 0,
      onClick: () => setActiveModule('reports_z')
    },
    {
      id: 'inventory' as const,
      label: 'Insumos',
      icon: Boxes,
      badge: lowStockCount,
      onClick: () => setActiveModule('inventory')
    },
    {
      id: 'waiter_orders' as const,
      label: 'Comandas',
      icon: TabletSmartphone,
      badge: 0,
      onClick: () => setActiveModule('waiter_orders')
    },
    {
      id: 'kds' as const,
      label: 'Cocina',
      icon: ChefHat,
      badge: activeKdsCount,
      onClick: () => setActiveModule('kds')
    },
    {
      id: 'deliveries' as const,
      label: 'Domicilios',
      icon: Bike,
      badge: activeDeliveriesCount,
      onClick: () => setActiveModule('deliveries')
    },
    {
      id: 'finance' as const,
      label: 'Finanzas',
      icon: TrendingUp,
      badge: 0,
      onClick: () => setActiveModule('finance')
    }
  ];

  const quickNavItems = rawNavItems.filter(item => isModuleAllowed(item.id)).slice(0, 4);

  return (
    <nav
      id="mobile-bottom-navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0E4D82] border-t border-[#5D8AA8]/40 px-2 py-1 flex items-center justify-around shadow-2xl safe-area-bottom select-none"
      aria-label="Navegación Móvil Rápida"
    >
      {quickNavItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeModule === item.id && !isMobileMenuOpen;

        return (
          <button
            key={item.id}
            id={`btn-bottom-nav-${item.id}`}
            onClick={item.onClick}
            className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl relative transition-all duration-150 touch-manipulation min-h-[48px] min-w-[56px] ${
              isActive
                ? 'text-white font-bold bg-[#D9784D] shadow-md shadow-[#D9784D]/30 scale-105'
                : 'text-[#EBE6D8]/80 hover:text-white hover:bg-[#5D8AA8]/20'
            }`}
          >
            <div className="relative">
              <Icon className="w-5 h-5" />
              {item.badge > 0 && (
                <span className={`absolute -top-1 -right-2 px-1 text-[9px] font-black rounded-full leading-tight ${
                  isActive ? 'bg-white text-[#D9784D]' : 'bg-[#D9784D] text-white'
                }`}>
                  {item.badge}
                </span>
              )}
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight leading-none font-medium">
              {item.label}
            </span>
          </button>
        );
      })}

      {/* 5th Action: Open Full Drawer Menu for all 12 modules */}
      <button
        id="btn-bottom-nav-menu"
        onClick={toggleMobileMenu}
        className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl relative transition-all duration-150 touch-manipulation min-h-[48px] min-w-[56px] ${
          isMobileMenuOpen
            ? 'text-white font-bold bg-[#5D8AA8]/50 shadow-md ring-2 ring-white/50'
            : 'text-[#EBE6D8]/80 hover:text-white hover:bg-[#5D8AA8]/20'
        }`}
        aria-label="Abrir catálogo completo de módulos"
      >
        <div className="relative">
          <Menu className="w-5 h-5" />
          {otherAlertsCount > 0 && (
            <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-[#D9784D] ring-2 ring-[#0E4D82]" />
          )}
        </div>
        <span className="text-[10px] mt-0.5 tracking-tight leading-none font-medium">
          Módulos
        </span>
      </button>
    </nav>
  );
};
