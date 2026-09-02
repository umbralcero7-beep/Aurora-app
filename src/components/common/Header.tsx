import React, { useState } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { AuroraBrandLogo } from './KineticFlowIsotype';
import {
  Building2,
  Printer,
  Clock,
  Sparkles,
  ChevronDown,
  Menu,
  X,
  Check
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    activeBranch,
    setActiveBranch,
    tenant,
    parkedOrders,
    resumeParkedOrder,
    setActiveModule,
    updateBranchPrinterWidth,
    isMobileMenuOpen,
    toggleMobileMenu,
    isModuleAllowed
  } = useAurora();

  const [showBranchDropdown, setShowBranchDropdown] = useState(false);
  const [showParkedDropdown, setShowParkedDropdown] = useState(false);
  const [showPrinterDropdown, setShowPrinterDropdown] = useState(false);

  return (
    <header className="h-16 bg-[#0E4D82] text-[#EBE6D8] border-b border-[#5D8AA8]/20 px-3 sm:px-4 md:px-6 flex items-center justify-between sticky top-0 z-30 select-none shadow-xs shrink-0">
      {/* 1. Left Branding Area: Mobile Drawer Toggle + Kinetic Logo (lowercase 'aurora' + curve) */}
      <div className="flex items-center gap-2 md:gap-3">
        <button
          id="btn-mobile-drawer-toggle"
          onClick={toggleMobileMenu}
          className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl hover:bg-white/10 text-white/90 active:scale-95 transition-colors touch-manipulation"
          aria-label="Abrir menú de módulos"
          title="Menú de Navegación"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <div className="flex items-center">
          <AuroraBrandLogo size="sm" showTagline={false} showOSBadge={false} />
        </div>
      </div>

      {/* 2. Central Context Panel: Encapsulated Branch Switcher & ESC/POS Paper Width Selector */}
      <div className="hidden md:flex items-center bg-black/20 border border-[#5D8AA8]/25 rounded-full p-1 shadow-inner backdrop-blur-xs">
        {/* Multi-Tenant Branch Selector */}
        <div className="relative">
          <button
            id="btn-branch-switcher"
            onClick={() => {
              setShowBranchDropdown(p => !p);
              setShowPrinterDropdown(false);
              setShowParkedDropdown(false);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-white/10 text-xs font-semibold text-white transition-colors"
            title="Cambiar Sucursal"
          >
            <Building2 className="w-3.5 h-3.5 text-[#5D8AA8]" />
            <span className="max-w-[130px] lg:max-w-[170px] truncate">{activeBranch.commercialName}</span>
            <ChevronDown className="w-3 h-3 text-[#5D8AA8] opacity-80" />
          </button>

          {showBranchDropdown && (
            <div className="absolute left-0 mt-2 w-64 bg-white text-[#0E4D82] rounded-2xl shadow-2xl border border-[#5D8AA8]/40 p-2 z-50 animate-in fade-in zoom-in-95">
              <div className="px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0E4D82]/60">
                Sucursales Multi-Tenant
              </div>
              {tenant.branches.map(b => (
                <button
                  key={b.id}
                  onClick={() => {
                    setActiveBranch(b);
                    setShowBranchDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                    activeBranch.id === b.id
                      ? 'bg-[#0E4D82] text-white font-bold'
                      : 'hover:bg-slate-100 text-[#0E4D82]'
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="font-semibold">{b.name}</span>
                    <span className={`text-[10px] ${activeBranch.id === b.id ? 'text-[#EBE6D8]/80' : 'text-slate-500'}`}>
                      {b.city} • Papel {b.printerPaperWidth}
                    </span>
                  </div>
                  {activeBranch.id === b.id && <Check className="w-4 h-4 text-[#D9784D]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Subtle Vertical Divider */}
        <div className="h-4 w-px bg-[#5D8AA8]/30 mx-0.5" />

        {/* Thermal Printer Paper Width Selector (80mm / 58mm) */}
        <div className="relative">
          <button
            id="btn-printer-config"
            onClick={() => {
              setShowPrinterDropdown(p => !p);
              setShowBranchDropdown(false);
              setShowParkedDropdown(false);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/10 text-xs font-medium text-white transition-colors"
            title="Formato de Papel ESC/POS"
          >
            <Printer className="w-3.5 h-3.5 text-[#5D8AA8]" />
            <span className="font-mono font-bold text-xs">{activeBranch.printerPaperWidth}</span>
            <ChevronDown className="w-3 h-3 text-[#5D8AA8] opacity-80" />
          </button>

          {showPrinterDropdown && (
            <div className="absolute right-0 mt-2 w-52 bg-white text-[#0E4D82] rounded-2xl shadow-2xl border border-[#5D8AA8]/40 p-2 z-50 animate-in fade-in zoom-in-95">
              <div className="px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0E4D82]/60">
                Ancho Papel ESC/POS
              </div>
              <button
                onClick={() => {
                  updateBranchPrinterWidth('80mm');
                  setShowPrinterDropdown(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between transition-colors ${
                  activeBranch.printerPaperWidth === '80mm'
                    ? 'bg-[#0E4D82] text-white font-bold'
                    : 'hover:bg-slate-100 text-[#0E4D82]'
                }`}
              >
                <span>80mm (Estándar 48 cols)</span>
                {activeBranch.printerPaperWidth === '80mm' && <Check className="w-4 h-4 text-[#D9784D]" />}
              </button>
              <button
                onClick={() => {
                  updateBranchPrinterWidth('58mm');
                  setShowPrinterDropdown(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between transition-colors ${
                  activeBranch.printerPaperWidth === '58mm'
                    ? 'bg-[#0E4D82] text-white font-bold'
                    : 'hover:bg-slate-100 text-[#0E4D82]'
                }`}
              >
                <span>58mm (Compacto 32 cols)</span>
                {activeBranch.printerPaperWidth === '58mm' && <Check className="w-4 h-4 text-[#D9784D]" />}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3. Right Status & Action Panel: Emerald WebSocket Pill, Ghost Action Buttons & Desktop */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Emerald WebSocket Latency Pill (WS 4ms) */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold tracking-wide shadow-xs">
          <span className="flex h-2 w-2 relative shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
          </span>
          <span>WS 4ms</span>
        </div>

        {/* Ghost Icon Button: Parked Orders / Cuentas en Espera with Terracotta Counter Badge */}
        <div className="relative">
          <button
            id="btn-parked-orders"
            onClick={() => {
              setShowParkedDropdown(p => !p);
              setShowBranchDropdown(false);
              setShowPrinterDropdown(false);
            }}
            className="p-2 rounded-xl text-[#EBE6D8]/90 hover:text-white hover:bg-white/10 border border-transparent hover:border-[#5D8AA8]/30 transition-all flex items-center justify-center relative active:scale-95"
            title="Cuentas en Espera"
          >
            <Clock className="w-4 h-4 text-[#5D8AA8]" />
            {parkedOrders.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-[#D9784D] text-white font-bold text-[10px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center border-2 border-[#0E4D82] shadow-xs">
                {parkedOrders.length}
              </span>
            )}
          </button>

          {showParkedDropdown && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white text-[#0E4D82] rounded-2xl shadow-2xl border border-[#5D8AA8]/40 p-3 z-50 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                <span className="font-bold text-xs uppercase tracking-wider text-[#0E4D82]">
                  Cuentas en Espera ({parkedOrders.length})
                </span>
                <span className="text-[10px] bg-[#D9784D]/15 text-[#D9784D] font-bold px-2 py-0.5 rounded-full">
                  POS Hold
                </span>
              </div>
              {parkedOrders.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">No hay órdenes en espera</div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {parkedOrders.map(p => (
                    <div
                      key={p.id}
                      className="p-2.5 rounded-xl bg-slate-50 border border-[#5D8AA8]/20 flex items-center justify-between hover:bg-[#5D8AA8]/10 transition-colors"
                    >
                      <div className="flex flex-col">
                        <span className="font-bold text-xs text-[#0E4D82]">
                          {p.orderNumber} • {p.tableName || 'Mesa'}
                        </span>
                        <span className="text-[10px] text-slate-500 line-clamp-1">
                          {p.parkedReason || `${p.items.length} items`}
                        </span>
                        <span className="text-xs font-bold text-[#D9784D]">
                          ${p.total.toLocaleString()} COP
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          resumeParkedOrder(p.id);
                          setActiveModule('pos');
                          setShowParkedDropdown(false);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0E4D82] hover:bg-[#09355b] text-white font-bold text-xs shadow-xs transition-colors"
                      >
                        Cobrar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Ghost Icon Button: IA Copilot (if allowed) */}
        {isModuleAllowed('ai_copilot') && (
          <button
            id="btn-header-ai-copilot"
            onClick={() => setActiveModule('ai_copilot')}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-[#5D8AA8]/30 hover:border-[#5D8AA8]/60 hover:bg-white/10 text-[#EBE6D8] text-xs font-semibold transition-all group active:scale-95"
            title="Asistente de Inteligencia Operativa Copilot IA"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D9784D] transition-transform group-hover:scale-110" />
            <span className="hidden sm:inline">Copilot IA</span>
          </button>
        )}
      </div>
    </header>
  );
};

