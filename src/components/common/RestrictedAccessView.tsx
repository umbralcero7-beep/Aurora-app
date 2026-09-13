import React from 'react';
import { useAurora } from '../../context/AuroraContext';
import { ModuleType } from '../../types';
import {
  ShieldAlert,
  Lock,
  ArrowRight,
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
  UserCheck,
  RotateCcw,
  Sliders
} from 'lucide-react';

const MODULE_DEFINITIONS: Record<
  ModuleType,
  { label: string; shortLabel: string; icon: React.ElementType; description: string }
> = {
  pos: {
    label: 'Punto de Venta (POS & Facturación)',
    shortLabel: 'POS',
    icon: Store,
    description: 'Facturación directa, parqueo de órdenes y cobro electrónico DIAN'
  },
  reports_z: {
    label: 'Detallado, Reportes X & Z',
    shortLabel: 'Reportes X/Z',
    icon: FileSpreadsheet,
    description: 'Cierres de caja fiscal, arqueos y reportes detallados'
  },
  expenses: {
    label: 'Gastos y Pagos',
    shortLabel: 'Gastos',
    icon: ReceiptText,
    description: 'Egresos de caja menor, pagos a proveedores y facturas de compras'
  },
  inventory: {
    label: 'Compras e Insumos',
    shortLabel: 'Insumos',
    icon: Boxes,
    description: 'Kardex de materia prima, stock mínimo y órdenes de compra'
  },
  finance: {
    label: 'Finanzas & Flujo',
    shortLabel: 'Finanzas',
    icon: TrendingUp,
    description: 'Balance P&L, márgenes de contribución y flujo de caja'
  },
  waiter_orders: {
    label: 'Comandas Meseros',
    shortLabel: 'Comandas',
    icon: TabletSmartphone,
    description: 'Toma rápida de comandas en mesas y zonas operativas'
  },
  kds: {
    label: 'Cocina (KDS)',
    shortLabel: 'KDS',
    icon: ChefHat,
    description: 'Pantalla de producción para cocineros y estaciones de pase'
  },
  deliveries: {
    label: 'Domicilios & Bifurcación',
    shortLabel: 'Domicilios',
    icon: Bike,
    description: 'Despacho de pedidos a domicilio y bifurcación fiscal'
  },
  drivers: {
    label: 'Panel Domiciliarios',
    shortLabel: 'Repartidores',
    icon: Navigation,
    description: 'Gestión y liquidación de efectivo para motorizados'
  },
  waiter_shifts: {
    label: 'Bitácora & Turnos',
    shortLabel: 'Bitácora',
    icon: Clock3,
    description: 'Control de asistencia, propinas por mesero y turnos'
  },
  ai_copilot: {
    label: 'Asistente IA (Copilot)',
    shortLabel: 'Copilot IA',
    icon: Sparkles,
    description: 'Analítica predictiva y recomendaciones operativas automáticas'
  },
  superadmin: {
    label: 'SuperAdmin SaaS & Rust',
    shortLabel: 'SuperAdmin',
    icon: ShieldCheck,
    description: 'Configuración multi-sucursal, hardware térmico y licencias'
  },
  admin_settings: {
    label: 'Panel de Administración & Configuración Global',
    shortLabel: 'Admin Global',
    icon: Sliders,
    description: 'Gestión de usuarios y seguridad, insumos y carta fiscal, y reportes automáticos'
  }
};

export const RestrictedAccessView: React.FC = () => {
  const {
    activeModule,
    setActiveModule,
    currentUser,
    allowedModules,
    lockTerminal,
    logout
  } = useAurora();

  const attemptedModuleInfo = MODULE_DEFINITIONS[activeModule] || {
    label: activeModule,
    shortLabel: activeModule,
    icon: Lock,
    description: 'Módulo operativo restringido'
  };

  const AttemptedIcon = attemptedModuleInfo.icon;
  const firstAllowedModule = allowedModules[0] || 'pos';
  const firstAllowedInfo = MODULE_DEFINITIONS[firstAllowedModule];

  return (
    <div
      id="restricted-access-view"
      className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 bg-[#EBE6D8] overflow-y-auto"
    >
      <div className="max-w-2xl w-full bg-white rounded-3xl border-2 border-[#5D8AA8]/40 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top Header Banner */}
        <div className="bg-[#0E4D82] text-white p-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10 pointer-events-none">
            <ShieldAlert className="w-48 h-48" />
          </div>

          <div className="relative z-10 flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-400 flex items-center justify-center shrink-0 shadow-inner">
              <Lock className="w-7 h-7" />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/25 border border-amber-400/30 text-amber-200 text-[11px] font-extrabold tracking-wider uppercase mb-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Control de Acceso Basado en Roles (RBAC)</span>
              </div>
              <h2 className="font-['Outfit'] font-black text-xl sm:text-2xl text-white">
                Acceso Restringido al Módulo
              </h2>
              <p className="text-xs sm:text-sm text-[#EBE6D8]/80 mt-0.5">
                No tienes asignados los permisos necesarios para ingresar a este módulo.
              </p>
            </div>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 space-y-6">
          {/* Attempted Module Box */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
                <AttemptedIcon className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700/80 block">
                  Módulo Solicitado:
                </span>
                <h3 className="font-['Outfit'] font-black text-base text-slate-800">
                  {attemptedModuleInfo.label}
                </h3>
                <p className="text-xs text-slate-600">
                  {attemptedModuleInfo.description}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-amber-200 text-amber-800 uppercase shrink-0">
              🔒 Bloqueado
            </span>
          </div>

          {/* User Profile Info */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={currentUser?.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-[#0E4D82]"
                referrerPolicy="no-referrer"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm text-slate-800">
                    {currentUser?.name || 'Usuario'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#0E4D82] text-white">
                    {currentUser?.roleLabel || currentUser?.role}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Usuario: @{currentUser?.username} • ID: {currentUser?.badgeCode || currentUser?.id}
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-500 sm:text-right">
              <span className="font-bold text-[#0E4D82]">
                {allowedModules.length} de 12 Módulos
              </span>{' '}
              habilitados por el propietario
            </div>
          </div>

          {/* Allowed Modules Grid */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-[#0E4D82]" />
              <span>Tus Módulos Autorizados ({allowedModules.length}):</span>
            </h4>

            {allowedModules.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {allowedModules.map(modId => {
                  const mod = MODULE_DEFINITIONS[modId];
                  if (!mod) return null;
                  const Icon = mod.icon;
                  return (
                    <button
                      key={modId}
                      onClick={() => setActiveModule(modId)}
                      className="p-3 rounded-xl border border-[#5D8AA8]/30 hover:border-[#0E4D82] hover:bg-[#0E4D82]/5 text-left flex items-center justify-between group transition-all"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="p-1.5 rounded-lg bg-[#0E4D82]/10 text-[#0E4D82] group-hover:bg-[#0E4D82] group-hover:text-white transition-colors">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-xs text-slate-800 group-hover:text-[#0E4D82] truncate">
                          {mod.shortLabel}
                        </span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0E4D82] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">
                No tienes módulos activos asignados. Comunícate con el Administrador.
              </p>
            )}
          </div>

          {/* Actions & Resolution */}
          <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              id="btn-return-allowed-module"
              onClick={() => setActiveModule(firstAllowedModule)}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#0E4D82] hover:bg-[#09355b] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
            >
              <RotateCcw className="w-4 h-4 text-[#D9784D]" />
              <span>
                Ir a mi módulo principal ({firstAllowedInfo?.shortLabel || 'POS'})
              </span>
            </button>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={() => lockTerminal()}
                className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                title="Bloquear Terminal"
              >
                Bloquear
              </button>
              <button
                onClick={() => logout()}
                className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs transition-colors"
                title="Cambiar de Usuario"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
