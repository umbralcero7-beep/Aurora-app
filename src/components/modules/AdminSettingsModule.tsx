import React, { useState } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { ModuleWrapper } from '../common/ModuleWrapper';
import { UsersAndSecuritySection } from './admin/UsersAndSecuritySection';
import { InventoryAndMenuFiscalSection } from './admin/InventoryAndMenuFiscalSection';
import { EmailReportsSection } from './admin/EmailReportsSection';
import {
  Sliders,
  ShieldCheck,
  UtensilsCrossed,
  Mail,
  Users,
  Wifi,
  Boxes,
  Calculator,
  BellRing,
  Building2,
  CheckCircle2
} from 'lucide-react';

export const AdminSettingsModule: React.FC = () => {
  const {
    activeBranch,
    tenant,
    users,
    securityConfig,
    menu,
    inventory,
    emailReportsConfig
  } = useAurora();

  // Top Main Tabs (1. Usuarios & Seguridad, 2. Insumos & Carta Fiscal, 3. Reportes Automáticos)
  const [mainTab, setMainTab] = useState<'users_security' | 'inventory_menu' | 'email_reports'>('users_security');

  const adminUsers = users.filter(u => u.role === 'admin' || u.role === 'superadmin');
  const adminsWith2Fa = adminUsers.filter(u => u.twoFactorEnabled);
  const activeWhitelistRules = securityConfig.whitelistRules.filter(r => r.isActive);
  const lowStockItems = inventory.filter(i => i.currentStock <= i.minStock);

  return (
    <ModuleWrapper
      id="admin-settings-module"
      title="Panel de Administración y Configuración Global"
      subtitle={`${tenant.businessName} • Sede: ${activeBranch.name} • NIT: ${tenant.nit}`}
      icon={Sliders}
      badge={{
        label: 'Gestión Central & Fiscal',
        variant: 'emerald'
      }}
    >
      <div className="space-y-6">
        {/* KPI Header Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {/* Card 1: Users & 2FA */}
          <div className="p-3.5 bg-white rounded-2xl border border-[#5D8AA8]/30 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5D8AA8]">
                Personal & Seguridad
              </span>
              <div className="text-xl font-black text-[#0E4D82] mt-0.5">{users.length} Colaboradores</div>
              <div className="text-[11px] text-[#0E4D82]/70 font-medium mt-0.5 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#D9784D]" />
                <span>{adminsWith2Fa.length}/{adminUsers.length} Admins con 2FA</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#0E4D82]/10 text-[#0E4D82] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </div>

          {/* Card 2: Whitelist Network */}
          <div className="p-3.5 bg-white rounded-2xl border border-[#5D8AA8]/30 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5D8AA8]">
                Firewall / Lista Blanca
              </span>
              <div className="text-xl font-black text-[#0E4D82] mt-0.5">
                {securityConfig.whitelistEnabled ? 'Modo Estricto' : 'Filtro Desactivado'}
              </div>
              <div className="text-[11px] text-emerald-700 font-medium mt-0.5 flex items-center gap-1">
                <Wifi className="w-3.5 h-3.5" />
                <span>{activeWhitelistRules.length} Reglas de Red Activas</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <Wifi className="w-5 h-5" />
            </div>
          </div>

          {/* Card 3: Menu & Fiscal */}
          <div className="p-3.5 bg-white rounded-2xl border border-[#5D8AA8]/30 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5D8AA8]">
                Carta & Fiscal 8%
              </span>
              <div className="text-xl font-black text-[#0E4D82] mt-0.5">{menu.length} Platos / PVP</div>
              <div className="text-[11px] text-[#D9784D] font-medium mt-0.5 flex items-center gap-1">
                <Calculator className="w-3.5 h-3.5" />
                <span>Impoconsumo Automático</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#D9784D]/10 text-[#D9784D] flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
          </div>

          {/* Card 4: Reports & Insumos */}
          <div className="p-3.5 bg-white rounded-2xl border border-[#5D8AA8]/30 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5D8AA8]">
                Reportes & Alertas
              </span>
              <div className="text-xl font-black text-[#0E4D82] mt-0.5">
                {emailReportsConfig.recipients.filter(r => r.isActive).length} Receptores
              </div>
              <div className="text-[11px] text-[#0E4D82]/70 font-medium mt-0.5 flex items-center gap-1">
                <BellRing className="w-3.5 h-3.5 text-amber-600" />
                <span>{lowStockItems.length} Insumos Bajo Stock</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#0E4D82]/10 text-[#0E4D82] flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Superior Tabs: Fricción Cero */}
        <div className="flex border-b border-[#5D8AA8]/25 bg-white rounded-2xl p-1.5 shadow-xs">
          <button
            id="tab-admin-users-security"
            type="button"
            onClick={() => setMainTab('users_security')}
            className={`flex-1 flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl text-xs font-bold transition-all ${
              mainTab === 'users_security'
                ? 'bg-[#0E4D82] text-white shadow-xs'
                : 'text-[#0E4D82]/80 hover:bg-[#EBE6D8]/50 hover:text-[#0E4D82]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span className="hidden sm:inline">1. GESTIÓN DE USUARIOS Y SEGURIDAD</span>
            <span className="sm:hidden">1. Usuarios & Seguridad</span>
          </button>

          <button
            id="tab-admin-inventory-menu"
            type="button"
            onClick={() => setMainTab('inventory_menu')}
            className={`flex-1 flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl text-xs font-bold transition-all ${
              mainTab === 'inventory_menu'
                ? 'bg-[#0E4D82] text-white shadow-xs'
                : 'text-[#0E4D82]/80 hover:bg-[#EBE6D8]/50 hover:text-[#0E4D82]'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span className="hidden sm:inline">2. INSUMOS Y CARTA (CÁLCULO FISCAL 8%)</span>
            <span className="sm:hidden">2. Insumos & Carta</span>
          </button>

          <button
            id="tab-admin-email-reports"
            type="button"
            onClick={() => setMainTab('email_reports')}
            className={`flex-1 flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl text-xs font-bold transition-all ${
              mainTab === 'email_reports'
                ? 'bg-[#0E4D82] text-white shadow-xs'
                : 'text-[#0E4D82]/80 hover:bg-[#EBE6D8]/50 hover:text-[#0E4D82]'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span className="hidden sm:inline">3. REPORTES AUTOMÁTICOS POR CORREO</span>
            <span className="sm:hidden">3. Reportes Automáticos</span>
          </button>
        </div>

        {/* Tab Content Display */}
        <div className="transition-all duration-200">
          {mainTab === 'users_security' && <UsersAndSecuritySection />}
          {mainTab === 'inventory_menu' && <InventoryAndMenuFiscalSection />}
          {mainTab === 'email_reports' && <EmailReportsSection />}
        </div>
      </div>
    </ModuleWrapper>
  );
};
