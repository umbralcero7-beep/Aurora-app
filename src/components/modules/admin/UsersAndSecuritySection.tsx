import React, { useState } from 'react';
import { useAurora } from '../../../context/AuroraContext';
import { User, UserRole, WhitelistRule, WhitelistRuleType } from '../../../types';
import {
  Users,
  ShieldCheck,
  ShieldAlert,
  UserPlus,
  KeyRound,
  Trash2,
  Edit3,
  Wifi,
  Monitor,
  Smartphone,
  Plus,
  QrCode,
  SmartphoneNfc,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lock,
  Unlock,
  Radio,
  Copy,
  Check,
  Shield,
  Clock,
  Eye,
  EyeOff
} from 'lucide-react';
import { sounds } from '../../../utils/audio';

const ROLE_CONFIG: Record<
  UserRole,
  { label: string; desc: string; badgeBg: string; badgeText: string; defaultPin: string }
> = {
  superadmin: {
    label: 'Super Administrador',
    desc: 'Control total de plataforma, multi-sucursal, facturación y licencias (Requiere 2FA)',
    badgeBg: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    badgeText: 'SuperAdmin',
    defaultPin: '8942'
  },
  admin: {
    label: 'Administrador de Sede',
    desc: 'Gestión de personal, carta fiscal, arqueos, reportes y configuración de seguridad',
    badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    badgeText: 'Administrador',
    defaultPin: '4321'
  },
  contador: {
    label: 'Contador / Auditor Fiscal & Costos',
    desc: 'Auditoría DIAN, informes Z, P&L, balance, gestión de inventarios, compras y costeo',
    badgeBg: 'bg-teal-100 text-teal-800 border-teal-200',
    badgeText: 'Contador / Auditor',
    defaultPin: '7788'
  },
  cajero: {
    label: 'Cajero Principal',
    desc: 'Operación POS, emisión de facturas electrónicas DIAN, arqueos y cierres X/Z',
    badgeBg: 'bg-amber-100 text-amber-800 border-amber-200',
    badgeText: 'Cajero',
    defaultPin: '2468'
  },
  mesero: {
    label: 'Mesero / Salón',
    desc: 'Toma rápida de comandas en mesa, bitácora de turnos y cuentas divididas',
    badgeBg: 'bg-sky-100 text-sky-800 border-sky-200',
    badgeText: 'Mesero',
    defaultPin: '1122'
  },
  cocinero: {
    label: 'Cocina / Chef (KDS)',
    desc: 'Pantalla de comandas KDS, tiempos de preparación y control de stock',
    badgeBg: 'bg-rose-100 text-rose-800 border-rose-200',
    badgeText: 'Cocina',
    defaultPin: '9988'
  },
  repartidor: {
    label: 'Repartidor / Motorizado',
    desc: 'Despacho de pedidos a domicilio, liquidación de entregas y control de ruta',
    badgeBg: 'bg-orange-100 text-orange-800 border-orange-200',
    badgeText: 'Repartidor',
    defaultPin: '5544'
  }
};

export const UsersAndSecuritySection: React.FC = () => {
  const {
    users,
    currentUser,
    saveUser,
    deleteUser,
    securityConfig,
    updateSecurityConfig,
    addWhitelistRule,
    updateWhitelistRule,
    deleteWhitelistRule,
    triggerLiveEvent
  } = useAurora();

  // Sub-navigation within Section 1
  const [subSection, setSubSection] = useState<'users_rbac' | 'whitelist' | 'two_factor'>('users_rbac');

  // User Modal State
  const [isUserModalOpen, setIsUserModalOpen] = useState<boolean>(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    username: string;
    role: UserRole;
    pin: string;
    email: string;
    phone: string;
    badgeCode: string;
    twoFactorEnabled: boolean;
    allowedIps: string;
    status: 'active' | 'inactive';
  }>({
    name: '',
    username: '',
    role: 'cajero',
    pin: '',
    email: '',
    phone: '',
    badgeCode: '',
    twoFactorEnabled: false,
    allowedIps: '',
    status: 'active'
  });
  const [showPin, setShowPin] = useState<boolean>(false);

  // Whitelist Rule Modal State
  const [isRuleModalOpen, setIsRuleModalOpen] = useState<boolean>(false);
  const [ruleFormData, setRuleFormData] = useState<{
    type: WhitelistRuleType;
    label: string;
    value: string;
    description: string;
  }>({
    type: 'wifi_ssid',
    label: '',
    value: '',
    description: ''
  });

  // 2FA TOTP QR Simulator Modal State
  const [is2FaModalOpen, setIs2FaModalOpen] = useState<boolean>(false);
  const [target2FaUser, setTarget2FaUser] = useState<User | null>(null);
  const [totpCodeInput, setTotpCodeInput] = useState<string>('');
  const [totpVerificationSuccess, setTotpVerificationSuccess] = useState<boolean>(false);
  const [copiedSecret, setCopiedSecret] = useState<boolean>(false);

  // User Deletion In-App Modal State
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  // Filter users
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Handle open user modal for creating
  const handleOpenCreateUser = () => {
    setEditingUserId(null);
    setFormData({
      name: '',
      username: '',
      role: 'cajero',
      pin: Math.floor(1000 + Math.random() * 9000).toString(),
      email: '',
      phone: '+57 300 ',
      badgeCode: `AUR-${Math.floor(100 + Math.random() * 900)}`,
      twoFactorEnabled: false,
      allowedIps: '192.168.1.100',
      status: 'active'
    });
    setShowPin(false);
    setIsUserModalOpen(true);
  };

  // Handle open user modal for editing
  const handleOpenEditUser = (user: User) => {
    setEditingUserId(user.id);
    setFormData({
      name: user.name,
      username: user.username,
      role: user.role,
      pin: user.pin,
      email: user.email || '',
      phone: user.phone || '',
      badgeCode: user.badgeCode || '',
      twoFactorEnabled: !!user.twoFactorEnabled,
      allowedIps: (user.allowedIps || []).join(', '),
      status: user.status || 'active'
    });
    setShowPin(false);
    setIsUserModalOpen(true);
  };

  // Submit User form
  const handleSaveUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.username.trim() || !formData.pin.trim()) {
      alert('Por favor completa el nombre, usuario y clave PIN.');
      return;
    }

    const allowedIpsArray = formData.allowedIps
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    saveUser({
      id: editingUserId || undefined,
      name: formData.name.trim(),
      username: formData.username.trim().toLowerCase(),
      role: formData.role,
      pin: formData.pin.trim(),
      email: formData.email.trim() || `${formData.username.trim().toLowerCase()}@auroragastro.co`,
      phone: formData.phone.trim(),
      badgeCode: formData.badgeCode.trim(),
      twoFactorEnabled: formData.twoFactorEnabled,
      twoFactorMethod: formData.twoFactorEnabled ? 'totp' : undefined,
      allowedIps: allowedIpsArray,
      status: formData.status
    });

    setIsUserModalOpen(false);
  };

  // Toggle user 2FA directly
  const handleToggleUser2Fa = (user: User) => {
    const nextVal = !user.twoFactorEnabled;
    if (nextVal) {
      // Open 2FA setup modal
      setTarget2FaUser(user);
      setTotpCodeInput('');
      setTotpVerificationSuccess(false);
      setIs2FaModalOpen(true);
    } else {
      saveUser({
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
        pin: user.pin,
        twoFactorEnabled: false
      });
      triggerLiveEvent('2FA Desactivado', `Verificación en dos pasos desactivada para ${user.name}`, 'pos');
    }
  };

  // Submit Whitelist Rule
  const handleCreateRuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleFormData.label.trim() || !ruleFormData.value.trim()) {
      alert('Por favor indica un nombre y el valor de la regla.');
      return;
    }

    addWhitelistRule({
      type: ruleFormData.type,
      label: ruleFormData.label.trim(),
      value: ruleFormData.value.trim(),
      description: ruleFormData.description.trim(),
      isActive: true
    });

    setRuleFormData({
      type: 'wifi_ssid',
      label: '',
      value: '',
      description: ''
    });
    setIsRuleModalOpen(false);
  };

  // Complete 2FA setup in modal
  const handleVerify2FaCode = () => {
    if (totpCodeInput.length === 6) {
      setTotpVerificationSuccess(true);
      sounds.playCashDrawerSuccess();
      if (target2FaUser) {
        saveUser({
          id: target2FaUser.id,
          name: target2FaUser.name,
          username: target2FaUser.username,
          role: target2FaUser.role,
          pin: target2FaUser.pin,
          twoFactorEnabled: true,
          twoFactorMethod: 'totp',
          twoFactorSecret: 'AURORA-SEC-7729-GASTRO'
        });
      }
      setTimeout(() => {
        setIs2FaModalOpen(false);
        setTotpVerificationSuccess(false);
      }, 1400);
    } else {
      alert('Por favor ingresa un código de 6 dígitos.');
    }
  };

  // Filtered users
  const filteredUsers = users.filter(u => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesQuery =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.badgeCode && u.badgeCode.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesRole && matchesQuery;
  });

  const adminUsers = users.filter(u => u.role === 'admin' || u.role === 'superadmin');
  const adminsWith2Fa = adminUsers.filter(u => u.twoFactorEnabled);

  return (
    <div id="users-and-security-section" className="space-y-6">
      {/* Sub-Tabs: Fricción Cero Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-[#5D8AA8]/25 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            id="subtab-users-rbac"
            type="button"
            onClick={() => setSubSection('users_rbac')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              subSection === 'users_rbac'
                ? 'bg-[#0E4D82] text-white shadow-xs'
                : 'text-[#0E4D82]/80 hover:bg-[#EBE6D8]/50 hover:text-[#0E4D82]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Usuarios y Roles</span>
            <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 text-white font-bold">
              {users.length}
            </span>
          </button>

          <button
            id="subtab-whitelist"
            type="button"
            onClick={() => setSubSection('whitelist')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              subSection === 'whitelist'
                ? 'bg-[#0E4D82] text-white shadow-xs'
                : 'text-[#0E4D82]/80 hover:bg-[#EBE6D8]/50 hover:text-[#0E4D82]'
            }`}
          >
            <Wifi className="w-4 h-4" />
            <span>Lista Blanca & Red Local</span>
            <span
              className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                securityConfig.whitelistEnabled ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-700'
              }`}
            >
              {securityConfig.whitelistRules.filter(r => r.isActive).length} Activas
            </span>
          </button>

          <button
            id="subtab-two-factor"
            type="button"
            onClick={() => setSubSection('two_factor')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              subSection === 'two_factor'
                ? 'bg-[#0E4D82] text-white shadow-xs'
                : 'text-[#0E4D82]/80 hover:bg-[#EBE6D8]/50 hover:text-[#0E4D82]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verificación 2FA</span>
            <span
              className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                securityConfig.require2FaForAdmins ? 'bg-[#D9784D] text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {adminsWith2Fa.length}/{adminUsers.length} Admins
            </span>
          </button>
        </div>

        {subSection === 'users_rbac' && (
          <button
            id="btn-create-user"
            type="button"
            onClick={handleOpenCreateUser}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D9784D] hover:bg-[#c2653b] text-white text-xs font-bold shadow-xs transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>Nuevo Usuario</span>
          </button>
        )}

        {subSection === 'whitelist' && (
          <button
            id="btn-add-whitelist-rule"
            type="button"
            onClick={() => setIsRuleModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0E4D82] hover:bg-[#0b3c66] text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Regla de Red</span>
          </button>
        )}
      </div>

      {/* ---------------------------------------------------- */}
      {/* 1. USUARIOS Y ROLES (CRUD + 4 ROLES SOLICITADOS)     */}
      {/* ---------------------------------------------------- */}
      {subSection === 'users_rbac' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#5D8AA8]/25 shadow-xs">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <input
                id="search-users-input"
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre, usuario o carnet..."
                className="px-3.5 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] w-full sm:w-64 bg-[#EBE6D8]/20"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              <span className="text-[11px] font-bold text-[#0E4D82]/70 mr-1 shrink-0">Rol:</span>
              {(['all', 'admin', 'contador', 'cajero', 'mesero', 'cocinero', 'repartidor'] as const).map(roleKey => (
                <button
                  key={roleKey}
                  type="button"
                  onClick={() => setRoleFilter(roleKey)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                    roleFilter === roleKey
                      ? 'bg-[#0E4D82] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {roleKey === 'all'
                    ? 'Todos'
                    : roleKey === 'contador'
                    ? 'Contador / Auditor'
                    : roleKey === 'cocinero'
                    ? 'Cocina'
                    : roleKey === 'repartidor'
                    ? 'Repartidor'
                    : roleKey === 'admin'
                    ? 'Administrador'
                    : roleKey === 'cajero'
                    ? 'Cajero'
                    : roleKey === 'mesero'
                    ? 'Mesero'
                    : roleKey}
                </button>
              ))}
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-2xl border border-[#5D8AA8]/25 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0E4D82]/5 border-b border-[#5D8AA8]/20 text-[11px] uppercase tracking-wider text-[#0E4D82] font-black">
                    <th className="py-3.5 px-4">Colaborador / Usuario</th>
                    <th className="py-3.5 px-4">Rol Operativo</th>
                    <th className="py-3.5 px-4">PIN Acceso</th>
                    <th className="py-3.5 px-4">Verificación 2FA</th>
                    <th className="py-3.5 px-4">Red / IPs Permitidas</th>
                    <th className="py-3.5 px-4">Estado</th>
                    <th className="py-3.5 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5D8AA8]/15 text-xs text-[#0E4D82]">
                  {filteredUsers.map(user => {
                    const roleMeta = ROLE_CONFIG[user.role as keyof typeof ROLE_CONFIG] || {
                      label: user.roleLabel,
                      badgeBg: 'bg-slate-100 text-slate-800 border-slate-200',
                      badgeText: user.role
                    };
                    const isAdmin = user.role === 'admin' || user.role === 'superadmin';

                    return (
                      <tr key={user.id} className="hover:bg-[#EBE6D8]/25 transition-colors">
                        {/* Name & Avatar */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={user.avatar}
                              alt={user.name}
                              className="w-9 h-9 rounded-full object-cover border border-[#5D8AA8]/30 shadow-xs"
                            />
                            <div>
                              <div className="font-bold text-[#0E4D82] flex items-center gap-1.5">
                                <span>{user.name}</span>
                                {user.id === currentUser?.id && (
                                  <span className="text-[10px] bg-[#5D8AA8]/20 text-[#0E4D82] px-1.5 py-0.2 rounded-md font-semibold">
                                    Tú
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-[#0E4D82]/60 font-mono">
                                @{user.username} {user.badgeCode && `• ID: ${user.badgeCode}`}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Role */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${roleMeta.badgeBg}`}
                          >
                            {roleMeta.badgeText}
                          </span>
                        </td>

                        {/* PIN */}
                        <td className="py-3 px-4">
                          <div className="inline-flex items-center gap-1.5 font-mono font-bold bg-[#EBE6D8]/40 px-2.5 py-1 rounded-lg border border-[#5D8AA8]/20">
                            <KeyRound className="w-3.5 h-3.5 text-[#5D8AA8]" />
                            <span>••••</span>
                          </div>
                        </td>

                        {/* 2FA Toggle for Admins */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button
                              id={`toggle-2fa-${user.id}`}
                              type="button"
                              onClick={() => handleToggleUser2Fa(user)}
                              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                user.twoFactorEnabled ? 'bg-emerald-500' : 'bg-slate-300'
                              }`}
                              title={isAdmin ? 'Activar/Desactivar 2FA' : '2FA opcional para este rol'}
                            >
                              <span
                                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                  user.twoFactorEnabled ? 'translate-x-4' : 'translate-x-0'
                                }`}
                              />
                            </button>
                            <span className="text-[11px] font-semibold text-[#0E4D82]/80">
                              {user.twoFactorEnabled ? (
                                <span className="text-emerald-700 font-bold flex items-center gap-1">
                                  <ShieldCheck className="w-3.5 h-3.5" /> Activo (TOTP)
                                </span>
                              ) : (
                                <span className="text-slate-400">Inactivo</span>
                              )}
                            </span>
                          </div>
                        </td>

                        {/* Allowed IPs / Whitelist */}
                        <td className="py-3 px-4">
                          {user.allowedIps && user.allowedIps.length > 0 ? (
                            <div className="flex items-center gap-1 flex-wrap">
                              {user.allowedIps.map((ip, i) => (
                                <span
                                  key={i}
                                  className="text-[10px] font-mono bg-[#EBE6D8]/60 text-[#0E4D82] px-1.5 py-0.5 rounded border border-[#5D8AA8]/20"
                                >
                                  {ip}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">Cualquier red autorizada</span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              user.status !== 'inactive'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                user.status !== 'inactive' ? 'bg-emerald-500' : 'bg-rose-500'
                              }`}
                            />
                            {user.status !== 'inactive' ? 'Activo' : 'Suspendido'}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              id={`btn-edit-user-${user.id}`}
                              type="button"
                              onClick={() => handleOpenEditUser(user)}
                              className="p-1.5 rounded-lg text-[#0E4D82] hover:bg-[#0E4D82]/10 transition-colors"
                              title="Editar usuario"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            {user.id === currentUser?.id ? (
                              <span
                                className="text-[10px] text-slate-400 font-semibold px-2 py-0.5 rounded bg-slate-100"
                                title="Tu sesión está activa"
                              >
                                Activo
                              </span>
                            ) : users.length <= 1 ? (
                              <span
                                className="text-[10px] text-slate-400 font-semibold px-2 py-0.5 rounded bg-slate-100"
                                title="Debe existir al menos un usuario"
                              >
                                Único
                              </span>
                            ) : (
                              <button
                                id={`btn-delete-user-${user.id}`}
                                type="button"
                                onClick={() => setUserToDelete(user)}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                                title={`Eliminar usuario ${user.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 2. LISTA BLANCA (WI-FI LOCAL, IPS & DISPOSITIVOS)    */}
      {/* ---------------------------------------------------- */}
      {subSection === 'whitelist' && (
        <div className="space-y-6">
          {/* Active Network Status Banner */}
          <div className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/30 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                  securityConfig.whitelistEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}
              >
                <Wifi className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black text-[#0E4D82]">
                    Restricción por Lista Blanca (Firewall Local)
                  </h3>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      securityConfig.whitelistEnabled
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {securityConfig.whitelistEnabled ? 'Modo Estricto Activo' : 'Filtro Desactivado'}
                  </span>
                </div>
                <p className="text-xs text-[#0E4D82]/70 mt-0.5">
                  Solo los dispositivos conectados a las redes Wi-Fi empresariales o IPs locales autorizadas pueden
                  iniciar sesión y operar comandas o cobros.
                </p>
                <div className="flex items-center gap-4 mt-2 text-[11px] font-mono text-[#0E4D82]/80">
                  <span>SSID Detectado: <strong>{securityConfig.currentWifiSsid}</strong></span>
                  <span>IP Pública Actual: <strong>{securityConfig.currentPublicIp}</strong></span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 self-end md:self-center">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <span className="text-xs font-bold text-[#0E4D82]">Bloqueo Estricto:</span>
                <input
                  id="toggle-whitelist-enabled"
                  type="checkbox"
                  checked={securityConfig.whitelistEnabled}
                  onChange={e => updateSecurityConfig({ whitelistEnabled: e.target.checked })}
                  className="w-4 h-4 text-[#0E4D82] rounded focus:ring-[#0E4D82]"
                />
              </label>
            </div>
          </div>

          {/* Rules Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {securityConfig.whitelistRules.map(rule => {
              const RuleIcon =
                rule.type === 'wifi_ssid'
                  ? Wifi
                  : rule.type === 'ip_address'
                  ? Monitor
                  : Smartphone;

              return (
                <div
                  key={rule.id}
                  className={`p-4 rounded-2xl border transition-all bg-white ${
                    rule.isActive
                      ? 'border-[#5D8AA8]/30 shadow-xs'
                      : 'border-slate-200 opacity-60 bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-[#EBE6D8]/60 text-[#0E4D82] flex items-center justify-center">
                        <RuleIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#5D8AA8]">
                          {rule.type === 'wifi_ssid'
                            ? 'Red Wi-Fi Local'
                            : rule.type === 'ip_address'
                            ? 'Dirección IP / Subred'
                            : 'Hardware Autorizado'}
                        </span>
                        <h4 className="text-xs font-black text-[#0E4D82] leading-tight">{rule.label}</h4>
                      </div>
                    </div>

                    <button
                      id={`btn-delete-rule-${rule.id}`}
                      type="button"
                      onClick={() => deleteWhitelistRule(rule.id)}
                      className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Eliminar regla"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="p-2 bg-[#EBE6D8]/30 rounded-xl border border-[#5D8AA8]/20 my-2">
                    <div className="text-[11px] font-mono font-bold text-[#0E4D82] break-all">{rule.value}</div>
                    {rule.description && (
                      <p className="text-[10px] text-[#0E4D82]/70 mt-0.5">{rule.description}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 text-[11px]">
                    <span className="text-slate-500 text-[10px]">Agregada: {rule.addedAt}</span>
                    <button
                      id={`toggle-rule-status-${rule.id}`}
                      type="button"
                      onClick={() => updateWhitelistRule(rule.id, { isActive: !rule.isActive })}
                      className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] transition-colors ${
                        rule.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {rule.isActive ? 'Habilitada' : 'Pausada'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 3. VERIFICACIÓN EN DOS PASOS (2FA ADMINISTRATIVA)    */}
      {/* ---------------------------------------------------- */}
      {subSection === 'two_factor' && (
        <div className="space-y-6">
          {/* Master 2FA Policy Switch */}
          <div className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/30 shadow-xs">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#D9784D]/10 text-[#D9784D] flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-[#0E4D82]">
                    Política Global de Verificación en Dos Pasos (2FA)
                  </h3>
                  <p className="text-xs text-[#0E4D82]/70 mt-0.5 max-w-2xl">
                    Protege el acceso a configuraciones críticas de impuestos DIAN, eliminación de registros contables
                    y anulación de órdenes mediante códigos TOTP temporales (Google Authenticator, Microsoft Authenticator o Authy).
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-[#0E4D82]">Exigir 2FA Obligatorio para Admins:</span>
                <button
                  id="toggle-master-2fa"
                  type="button"
                  onClick={() =>
                    updateSecurityConfig({ require2FaForAdmins: !securityConfig.require2FaForAdmins })
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    securityConfig.require2FaForAdmins ? 'bg-[#D9784D]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      securityConfig.require2FaForAdmins ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Admin Accounts 2FA Status Table */}
          <div className="bg-white rounded-2xl border border-[#5D8AA8]/25 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 bg-[#0E4D82]/5 border-b border-[#5D8AA8]/20 flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#0E4D82]">
                Estado 2FA en Cuentas Administrativas
              </h4>
              <span className="text-xs text-[#0E4D82]/70">
                {adminsWith2Fa.length} de {adminUsers.length} administradores protegidos
              </span>
            </div>

            <div className="divide-y divide-[#5D8AA8]/15">
              {adminUsers.map(admin => (
                <div key={admin.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={admin.avatar}
                      alt={admin.name}
                      className="w-10 h-10 rounded-full object-cover border border-[#5D8AA8]/30"
                    />
                    <div>
                      <div className="font-bold text-xs text-[#0E4D82] flex items-center gap-2">
                        <span>{admin.name}</span>
                        <span className="text-[10px] font-mono text-[#5D8AA8]">@{admin.username}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {admin.roleLabel}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#0E4D82]/60 mt-0.5">
                        Correo: {admin.email || 'No asignado'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {admin.twoFactorEnabled ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        2FA Activo (App Autenticadora)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        Sin 2FA (Vulnerable)
                      </span>
                    )}

                    <button
                      id={`btn-configure-2fa-${admin.id}`}
                      type="button"
                      onClick={() => handleToggleUser2Fa(admin)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        admin.twoFactorEnabled
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          : 'bg-[#D9784D] hover:bg-[#c2653b] text-white shadow-xs'
                      }`}
                    >
                      {admin.twoFactorEnabled ? 'Desactivar 2FA' : 'Vincular Llave 2FA'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL: CREAR / EDITAR USUARIO (ROLES, PIN & DATOS)   */}
      {/* ---------------------------------------------------- */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-[#5D8AA8]/30 shadow-2xl max-w-lg w-full overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-[#EBE6D8]" />
                <h3 className="text-sm font-black tracking-tight">
                  {editingUserId ? 'Editar Usuario Operativo' : 'Registrar Nuevo Usuario'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsUserModalOpen(false)}
                className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveUserSubmit} className="p-6 space-y-4">
              {/* Name & Username */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Nombre Completo *</label>
                  <input
                    id="user-form-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej. Andrés Restrepo"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Usuario de Acceso *</label>
                  <input
                    id="user-form-username"
                    type="text"
                    required
                    value={formData.username}
                    onChange={e => setFormData({ ...formData, username: e.target.value })}
                    placeholder="Ej. andres.pos"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] font-mono"
                  />
                </div>
              </div>

              {/* Role Selection (Administrador, Cajero, Mesero, Cocina) */}
              <div>
                <label className="block text-xs font-bold text-[#0E4D82] mb-1">
                  Rol Operativo Asignado *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(['admin', 'contador', 'cajero', 'mesero', 'cocinero', 'repartidor'] as const).map(roleKey => {
                    const meta = ROLE_CONFIG[roleKey];
                    const isSelected = formData.role === roleKey;
                    return (
                      <button
                        key={roleKey}
                        type="button"
                        onClick={() => setFormData({ ...formData, role: roleKey })}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          isSelected
                            ? 'border-[#0E4D82] bg-[#0E4D82]/5 ring-1 ring-[#0E4D82]'
                            : 'border-slate-200 hover:border-[#5D8AA8]/50 bg-white'
                        }`}
                      >
                        <div className="font-black text-xs text-[#0E4D82] flex items-center justify-between">
                          <span>{meta.badgeText}</span>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#0E4D82]" />}
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{meta.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* PIN Code & Carnet */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">PIN Numérico (4 Dígitos) *</label>
                  <div className="relative">
                    <input
                      id="user-form-pin"
                      type={showPin ? 'text' : 'password'}
                      required
                      maxLength={6}
                      value={formData.pin}
                      onChange={e => setFormData({ ...formData, pin: e.target.value.replace(/\D/g, '') })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] font-mono tracking-widest"
                      placeholder="••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin(!showPin)}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-[#0E4D82]"
                    >
                      {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Carnet / Código ID</label>
                  <input
                    id="user-form-badge"
                    type="text"
                    value={formData.badgeCode}
                    onChange={e => setFormData({ ...formData, badgeCode: e.target.value })}
                    placeholder="AUR-104"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] font-mono uppercase"
                  />
                </div>
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Correo Electrónico</label>
                  <input
                    id="user-form-email"
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    placeholder="colaborador@auroragastro.co"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Teléfono / WhatsApp</label>
                  <input
                    id="user-form-phone"
                    type="text"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+57 300 123 4567"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                  />
                </div>
              </div>

              {/* 2FA Checkbox for Administrative Role */}
              <div className="p-3 bg-[#EBE6D8]/30 rounded-2xl border border-[#5D8AA8]/20 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#0E4D82] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#D9784D]" />
                    <span>Verificación en Dos Pasos (2FA TOTP)</span>
                  </div>
                  <p className="text-[10px] text-[#0E4D82]/70 mt-0.5">
                    Obligatorio para roles administrativos al autorizar descuentos o anular comandas.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    id="user-form-2fa"
                    type="checkbox"
                    checked={formData.twoFactorEnabled}
                    onChange={e => setFormData({ ...formData, twoFactorEnabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
              </div>

              {/* Whitelist IPs for this user */}
              <div>
                <label className="block text-xs font-bold text-[#0E4D82] mb-1">
                  IPs Locales Exclusivas (Separadas por comas, opcional)
                </label>
                <input
                  id="user-form-ips"
                  type="text"
                  value={formData.allowedIps}
                  onChange={e => setFormData({ ...formData, allowedIps: e.target.value })}
                  placeholder="192.168.1.100, 192.168.1.101"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] font-mono"
                />
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#5D8AA8]/20">
                <button
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-[#0E4D82] hover:bg-[#EBE6D8]/50 rounded-xl transition-colors"
                >
                  Cancelar
                </button>
                <button
                  id="btn-submit-user"
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-[#0E4D82] hover:bg-[#0b3c66] text-white rounded-xl shadow-xs transition-colors"
                >
                  {editingUserId ? 'Guardar Cambios' : 'Registrar Colaborador'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL: AGREGAR REGLA DE LISTA BLANCA (FIREWALL)      */}
      {/* ---------------------------------------------------- */}
      {isRuleModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#5D8AA8]/30 shadow-2xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wifi className="w-5 h-5 text-[#EBE6D8]" />
                <h3 className="text-sm font-black">Autorizar Red o Dispositivo</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsRuleModalOpen(false)}
                className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateRuleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0E4D82] mb-1">Tipo de Regla *</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { type: 'wifi_ssid', label: 'Wi-Fi SSID', icon: Wifi },
                    { type: 'ip_address', label: 'Dirección IP', icon: Monitor },
                    { type: 'device_id', label: 'ID Dispositivo', icon: Smartphone }
                  ].map(item => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => setRuleFormData({ ...ruleFormData, type: item.type as WhitelistRuleType })}
                      className={`p-2 rounded-xl border text-center transition-all ${
                        ruleFormData.type === item.type
                          ? 'border-[#0E4D82] bg-[#0E4D82]/5 ring-1 ring-[#0E4D82]'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <item.icon className="w-4 h-4 mx-auto text-[#0E4D82] mb-1" />
                      <span className="text-[11px] font-bold text-[#0E4D82]">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0E4D82] mb-1">Nombre o Etiqueta *</label>
                <input
                  id="rule-label-input"
                  type="text"
                  required
                  value={ruleFormData.label}
                  onChange={e => setRuleFormData({ ...ruleFormData, label: e.target.value })}
                  placeholder="Ej. Wi-Fi Terraza 5GHz o Terminal Sunmi Caja"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0E4D82] mb-1">Valor de la Regla *</label>
                <input
                  id="rule-value-input"
                  type="text"
                  required
                  value={ruleFormData.value}
                  onChange={e => setRuleFormData({ ...ruleFormData, value: e.target.value })}
                  placeholder={
                    ruleFormData.type === 'wifi_ssid'
                      ? 'Nombre exacto de red (Ej. Aurora_5G)'
                      : ruleFormData.type === 'ip_address'
                      ? '192.168.1.100 o 192.168.1.0/24'
                      : 'SUNMI-T2-DEV-001'
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0E4D82] mb-1">Descripción (Opcional)</label>
                <input
                  id="rule-desc-input"
                  type="text"
                  value={ruleFormData.description}
                  onChange={e => setRuleFormData({ ...ruleFormData, description: e.target.value })}
                  placeholder="Uso exclusivo para mesas de la zona norte"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#5D8AA8]/20">
                <button
                  type="button"
                  onClick={() => setIsRuleModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-[#0E4D82] hover:bg-[#EBE6D8]/50 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  id="btn-submit-rule"
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-[#0E4D82] hover:bg-[#0b3c66] text-white rounded-xl shadow-xs"
                >
                  Guardar Regla
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL: CONFIGURACIÓN Y SIMULACIÓN 2FA QR TOTP        */}
      {/* ---------------------------------------------------- */}
      {is2FaModalOpen && target2FaUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#5D8AA8]/30 shadow-2xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#EBE6D8]" />
                <h3 className="text-sm font-black">Configurar 2FA para {target2FaUser.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setIs2FaModalOpen(false)}
                className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-[#0E4D82]/80 leading-relaxed">
                Escanea el código QR con cualquier aplicación de autenticación TOTP como Google Authenticator o Authy:
              </p>

              {/* QR Code Canvas Mockup */}
              <div className="p-4 bg-[#EBE6D8]/40 rounded-2xl border border-[#5D8AA8]/25 flex flex-col items-center justify-center">
                <div className="w-40 h-40 bg-white p-3 rounded-2xl border border-[#5D8AA8]/30 flex flex-col items-center justify-center shadow-inner relative group">
                  <QrCode className="w-32 h-32 text-[#0E4D82]" />
                  <div className="absolute inset-0 bg-[#0E4D82]/90 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-[11px] font-bold p-3 text-center">
                    TOTP: aurora-os.co/{target2FaUser.username}
                  </div>
                </div>
                <span className="text-[10px] text-slate-500 mt-2 font-mono">
                  AURORA-TOTP-SEC-7729-GASTRO
                </span>
              </div>

              {/* Secret Key with Copy */}
              <div>
                <label className="block text-[11px] font-bold text-[#0E4D82] mb-1">
                  O introduce esta clave secreta manualmente:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value="AURORA-SEC-7729-GASTRO"
                    className="w-full px-3 py-1.5 text-xs font-mono rounded-xl bg-slate-100 border border-slate-300 text-[#0E4D82]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText('AURORA-SEC-7729-GASTRO');
                      setCopiedSecret(true);
                      setTimeout(() => setCopiedSecret(false), 2000);
                    }}
                    className="p-2 rounded-xl bg-[#0E4D82]/10 hover:bg-[#0E4D82]/20 text-[#0E4D82] transition-colors"
                  >
                    {copiedSecret ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Code Verification Input */}
              <div>
                <label className="block text-xs font-bold text-[#0E4D82] mb-1">
                  Código de 6 dígitos generado por tu app:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="totp-code-input"
                    type="text"
                    maxLength={6}
                    value={totpCodeInput}
                    onChange={e => setTotpCodeInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#5D8AA8]/40 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] font-mono tracking-widest text-center font-bold"
                  />
                  <button
                    id="btn-verify-totp"
                    type="button"
                    onClick={handleVerify2FaCode}
                    className="px-5 py-2.5 bg-[#0E4D82] hover:bg-[#0b3c66] text-white text-xs font-bold rounded-xl shrink-0 shadow-xs transition-colors"
                  >
                    {totpVerificationSuccess ? '¡Verificado!' : 'Verificar'}
                  </button>
                </div>
              </div>

              {totpVerificationSuccess && (
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>¡Llave 2FA vinculada correctamente para {target2FaUser.name}!</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* In-App Confirmation Modal: Delete User */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-red-200 w-full max-w-md p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-['Outfit'] font-bold text-base text-slate-900">
                  ¿Eliminar cuenta de usuario?
                </h3>
                <p className="text-xs text-slate-500">
                  Esta acción revocará todo acceso a Aurora POS
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3">
              <img
                src={userToDelete.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={userToDelete.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-slate-300 shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-sm text-slate-900 truncate">
                    {userToDelete.name}
                  </p>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-red-100 text-red-700 rounded-full uppercase">
                    {userToDelete.role}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Alias: <strong>@{userToDelete.username}</strong>
                </p>
                <p className="text-[11px] text-slate-400">
                  PIN: <span className="font-mono font-bold text-slate-700">{userToDelete.pin}</span> • {userToDelete.permissions?.length || 0} módulos autorizados
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              ¿Estás seguro de que deseas eliminar la cuenta de <strong>{userToDelete.name}</strong>? Se desvinculará de la plantilla y no podrá volver a ingresar al sistema.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancelar
              </button>
              <button
                id="btn-confirm-delete-user-admin"
                type="button"
                onClick={() => {
                  deleteUser(userToDelete.id);
                  setUserToDelete(null);
                  sounds.playSuccess();
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar Cuenta Definitivamente</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
