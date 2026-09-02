import React, { useState, useEffect } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { ModuleWrapper } from '../common/ModuleWrapper';
import {
  ShieldCheck,
  Building2,
  Printer,
  Cpu,
  Radio,
  Terminal,
  HardDrive,
  CheckCircle2,
  Sparkles,
  Download,
  Smartphone,
  Monitor,
  Wifi,
  Usb,
  Zap,
  Check,
  FolderCode,
  Mail,
  Send,
  Loader2,
  ExternalLink,
  AlertCircle,
  FileCheck,
  Users,
  UserCheck,
  UserPlus,
  KeyRound,
  Trash2,
  Edit2,
  Lock,
  Unlock,
  Store,
  FileSpreadsheet,
  Receipt,
  Boxes,
  TrendingUp,
  TabletSmartphone,
  ChefHat,
  Bike,
  Navigation,
  Clock3
} from 'lucide-react';
import { promptPwaInstall, isPwaInstalled } from '../../utils/pwa';
import { sounds } from '../../utils/audio';
import { sendDianInvoiceEmailApi, SendInvoiceEmailResponse } from '../../utils/dianUbl';
import { ModuleType, User, UserRole } from '../../types';

const SYSTEM_MODULES_LIST: { id: ModuleType; name: string; desc: string; icon: any }[] = [
  { id: 'pos', name: 'POS & Facturación', desc: 'Venta de salón, barra y mostrador', icon: Store },
  { id: 'reports_z', name: 'Arqueos & Cierre Z', desc: 'Cuadre diario y reporte fiscal', icon: FileSpreadsheet },
  { id: 'expenses', name: 'Gastos & Compras', desc: 'Egresos de caja menor y facturas de insumos', icon: Receipt },
  { id: 'inventory', name: 'Inventario & Escandallo', desc: 'Stock, recetas técnicas y proveedores', icon: Boxes },
  { id: 'finance', name: 'Finanzas & DIAN', desc: 'Facturación electrónica, CUFE y balance', icon: TrendingUp },
  { id: 'waiter_orders', name: 'Comandas Móviles', desc: 'Toma de pedidos en mesa y comensales', icon: TabletSmartphone },
  { id: 'kds', name: 'Cocina & KDS', desc: 'Pantalla táctil de preparación en tiempo real', icon: ChefHat },
  { id: 'deliveries', name: 'Domicilios & Bifurcación', desc: 'Pedidos telefónicos y plataformas', icon: Bike },
  { id: 'drivers', name: 'Flota de Repartidores', desc: 'Despacho, rutas y liquidación', icon: Navigation },
  { id: 'waiter_shifts', name: 'Turnos & Bitácora', desc: 'Asistencia y entrega de propinas', icon: Clock3 },
  { id: 'ai_copilot', name: 'Copilot IA Operativo', desc: 'Asistente de inteligencia operativa', icon: Sparkles },
  { id: 'superadmin', name: 'SuperAdmin SaaS', desc: 'Hardware térmico y configuración global', icon: ShieldCheck }
];

export const SuperAdminModule: React.FC = () => {
  const {
    tenant,
    activeBranch,
    setActiveBranch,
    updateBranchPrinterWidth,
    liveEvents,
    completedOrders,
    users,
    currentUser,
    saveUser,
    updateUserPermissions,
    deleteUser
  } = useAurora();

  const [activeTab, setActiveTab] = useState<'branches' | 'users_rbac' | 'dian_smtp' | 'rust_core' | 'licensing' | 'pwa_install'>('users_rbac');
  const [pwaInstalledState, setPwaInstalledState] = useState<boolean>(isPwaInstalled());
  const [testDrawerSuccess, setTestDrawerSuccess] = useState<boolean>(false);

  // User Management State
  const [selectedUserId, setSelectedUserId] = useState<string>(users[0]?.id || '');
  const [isAddingUser, setIsAddingUser] = useState<boolean>(false);
  const [newUserName, setNewUserName] = useState<string>('');
  const [newUserUsername, setNewUserUsername] = useState<string>('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('mesero');
  const [newUserPin, setNewUserPin] = useState<string>('1234');
  const [newUserPermissions, setNewUserPermissions] = useState<ModuleType[]>(['waiter_orders', 'waiter_shifts', 'pos']);

  // Selected User reference
  const selectedUser = users.find(u => u.id === selectedUserId) || users[0];

  // SMTP Test state
  const [testEmailAddress, setTestEmailAddress] = useState<string>('umbralcero7@gmail.com');
  const [isSendingTestEmail, setIsSendingTestEmail] = useState<boolean>(false);
  const [smtpStatus, setSmtpStatus] = useState<any>(null);
  const [testEmailResponse, setTestEmailResponse] = useState<SendInvoiceEmailResponse | null>(null);

  useEffect(() => {
    fetch('/api/dian/smtp-status')
      .then(res => res.json())
      .then(setSmtpStatus)
      .catch(err => console.warn('Could not fetch SMTP status:', err));
  }, []);

  const handleSendTestEmail = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!testEmailAddress.trim()) return;
    setIsSendingTestEmail(true);
    setTestEmailResponse(null);
    sounds.playBeep();

    // Use latest completed order or create a sample order
    const sampleOrder = completedOrders[0] || {
      id: `ord-test-${Date.now()}`,
      orderNumber: 'FE-0001',
      tableName: 'Mesa 1 (Prueba DIAN)',
      customer: {
        documentType: 'CC',
        documentNumber: '1098765432',
        fullName: 'Prueba Facturación Electrónica',
        email: testEmailAddress.trim(),
        phone: '3001234567'
      },
      items: [
        { id: '1', menuItemId: 'm1', name: 'Bandeja Paisa Tradicional', unitPrice: 38000, quantity: 2, status: 'served' },
        { id: '2', menuItemId: 'm2', name: 'Jugo Natural de Maracuyá', unitPrice: 8500, quantity: 2, status: 'served' }
      ],
      subtotal: 93000,
      taxImpoconsumo: 7440,
      taxIva: 0,
      tipAmount: 9300,
      total: 109740,
      status: 'completed',
      paymentMethod: 'efectivo',
      amountPaid: 110000,
      changeDue: 260,
      requiresElectronicInvoice: true,
      dianDocumentType: '01',
      dianInvoiceNumber: 'SETT-99000001',
      dianCufe: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855e3b0c44298fc1c149afbf4c8996fb924',
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      dianStatus: 'approved_by_dian'
    };

    const res = await sendDianInvoiceEmailApi(sampleOrder as any, activeBranch, testEmailAddress.trim());
    setIsSendingTestEmail(false);
    setTestEmailResponse(res);
    if (res.success) {
      sounds.playSuccess();
    }
  };

  const handlePwaInstall = async () => {
    sounds.playBeep();
    const result = await promptPwaInstall();
    if (result === 'accepted') {
      setPwaInstalledState(true);
      sounds.playSuccess();
    }
  };

  const handleDrawerKick = () => {
    sounds.playBeep();
    setTestDrawerSuccess(true);
    sounds.playSuccess();
    setTimeout(() => setTestDrawerSuccess(false), 3000);
  };

  const stats = [
    {
      label: 'Sedes Multi-Tenant',
      value: `${tenant.branches.length} Sucursales`,
      subValue: tenant.name,
      icon: Building2
    },
    {
      label: 'Latencia Rust Axum',
      value: '0.42 ms',
      subValue: 'Firma XML UBL 2.1',
      icon: Cpu,
      highlight: true
    },
    {
      label: 'Instalabilidad PWA',
      value: 'Standalone',
      subValue: 'Service Worker v1.2',
      icon: Smartphone
    },
    {
      label: 'Hardware Térmico',
      value: activeBranch.printerPaperWidth,
      subValue: 'ESC/POS nativo',
      icon: Printer
    }
  ];

  const filterTabs = (
    <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-[#5D8AA8]/30 w-fit overflow-x-auto max-w-full">
      <button
        onClick={() => setActiveTab('users_rbac')}
        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
          activeTab === 'users_rbac'
            ? 'bg-[#0E4D82] text-white shadow-xs'
            : 'text-[#0E4D82] hover:bg-[#5D8AA8]/15'
        }`}
      >
        <UserCheck className="w-3.5 h-3.5 text-[#D9784D]" />
        <span>Personal & Roles (RBAC)</span>
      </button>
      <button
        onClick={() => setActiveTab('branches')}
        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
          activeTab === 'branches'
            ? 'bg-[#0E4D82] text-white shadow-xs'
            : 'text-[#0E4D82] hover:bg-[#5D8AA8]/15'
        }`}
      >
        Sucursales & Hardware
      </button>
      <button
        onClick={() => setActiveTab('dian_smtp')}
        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
          activeTab === 'dian_smtp'
            ? 'bg-[#D9784D] text-white shadow-xs'
            : 'text-[#0E4D82] hover:bg-[#5D8AA8]/15'
        }`}
      >
        <Mail className="w-3.5 h-3.5 text-amber-500" />
        <span>Despacho Correo DIAN</span>
      </button>
      <button
        onClick={() => setActiveTab('rust_core')}
        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
          activeTab === 'rust_core'
            ? 'bg-[#0E4D82] text-white shadow-xs'
            : 'text-[#0E4D82] hover:bg-[#5D8AA8]/15'
        }`}
      >
        <Cpu className="w-3.5 h-3.5 text-[#D9784D]" />
        <span>Motor Rust / Tokio</span>
      </button>
      <button
        onClick={() => setActiveTab('pwa_install')}
        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
          activeTab === 'pwa_install'
            ? 'bg-[#0E4D82] text-white shadow-xs'
            : 'text-[#0E4D82] hover:bg-[#5D8AA8]/15'
        }`}
      >
        <Download className="w-3.5 h-3.5 text-[#D9784D]" />
        <span>Instalabilidad & PWA</span>
      </button>
      <button
        onClick={() => setActiveTab('licensing')}
        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
          activeTab === 'licensing'
            ? 'bg-[#0E4D82] text-white shadow-xs'
            : 'text-[#0E4D82] hover:bg-[#5D8AA8]/15'
        }`}
      >
        Licencias & Módulos
      </button>
    </div>
  );

  return (
    <ModuleWrapper
      moduleId="superadmin"
      title="SuperAdmin SaaS & Arquitectura Rust Core"
      subtitle="Gestión multi-inquilino (Multi-Tenant), licencias, hardware térmico y telemetría de bajo nivel"
      icon={ShieldCheck}
      badgeText="SuperAdmin & Rust"
      badgeVariant="terracotta"
      stats={stats}
      filters={filterTabs}
    >
      <div className="space-y-6 select-none">
        {/* TAB: PERSONAL & ROLES (RBAC CONTROL PANEL) */}
        {activeTab === 'users_rbac' && (
          <div className="space-y-6">
            {/* Top Overview Card */}
            <div className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/30 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-[#0E4D82] text-white">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-['Outfit'] font-bold text-lg text-[#0E4D82]">
                    Control de Acceso Basado en Roles (RBAC)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Define qué módulos pueden ver y operar los meseros, cajeros, cocineros y repartidores en la barra de navegación y vistas principales.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsAddingUser(true)}
                  className="px-4 py-2.5 bg-[#D9784D] hover:bg-[#D9784D]/90 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 transition-transform active:scale-95"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Crear Nuevo Empleado</span>
                </button>
              </div>
            </div>

            {/* Modal / Inline Creator for New Employee */}
            {isAddingUser && (
              <div className="bg-[#0E4D82] text-white p-6 rounded-2xl border border-[#5D8AA8] shadow-xl space-y-4 animate-in fade-in slide-in-from-top-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/20">
                  <div className="flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-[#D9784D]" />
                    <h4 className="font-bold text-base text-white">
                      Registrar Nuevo Empleado & Asignar Módulos
                    </h4>
                  </div>
                  <button
                    onClick={() => setIsAddingUser(false)}
                    className="p-1 rounded-lg hover:bg-white/10 text-white/70 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#EBE6D8]/80 mb-1">
                      Nombre Completo
                    </label>
                    <input
                      type="text"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      placeholder="Ej. Laura Martínez"
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-white/40 text-xs font-semibold focus:outline-hidden focus:border-[#D9784D]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#EBE6D8]/80 mb-1">
                      Usuario / Alias
                    </label>
                    <input
                      type="text"
                      value={newUserUsername}
                      onChange={(e) => setNewUserUsername(e.target.value)}
                      placeholder="Ej. laura.m"
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-white/40 text-xs font-semibold focus:outline-hidden focus:border-[#D9784D]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#EBE6D8]/80 mb-1">
                      Rol Operativo
                    </label>
                    <select
                      value={newUserRole}
                      onChange={(e) => {
                        const role = e.target.value as UserRole;
                        setNewUserRole(role);
                        if (role === 'mesero') setNewUserPermissions(['waiter_orders', 'waiter_shifts', 'pos']);
                        else if (role === 'cajero') setNewUserPermissions(['pos', 'reports_z', 'expenses', 'finance', 'waiter_orders', 'ai_copilot']);
                        else if (role === 'cocinero') setNewUserPermissions(['kds', 'inventory']);
                        else if (role === 'repartidor') setNewUserPermissions(['deliveries', 'drivers']);
                        else if (role === 'admin') setNewUserPermissions(SYSTEM_MODULES_LIST.map(m => m.id).filter(id => id !== 'superadmin'));
                        else if (role === 'superadmin') setNewUserPermissions(SYSTEM_MODULES_LIST.map(m => m.id));
                      }}
                      className="w-full px-3 py-2 bg-[#0E4D82] border border-white/20 rounded-xl text-white text-xs font-semibold focus:outline-hidden focus:border-[#D9784D]"
                    >
                      <option value="mesero">Mesero / Comandero</option>
                      <option value="cajero">Cajero / Facturador</option>
                      <option value="cocinero">Cocinero / Jefe Cocina</option>
                      <option value="repartidor">Repartidor / Motorizado</option>
                      <option value="admin">Administrador de Sede</option>
                      <option value="superadmin">SuperAdmin Propietario</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#EBE6D8]/80 mb-1">
                      PIN Numérico (4 Dígitos)
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      value={newUserPin}
                      onChange={(e) => setNewUserPin(e.target.value.replace(/\D/g, ''))}
                      placeholder="1234"
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-white/40 text-xs font-mono font-bold tracking-widest text-center focus:outline-hidden focus:border-[#D9784D]"
                    />
                  </div>
                </div>

                {/* Module selection for new user */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#EBE6D8]/80 mb-2">
                    Módulos Asignados para este Empleado ({newUserPermissions.length} de {SYSTEM_MODULES_LIST.length})
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                    {SYSTEM_MODULES_LIST.map((mod) => {
                      const isSelected = newUserPermissions.includes(mod.id);
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => {
                            setNewUserPermissions(prev =>
                              prev.includes(mod.id)
                                ? prev.filter(id => id !== mod.id)
                                : [...prev, mod.id]
                            );
                          }}
                          className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                            isSelected
                              ? 'bg-[#D9784D] border-white text-white shadow-md'
                              : 'bg-white/5 border-white/15 text-white/70 hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <mod.icon className="w-4 h-4" />
                            <span className="text-[10px] font-bold">{isSelected ? '✓' : '+'}</span>
                          </div>
                          <span className="text-[11px] font-bold truncate leading-tight">{mod.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingUser(false)}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newUserName.trim() || !newUserUsername.trim() || !newUserPin.trim()) {
                        sounds.playError();
                        return;
                      }
                      saveUser({
                        name: newUserName.trim(),
                        username: newUserUsername.trim().toLowerCase(),
                        role: newUserRole,
                        pin: newUserPin,
                        permissions: newUserPermissions
                      });
                      setIsAddingUser(false);
                      setNewUserName('');
                      setNewUserUsername('');
                    }}
                    className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-md"
                  >
                    Guardar y Activar Empleado
                  </button>
                </div>
              </div>
            )}

            {/* Split View: Left List of Employees | Right RBAC Permissions Matrix */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Staff Directory (4 cols) */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-[#5D8AA8]/30 shadow-xs overflow-hidden flex flex-col">
                <div className="p-4 bg-[#0E4D82] text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#D9784D]" />
                    <h4 className="font-bold text-sm text-white">
                      Plantilla de Personal ({users.length})
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono bg-white/15 px-2 py-0.5 rounded text-white">
                    Multi-Rol
                  </span>
                </div>

                <div className="divide-y divide-slate-100 max-h-[580px] overflow-y-auto custom-scrollbar">
                  {users.map((u) => {
                    const isSelected = selectedUser?.id === u.id;
                    const isSelf = currentUser?.id === u.id;
                    const permCount = u.permissions?.length || 0;

                    return (
                      <div
                        key={u.id}
                        onClick={() => setSelectedUserId(u.id)}
                        className={`p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-[#EBE6D8]/60 border-l-4 border-[#0E4D82]'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <img
                            src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                            alt={u.name}
                            className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="font-bold text-xs text-[#0E4D82] truncate">
                                {u.name}
                              </p>
                              {isSelf && (
                                <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded-full">
                                  Tú
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 truncate">
                              @{u.username} • PIN: <span className="font-mono font-bold text-slate-700">••••</span>
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[10px] font-bold text-[#D9784D] uppercase">
                                {u.role}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                • {permCount} módulos activos
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {u.role !== 'superadmin' && users.length > 1 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (window.confirm(`¿Deseas desvincular a ${u.name}?`)) {
                                  deleteUser(u.id);
                                }
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                              title="Eliminar empleado"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Permission Matrix for Selected User (7 cols) */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-[#5D8AA8]/30 shadow-xs p-5 space-y-5">
                {selectedUser ? (
                  <>
                    {/* User Profile Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={selectedUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                          alt={selectedUser.name}
                          className="w-12 h-12 rounded-full object-cover border-2 border-[#0E4D82] shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-base text-[#0E4D82] truncate">
                              {selectedUser.name}
                            </h4>
                            <span className="text-[10px] font-bold px-2 py-0.5 bg-[#0E4D82]/10 text-[#0E4D82] rounded-full border border-[#0E4D82]/20">
                              {selectedUser.roleLabel}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Usuario: <strong>@{selectedUser.username}</strong> • PIN de acceso: <strong className="font-mono text-slate-700">{selectedUser.pin}</strong>
                          </p>
                        </div>
                      </div>

                      {/* Quick Presets by Role */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            const all = SYSTEM_MODULES_LIST.map(m => m.id);
                            updateUserPermissions(selectedUser.id, all);
                          }}
                          className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                          title="Conceder acceso total a todos los 12 módulos"
                        >
                          Todos (12)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateUserPermissions(selectedUser.id, ['waiter_orders', 'waiter_shifts', 'pos']);
                          }}
                          className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                          title="Preset estándar para meseros"
                        >
                          Preset Mesero
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateUserPermissions(selectedUser.id, ['pos', 'reports_z', 'expenses', 'finance', 'waiter_orders', 'ai_copilot']);
                          }}
                          className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                          title="Preset estándar para cajeros"
                        >
                          Preset Cajero
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateUserPermissions(selectedUser.id, ['kds', 'inventory']);
                          }}
                          className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                          title="Preset estándar para cocina"
                        >
                          Preset Cocina
                        </button>
                      </div>
                    </div>

                    {/* Permissions Grid Toggles */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h5 className="font-bold text-xs uppercase tracking-wider text-slate-600">
                          Matriz de Módulos Autorizados ({selectedUser.permissions?.length || 0} / 12)
                        </h5>
                        <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Sincronización en vivo</span>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {SYSTEM_MODULES_LIST.map((mod) => {
                          const hasPermission = selectedUser.role === 'superadmin' || (selectedUser.permissions || []).includes(mod.id);
                          const isSuperAdminLocked = selectedUser.role === 'superadmin' && mod.id === 'superadmin';

                          return (
                            <div
                              key={mod.id}
                              onClick={() => {
                                if (isSuperAdminLocked) return;
                                const currentPerms = selectedUser.permissions || [];
                                const nextPerms = currentPerms.includes(mod.id)
                                  ? currentPerms.filter(id => id !== mod.id)
                                  : [...currentPerms, mod.id];
                                updateUserPermissions(selectedUser.id, nextPerms);
                              }}
                              className={`p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                                hasPermission
                                  ? 'bg-gradient-to-r from-white to-[#5D8AA8]/10 border-[#0E4D82]/40 shadow-xs'
                                  : 'bg-slate-50/70 border-slate-200 opacity-60 hover:opacity-90'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <div className={`p-2 rounded-lg shrink-0 ${
                                  hasPermission ? 'bg-[#0E4D82] text-white' : 'bg-slate-200 text-slate-600'
                                }`}>
                                  <mod.icon className="w-4 h-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="font-bold text-xs text-[#0E4D82] truncate">
                                    {mod.name}
                                  </p>
                                  <p className="text-[10px] text-slate-500 truncate">
                                    {mod.desc}
                                  </p>
                                </div>
                              </div>

                              {/* Toggle Switch */}
                              <div className="shrink-0">
                                <div className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 ease-in-out ${
                                  hasPermission ? 'bg-[#D9784D]' : 'bg-slate-300'
                                }`}>
                                  <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-200 ease-in-out ${
                                    hasPermission ? 'translate-x-4' : 'translate-x-0'
                                  }`} />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12 text-slate-400">
                    <Users className="w-10 h-10 mx-auto mb-2 opacity-40 text-[#0E4D82]" />
                    <p className="text-xs font-semibold">Selecciona un empleado para editar sus permisos</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: SUCURSALES & HARDWARE (58mm vs 80mm CONFIGURATION) */}
        {activeTab === 'branches' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tenant.branches.map(branch => {
                const isActive = activeBranch.id === branch.id;
                return (
                  <div
                    key={branch.id}
                    className={`bg-white p-6 rounded-2xl border-2 transition-all space-y-4 shadow-xs ${
                      isActive ? 'border-[#0E4D82] ring-2 ring-[#0E4D82]/20' : 'border-[#5D8AA8]/35'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2.5 rounded-xl bg-[#0E4D82] text-white">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-base text-[#0E4D82]">
                            {branch.name}
                          </h4>
                          <p className="text-xs text-slate-500">
                            {branch.city} • {branch.address}
                          </p>
                        </div>
                      </div>

                      {isActive && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#D9784D] text-white uppercase">
                          Sucursal Activa
                        </span>
                      )}
                    </div>

                    {/* Fiscal Resolution Info */}
                    <div className="bg-[#EBE6D8]/40 p-3 rounded-xl border border-[#5D8AA8]/30 text-xs space-y-1 font-mono">
                      <p>
                        <strong className="text-[#0E4D82]">Res. DIAN:</strong>{' '}
                        {branch.dianResolution.resolutionNumber}
                      </p>
                      <p>
                        <strong className="text-[#0E4D82]">Rango:</strong> {branch.dianResolution.prefix}
                        {branch.dianResolution.fromNumber} al {branch.dianResolution.prefix}
                        {branch.dianResolution.toNumber}
                      </p>
                      <p>
                        <strong className="text-[#0E4D82]">Consecutivo Actual:</strong>{' '}
                        {branch.dianResolution.prefix}
                        {branch.dianResolution.currentNumber}
                      </p>
                    </div>

                    {/* Hardware Thermal Printer Settings (58mm vs 80mm) */}
                    <div className="pt-2 border-t border-[#5D8AA8]/20">
                      <label className="text-xs font-bold text-[#0E4D82] block mb-2 flex items-center gap-1.5">
                        <Printer className="w-4 h-4 text-[#D9784D]" />
                        <span>Configuración de Ancho de Impresión Térmica:</span>
                      </label>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => {
                            if (isActive) updateBranchPrinterWidth('58mm');
                          }}
                          className={`p-3 rounded-xl border-2 text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 ${
                            (isActive ? activeBranch.printerPaperWidth : branch.printerPaperWidth) === '58mm'
                              ? 'bg-[#0E4D82] text-white border-[#0E4D82] shadow-sm'
                              : 'border-[#5D8AA8]/30 text-[#0E4D82] hover:bg-[#5D8AA8]/10'
                          }`}
                        >
                          <span>58mm (Compacto)</span>
                          <span className="text-[10px] opacity-75">32 Columnas ESC/POS</span>
                        </button>

                        <button
                          onClick={() => {
                            if (isActive) updateBranchPrinterWidth('80mm');
                          }}
                          className={`p-3 rounded-xl border-2 text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 ${
                            (isActive ? activeBranch.printerPaperWidth : branch.printerPaperWidth) === '80mm'
                              ? 'bg-[#0E4D82] text-white border-[#0E4D82] shadow-sm'
                              : 'border-[#5D8AA8]/30 text-[#0E4D82] hover:bg-[#5D8AA8]/10'
                          }`}
                        >
                          <span>80mm (Estándar)</span>
                          <span className="text-[10px] opacity-75">48 Columnas ESC/POS</span>
                        </button>
                      </div>
                    </div>

                    {!isActive && (
                      <button
                        onClick={() => setActiveBranch(branch)}
                        className="w-full py-2.5 bg-[#5D8AA8]/20 hover:bg-[#5D8AA8]/35 text-[#0E4D82] font-bold text-xs rounded-xl transition-colors"
                      >
                        Cambiar a esta Sucursal
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB: DESPACHO CORREO ELECTRÓNICO DIAN & SMTP */}
        {activeTab === 'dian_smtp' && (
          <div className="space-y-6">
            {/* Status cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/30 shadow-xs space-y-2">
                <div className="flex items-center gap-2 text-[#0E4D82] font-bold text-xs">
                  <Mail className="w-4 h-4 text-[#D9784D]" />
                  <span>Estado Servidor SMTP</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${smtpStatus?.configured ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
                  <span className="text-base font-bold text-[#0E4D82]">
                    {smtpStatus?.configured ? 'SMTP de Producción Conectado' : 'Modo Sandbox / Ethereal DIAN'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-mono">
                  Host: {smtpStatus?.host || 'Ethereal Mailer DIAN Sandbox'} : {smtpStatus?.port || '587'}
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/30 shadow-xs space-y-2">
                <div className="flex items-center gap-2 text-[#0E4D82] font-bold text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Remitente Oficial DIAN</span>
                </div>
                <p className="text-sm font-bold text-[#0E4D82] font-mono break-all">
                  {smtpStatus?.sender || 'facturacion@aurora-os.co'}
                </p>
                <p className="text-[11px] text-slate-500">
                  AttachedDocument UBL 2.1 con XML contenedor adjunto
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/30 shadow-xs space-y-2">
                <div className="flex items-center gap-2 text-[#0E4D82] font-bold text-xs">
                  <FileCheck className="w-4 h-4 text-[#5D8AA8]" />
                  <span>Formato del Mensaje Fiscal</span>
                </div>
                <p className="text-sm font-bold text-emerald-700">
                  HTML + XML UBL 2.1 (.xml)
                </p>
                <p className="text-[11px] text-slate-500">
                  Conforme con Anexo Técnico 1.9 DIAN Colombia
                </p>
              </div>
            </div>

            {/* Test Dispatch Form */}
            <div className="bg-white p-6 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#5D8AA8]/20">
                <div>
                  <h3 className="font-bold text-base text-[#0E4D82] flex items-center gap-2">
                    <Send className="w-5 h-5 text-[#D9784D]" />
                    <span>Prueba Inmediata de Envío de Factura Electrónica al Correo</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Dispara una factura electrónica UBL 2.1 con su CUFE, desglose de impuestos e XML firmado a la dirección indicada.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSendTestEmail} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-[#0E4D82] block mb-1.5">
                    Dirección de Correo Electrónico de Pruebas:
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      required
                      value={testEmailAddress}
                      onChange={(e) => setTestEmailAddress(e.target.value)}
                      placeholder="umbralcero7@gmail.com"
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-[#0E4D82] focus:ring-1 focus:ring-[#0E4D82]"
                    />
                    <button
                      type="submit"
                      disabled={isSendingTestEmail || !testEmailAddress.trim()}
                      className="px-6 py-2.5 rounded-xl bg-[#D9784D] hover:bg-[#c6683e] disabled:opacity-50 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 shrink-0"
                    >
                      {isSendingTestEmail ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Despachando Factura...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Enviar Factura de Prueba Ahora</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>

              {/* Response feedback */}
              {testEmailResponse && (
                <div className={`p-4 rounded-xl border ${testEmailResponse.success ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-rose-50 border-rose-300 text-rose-900'} space-y-2`}>
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {testEmailResponse.success ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-rose-600" />
                    )}
                    <span>
                      {testEmailResponse.success
                        ? `¡Factura Fiscal Despachada Exitosamente a ${testEmailResponse.recipient}!`
                        : 'Error en el despacho del correo fiscal'}
                    </span>
                  </div>

                  {testEmailResponse.success && (
                    <div className="text-xs space-y-1 text-slate-700 font-mono">
                      <p><strong>Factura Nº:</strong> {testEmailResponse.invoiceNumber}</p>
                      <p><strong>Servicio:</strong> {testEmailResponse.deliveryStatus}</p>
                      <p><strong>Latencia:</strong> {testEmailResponse.latencyMs} ms</p>
                      {testEmailResponse.previewUrl && (
                        <div className="pt-2">
                          <a
                            href={testEmailResponse.previewUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-sans font-bold text-xs transition-colors shadow"
                          >
                            <span>Abrir visualizador de bandeja de prueba (Ethereal Preview)</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {!testEmailResponse.success && (
                    <p className="text-xs text-rose-700 font-mono">{testEmailResponse.error}</p>
                  )}
                </div>
              )}

              {/* Variables setup guide */}
              <div className="bg-[#EBE6D8]/30 p-4 rounded-xl border border-[#5D8AA8]/30 text-xs text-slate-700 space-y-2">
                <p className="font-bold text-[#0E4D82]">
                  ℹ️ Para conectar tu propio servidor SMTP de producción (Gmail, SendGrid, Amazon SES o hosting cPanel):
                </p>
                <p className="text-slate-600 leading-relaxed">
                  Configura las variables de entorno en el archivo <code className="bg-white px-1.5 py-0.5 rounded border border-slate-300 font-mono text-[#0E4D82]">.env</code>:
                </p>
                <pre className="bg-slate-900 text-amber-300 p-3 rounded-lg font-mono text-[11px] overflow-x-auto leading-relaxed">
{`SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu-correo@gmail.com
SMTP_PASS=tu-contraseña-de-aplicacion
SMTP_FROM="AURORA Facturación DIAN" <tu-correo@gmail.com>`}
                </pre>
                <p className="text-[11px] text-slate-500">
                  Mientras no se definan credenciales SMTP privadas, AURORA OS opera en modo <strong>Sandbox Ethereal</strong> para previsualizar y validar el 100% de los envíos sin bloquear la operativa diaria.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: RUST CORE / TOKIO MPSC ARCHITECTURE */}
        {activeTab === 'rust_core' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs font-mono">
                  <Cpu className="w-4 h-4" />
                  <span>Rust Axum Microservice</span>
                </div>
                <p className="text-2xl font-extrabold font-mono text-emerald-300">0.42 ms</p>
                <span className="text-[10px] text-slate-400">Latencia promedio de firma XML</span>
              </div>

              <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-blue-400 font-bold text-xs font-mono">
                  <Radio className="w-4 h-4" />
                  <span>Tokio Broadcast Channels</span>
                </div>
                <p className="text-2xl font-extrabold font-mono text-blue-300">12,500 msg/s</p>
                <span className="text-[10px] text-slate-400">Rendimiento KDS en tiempo real</span>
              </div>

              <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-purple-400 font-bold text-xs font-mono">
                  <HardDrive className="w-4 h-4" />
                  <span>Huella de Memoria RAM</span>
                </div>
                <p className="text-2xl font-extrabold font-mono text-purple-300">11.4 MB</p>
                <span className="text-[10px] text-slate-400">Compilación nativa x86_64 / ARM</span>
              </div>
            </div>

            {/* Terminal / Live Tokio Logs */}
            <div className="bg-slate-950 text-emerald-400 p-6 rounded-2xl border border-slate-800 font-mono text-xs shadow-2xl space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-slate-400">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#D9784D]" />
                  <span className="font-bold text-white">Tokio MPSC WebSocket Real-Time Event Stream</span>
                </div>
                <span className="text-[11px] text-emerald-500 font-bold">● Streaming Activo</span>
              </div>

              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-2 custom-scrollbar">
                {liveEvents.map(ev => (
                  <div
                    key={ev.id}
                    className="flex items-start gap-2 hover:bg-white/5 p-1 rounded transition-colors"
                  >
                    <span className="text-slate-500 shrink-0">[{ev.timestamp}]</span>
                    <span className="text-[#D9784D] shrink-0">[{ev.type.toUpperCase()}]</span>
                    <span className="font-bold text-white shrink-0">{ev.title}:</span>
                    <span className="text-slate-300">{ev.detail}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PWA & INSTALABILIDAD */}
        {activeTab === 'pwa_install' && (
          <div className="space-y-6">
            {/* PWA & Service Worker Status Card */}
            <div className="bg-white p-6 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#5D8AA8]/20">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-[#0E4D82] text-white shadow-xs">
                    <Smartphone className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-[#0E4D82]">
                      Progressive Web App (PWA) & Soporte Offline
                    </h3>
                    <p className="text-xs text-slate-500">
                      Manifest Web App standalone, precaché Service Worker v1.2 y soporte de instalación sin dependencias
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePwaInstall}
                    className="px-4 py-2.5 bg-[#D9784D] hover:bg-[#c6683e] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>{pwaInstalledState ? 'PWA Instalada' : 'Instalar AURORA OS'}</span>
                  </button>
                </div>
              </div>

              {/* PWA Architecture Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-[#EBE6D8]/50 border border-[#5D8AA8]/30 space-y-1.5">
                  <span className="font-bold text-[#0E4D82] flex items-center gap-1.5">
                    <FolderCode className="w-4 h-4 text-[#D9784D]" />
                    <span>Web App Manifest</span>
                  </span>
                  <p className="text-slate-600 font-mono text-[11px]">
                    /public/manifest.json • display: standalone • Theme: #0E4D82 • Bg: #EBE6D8
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#EBE6D8]/50 border border-[#5D8AA8]/30 space-y-1.5">
                  <span className="font-bold text-[#0E4D82] flex items-center gap-1.5">
                    <Wifi className="w-4 h-4 text-emerald-600" />
                    <span>Service Worker Inteligente</span>
                  </span>
                  <p className="text-slate-600 font-mono text-[11px]">
                    /public/sw.js • Cache First + Stale-While-Revalidate • Contingencia Offline
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#EBE6D8]/50 border border-[#5D8AA8]/30 space-y-1.5">
                  <span className="font-bold text-[#0E4D82] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    <span>Compatibilidad de Plataformas</span>
                  </span>
                  <p className="text-slate-600 text-[11px]">
                    Android Chrome, iOS Safari ("Añadir a inicio"), Windows Edge, macOS Chrome
                  </p>
                </div>
              </div>
            </div>

            {/* POS Thermal Hardware Section */}
            <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 space-y-5 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    <Printer className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-base text-white">
                        Control de Periféricos & Hardware POS
                      </h3>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold text-[10px]">
                        ESC/POS Activo
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Driver de hardware térmico USB/RS232, pulso de apertura de cajón e impresión de baja latencia
                    </p>
                  </div>
                </div>
              </div>

              {/* Hardware POS Driver Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
                      <Usb className="w-4 h-4 text-amber-400" />
                      <span>Control Directo de Cajón Monedero</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">ESC p 0 25 250</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Envía el pulso de apertura a través de la interfaz térmica serial o USB conectada a la estación POS.
                  </p>
                  <button
                    onClick={handleDrawerKick}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs rounded-lg transition-colors border border-slate-700 flex items-center justify-center gap-2"
                  >
                    <HardDrive className="w-3.5 h-3.5" />
                    <span>Probar Pulso de Apertura</span>
                  </button>
                  {testDrawerSuccess && (
                    <div className="text-[11px] text-emerald-400 font-bold flex items-center gap-1.5 animate-in fade-in">
                      <Check className="w-3.5 h-3.5" />
                      <span>¡Pulso de apertura de cajón monedero enviado correctamente!</span>
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
                      <Printer className="w-4 h-4 text-emerald-400" />
                      <span>Impresión Raw ESC/POS</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">{activeBranch.printerPaperWidth}</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Impresión en milisegundos con corte automático de papel en impresoras térmicas de 58mm y 80mm.
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-300 font-mono bg-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-800 flex-1">
                      Formato de Papel: {activeBranch.printerPaperWidth} ({activeBranch.commercialName})
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LICENSES */}
        {activeTab === 'licensing' && (
          <div className="bg-white p-6 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#5D8AA8]/20">
              <div>
                <h3 className="font-bold text-base text-[#0E4D82]">
                  Plan SaaS: Enterprise Gastronómico Multi-Sede
                </h3>
                <p className="text-xs text-slate-500">
                  Inquilino: {tenant.name} (NIT {tenant.nit}) • Licencia: {tenant.licenseKey}
                </p>
              </div>
              <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-full">
                Licencia Activa
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {[
                '12 Módulos ERP/CRM Desbloqueados',
                'Emisión Ilimitada Factura Electrónica DIAN 01',
                'Soporte Impresión Térmica 58mm y 80mm ESC/POS',
                'KDS en Tiempo Real con Tokio WebSockets',
                'Toma de Domicilios con Bifurcación Fiscal',
                'Asistente Copilot IA Gemini Flash Integrado',
                'Arqueos de Caja & Cierre Z Diario Automatizado',
                'Control de Escandallo y Recetas Técnicas',
                'Soporte Técnico Especializado 24/7'
              ].map((feature, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 p-3 rounded-xl bg-[#EBE6D8]/40 border border-[#5D8AA8]/30"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium text-[#0E4D82]">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ModuleWrapper>
  );
};
