import React from 'react';
import { useAurora } from '../../context/AuroraContext';
import { ModuleType } from '../../types';
import { AuroraBrandLogo } from './KineticFlowIsotype';
import {
  Store,
  FileSpreadsheet,
  ReceiptText,
  Boxes,
  TrendingUp,
  TabletSmartphone,
  ChefHat,
  Bike,
  Navigation,
  Clock3,
  Sparkles,
  ShieldCheck,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Lock,
  LogOut,
  X,
  Building2
} from 'lucide-react';

interface SidebarItem {
  id: ModuleType;
  label: string;
  shortLabel: string;
  icon: React.ElementType;
  badgeCount?: (ctx: ReturnType<typeof useAurora>) => number;
}

const MODULES: SidebarItem[] = [
  {
    id: 'pos',
    label: '1. Punto de Venta (POS)',
    shortLabel: 'POS',
    icon: Store,
    badgeCount: (ctx) => ctx.parkedOrders.length
  },
  {
    id: 'reports_z',
    label: '2. Detallado, Reporte X & Z',
    shortLabel: 'Reportes X/Z',
    icon: FileSpreadsheet
  },
  {
    id: 'expenses',
    label: '3. Gastos y Pagos',
    shortLabel: 'Gastos',
    icon: ReceiptText
  },
  {
    id: 'inventory',
    label: '4. Compras e Insumos',
    shortLabel: 'Insumos',
    icon: Boxes,
    badgeCount: (ctx) => ctx.inventory.filter(i => i.currentStock <= i.minimumStock).length
  },
  {
    id: 'finance',
    label: '5. Finanzas & Flujo',
    shortLabel: 'Finanzas',
    icon: TrendingUp
  },
  {
    id: 'waiter_orders',
    label: '6. Comandas Meseros',
    shortLabel: 'Comandas',
    icon: TabletSmartphone
  },
  {
    id: 'kds',
    label: '7. Cocina (KDS)',
    shortLabel: 'KDS',
    icon: ChefHat,
    badgeCount: (ctx) => ctx.kdsItems.filter(k => k.item.status !== 'served').length
  },
  {
    id: 'deliveries',
    label: '8. Domicilios & Bifurcación',
    shortLabel: 'Domicilios',
    icon: Bike,
    badgeCount: (ctx) => ctx.deliveries.filter(d => d.status !== 'delivered' && d.status !== 'cancelled').length
  },
  {
    id: 'drivers',
    label: '9. Panel Domiciliarios',
    shortLabel: 'Repartidores',
    icon: Navigation
  },
  {
    id: 'waiter_shifts',
    label: '10. Bitácora & Turnos',
    shortLabel: 'Bitácora',
    icon: Clock3
  },
  {
    id: 'ai_copilot',
    label: '11. Asistente IA (Copilot)',
    shortLabel: 'Copilot IA',
    icon: Sparkles
  },
  {
    id: 'admin_settings',
    label: '12. Admin & Configuración',
    shortLabel: 'Admin Global',
    icon: Sliders
  },
  {
    id: 'superadmin',
    label: '13. SuperAdmin SaaS & Rust',
    shortLabel: 'SuperAdmin',
    icon: ShieldCheck
  }
];

export const Sidebar: React.FC = () => {
  const aurora = useAurora();
  const {
    activeModule,
    setActiveModule,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    isModuleAllowed
  } = aurora;

  const visibleModules = React.useMemo(() => {
    return MODULES.filter(item => isModuleAllowed(item.id));
  }, [isModuleAllowed]);

  const handleSelectModule = (id: ModuleType) => {
    setActiveModule(id);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* 1. Desktop & Tablet Lateral Sidebar (md: >=768px) */}
      <aside
        id="desktop-sidebar"
        className={`hidden md:flex bg-[#0E4D82] text-white flex-col justify-between border-r border-[#5D8AA8]/30 transition-all duration-300 ease-in-out select-none z-20 shrink-0 h-[calc(100vh-4.5rem)] max-h-[calc(100vh-4.5rem)] overflow-hidden ${
          isSidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Navigation Modules list with isolated scrolling */}
        <div className="py-3 px-2.5 space-y-1 overflow-y-auto flex-1 custom-scrollbar min-h-0">
          <div className="px-3 pb-2 text-[10px] uppercase font-bold tracking-wider text-[#5D8AA8] flex items-center justify-between">
            {!isSidebarCollapsed && (
              <span>Módulos Asignados ({visibleModules.length})</span>
            )}
            <span className="font-mono text-[9px] bg-[#5D8AA8]/20 px-1.5 py-0.5 rounded text-[#EBE6D8]">
              v4.2 PRO
            </span>
          </div>

          {visibleModules.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            const count = item.badgeCount ? item.badgeCount(aurora) : 0;

            return (
              <button
                key={item.id}
                id={`nav-module-${item.id}`}
                onClick={() => handleSelectModule(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left transition-all duration-150 relative group touch-manipulation ${
                  isActive
                    ? 'bg-[#D9784D] text-white font-bold shadow-lg shadow-[#D9784D]/30 scale-[1.01]'
                    : 'hover:bg-[#5D8AA8]/25 text-[#EBE6D8] font-medium'
                }`}
                title={isSidebarCollapsed ? item.label : undefined}
              >
                {/* Active Pill Indicator */}
                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 w-1.5 rounded-r-full bg-white shadow-sm" />
                )}

                <div className={`p-1.5 rounded-lg shrink-0 transition-colors ${
                  isActive ? 'bg-black/15 text-white' : 'bg-[#5D8AA8]/20 text-[#5D8AA8] group-hover:text-[#EBE6D8]'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>

                {!isSidebarCollapsed && (
                  <div className="flex-1 flex items-center justify-between min-w-0">
                    <span className="truncate text-xs tracking-tight">
                      {item.label}
                    </span>
                    {count > 0 && (
                      <span
                        className={`ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 shadow-sm ${
                          isActive
                            ? 'bg-white text-[#D9784D]'
                            : 'bg-[#D9784D] text-white'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </div>
                )}

                {/* Collapsed view indicator bubble */}
                {isSidebarCollapsed && count > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#D9784D] ring-2 ring-[#0E4D82]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Staff Mini-Bar */}
        <div className="px-3 py-2.5 border-t border-[#5D8AA8]/30 bg-black/20">
          {!isSidebarCollapsed ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <img
                  src={aurora.currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                  alt={aurora.currentUser?.name}
                  className="w-7 h-7 rounded-full object-cover border border-white/30 shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[11px] text-white truncate leading-tight">
                    {aurora.currentUser?.name}
                  </p>
                  <p className="text-[9px] text-[#5D8AA8] capitalize truncate font-medium">
                    {aurora.currentUser?.roleLabel}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  id="btn-sidebar-lock"
                  onClick={() => aurora.lockTerminal()}
                  className="p-1.5 rounded-lg bg-[#5D8AA8]/20 hover:bg-[#D9784D] text-white transition-colors"
                  title="Bloquear Terminal"
                >
                  <Lock className="w-3.5 h-3.5" />
                </button>
                <button
                  id="btn-sidebar-logout"
                  onClick={() => aurora.logout()}
                  className="p-1.5 rounded-lg bg-[#5D8AA8]/20 hover:bg-red-500 text-white transition-colors"
                  title="Cerrar Sesión"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5">
              <button
                onClick={() => aurora.lockTerminal()}
                title={`Bloquear: ${aurora.currentUser?.name}`}
                className="relative group p-0.5 rounded-full hover:ring-2 hover:ring-[#D9784D] transition-all"
              >
                <img
                  src={aurora.currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                  alt={aurora.currentUser?.name}
                  className="w-7 h-7 rounded-full object-cover border border-[#D9784D]"
                  referrerPolicy="no-referrer"
                />
              </button>
            </div>
          )}
        </div>

        {/* Footer / Collapse Toggle bar */}
        <div className="p-3 border-t border-[#5D8AA8]/30 bg-[#0E4D82]/90 flex items-center justify-between text-xs text-[#EBE6D8]/80">
          {!isSidebarCollapsed ? (
            <div className="flex flex-col text-[11px] leading-tight">
              <span className="font-bold text-white">Grupo Aurora SAS</span>
              <span className="text-[#5D8AA8] font-mono text-[10px]">NIT: 901.442.883-1</span>
            </div>
          ) : (
            <div className="w-full flex justify-center">
              <span className="w-2 h-2 rounded-full bg-emerald-400" title="Online" />
            </div>
          )}

          <button
            id="btn-collapse-sidebar-bottom"
            onClick={() => setIsSidebarCollapsed(prev => !prev)}
            className="p-2 rounded-lg bg-[#5D8AA8]/20 hover:bg-[#5D8AA8]/35 text-white transition-colors"
            title={isSidebarCollapsed ? 'Expandir menú' : 'Contraer menú'}
          >
            {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      {/* 2. Mobile Sliding Drawer Menu (sm: <768px) */}
      <div
        className={`fixed inset-0 z-50 md:hidden transition-all duration-300 ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop overlay */}
        <div
          className="absolute inset-0 bg-black/65 backdrop-blur-xs transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />

        {/* Sliding Panel from Left */}
        <div
          className={`absolute top-0 bottom-0 left-0 w-[84%] max-w-xs bg-[#0E4D82] text-white shadow-2xl flex flex-col justify-between transform transition-transform duration-300 ease-in-out border-r border-[#5D8AA8]/40 ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Drawer Top Header */}
          <div className="p-4 border-b border-[#5D8AA8]/30 flex items-center justify-between bg-[#0E4D82]">
            <div className="flex items-center gap-2">
              <AuroraBrandLogo size="sm" showTagline={false} showOSBadge={false} />
            </div>
            <button
              id="btn-close-mobile-drawer"
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-2 rounded-xl bg-[#5D8AA8]/20 hover:bg-[#D9784D] text-white active:scale-95 transition-all touch-manipulation min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Cerrar Menú"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Profile info in Drawer */}
          <div className="px-4 py-3 bg-black/25 border-b border-[#5D8AA8]/30 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={aurora.currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={aurora.currentUser?.name}
                className="w-9 h-9 rounded-full object-cover border border-[#D9784D]"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0">
                <p className="font-bold text-xs text-white truncate">
                  {aurora.currentUser?.name}
                </p>
                <p className="text-[10px] text-[#5D8AA8] capitalize truncate font-semibold">
                  {aurora.currentUser?.roleLabel}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  aurora.lockTerminal();
                }}
                className="p-2 rounded-lg bg-[#5D8AA8]/20 hover:bg-[#D9784D] text-white transition-colors touch-manipulation"
                title="Bloquear"
              >
                <Lock className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  aurora.logout();
                }}
                className="p-2 rounded-lg bg-[#5D8AA8]/20 hover:bg-red-500 text-white transition-colors touch-manipulation"
                title="Salir"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Modules Vertical List filtered by RBAC */}
          <div className="py-2 px-3 space-y-1 overflow-y-auto flex-1 custom-scrollbar">
            <div className="px-2 py-1.5 text-[10px] uppercase font-bold tracking-wider text-[#5D8AA8] flex items-center justify-between">
              <span>Módulos Asignados ({visibleModules.length})</span>
              <span className="font-mono text-[9px] bg-[#5D8AA8]/20 px-1.5 py-0.5 rounded text-[#EBE6D8]">
                v4.2 PRO
              </span>
            </div>

            {visibleModules.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              const count = item.badgeCount ? item.badgeCount(aurora) : 0;

              return (
                <button
                  key={item.id}
                  id={`mobile-drawer-mod-${item.id}`}
                  onClick={() => handleSelectModule(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left transition-all relative group touch-manipulation min-h-[48px] ${
                    isActive
                      ? 'bg-[#D9784D] text-white font-bold shadow-md'
                      : 'hover:bg-[#5D8AA8]/25 text-[#EBE6D8] font-medium active:bg-[#5D8AA8]/40'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg shrink-0 ${
                    isActive ? 'bg-black/20 text-white' : 'bg-[#5D8AA8]/20 text-[#5D8AA8]'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <span className="flex-1 truncate text-xs font-semibold">
                    {item.label}
                  </span>

                  {count > 0 && (
                    <span
                      className={`ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                        isActive
                          ? 'bg-white text-[#D9784D]'
                          : 'bg-[#D9784D] text-white'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Mobile Drawer Bottom Info */}
          <div className="p-3 border-t border-[#5D8AA8]/30 bg-black/20 flex flex-col gap-1 safe-area-bottom">
            <div className="flex items-center justify-between text-[11px] text-[#EBE6D8]/80">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#D9784D]" />
                {aurora.activeBranch.commercialName}
              </span>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">Online 4ms</span>
            </div>
            <p className="text-[10px] text-[#5D8AA8]">
              DIAN Resolution: {aurora.activeBranch.dianResolution.prefix}-{aurora.activeBranch.dianResolution.currentNumber}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};
