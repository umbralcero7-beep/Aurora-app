import React, { useState } from 'react';
import { useAurora } from '../../../context/AuroraContext';
import { EmailRecipient } from '../../../types';
import {
  Mail,
  Send,
  BellRing,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  Edit3,
  FileSpreadsheet,
  Receipt,
  RotateCcw,
  Sparkles,
  ShieldAlert,
  Inbox,
  UserCheck
} from 'lucide-react';
import { sounds } from '../../../utils/audio';

export const EmailReportsSection: React.FC = () => {
  const {
    emailReportsConfig,
    updateEmailReportsConfig,
    addEmailRecipient,
    updateEmailRecipient,
    deleteEmailRecipient,
    sendTestEmailReport,
    activeBranch,
    tenant,
    zReports,
    inventory
  } = useAurora();

  // Recipient Modal State
  const [isRecipientModalOpen, setIsRecipientModalOpen] = useState<boolean>(false);
  const [editingRecipientId, setEditingRecipientId] = useState<string | null>(null);
  const [recipientFormData, setRecipientFormData] = useState<{
    name: string;
    email: string;
    role: 'dueño' | 'contador' | 'gerente' | 'auditor';
    isActive: boolean;
  }>({
    name: '',
    email: '',
    role: 'dueño',
    isActive: true
  });

  // Test Email Simulation State
  const [isTestEmailModalOpen, setIsTestEmailModalOpen] = useState<boolean>(false);
  const [selectedReportToTest, setSelectedReportToTest] = useState<
    'cierre_z' | 'arqueo_caja' | 'stock_minimo' | 'anulaciones'
  >('cierre_z');
  const [isSendingTest, setIsSendingTest] = useState<boolean>(false);
  const [testSentMessage, setTestSentMessage] = useState<string | null>(null);

  // Open Create Recipient Modal
  const handleOpenCreateRecipient = () => {
    setEditingRecipientId(null);
    setRecipientFormData({
      name: '',
      email: '',
      role: 'dueño',
      isActive: true
    });
    setIsRecipientModalOpen(true);
  };

  // Open Edit Recipient Modal
  const handleOpenEditRecipient = (rec: EmailRecipient) => {
    setEditingRecipientId(rec.id);
    setRecipientFormData({
      name: rec.name,
      email: rec.email,
      role: rec.role,
      isActive: rec.isActive
    });
    setIsRecipientModalOpen(true);
  };

  // Submit Recipient Form
  const handleSaveRecipientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientFormData.name.trim() || !recipientFormData.email.trim()) {
      alert('Por favor ingresa un nombre y un correo electrónico válido.');
      return;
    }

    if (editingRecipientId) {
      updateEmailRecipient(editingRecipientId, {
        name: recipientFormData.name.trim(),
        email: recipientFormData.email.trim().toLowerCase(),
        role: recipientFormData.role,
        isActive: recipientFormData.isActive
      });
    } else {
      addEmailRecipient({
        name: recipientFormData.name.trim(),
        email: recipientFormData.email.trim().toLowerCase(),
        role: recipientFormData.role,
        isActive: recipientFormData.isActive,
        notifyOnDailyZ: true,
        notifyOnCashDiscrepancy: true,
        notifyOnLowStock: true,
        notifyOnOrderVoid: true
      });
    }

    setIsRecipientModalOpen(false);
  };

  // Trigger real simulated test report transmission
  const handleExecuteSendTest = async () => {
    setIsSendingTest(true);
    setTestSentMessage(null);

    const labels: Record<string, string> = {
      cierre_z: 'Cierre Fiscal Diario Z',
      arqueo_caja: 'Arqueo y Cuadre de Caja',
      stock_minimo: 'Alerta Crítica de Stock Mínimo',
      anulaciones: 'Auditoría de Anulaciones y Devoluciones'
    };

    const res = await sendTestEmailReport(labels[selectedReportToTest]);
    setIsSendingTest(false);
    setTestSentMessage(res.message);
  };

  const lowStockCount = inventory.filter(i => i.currentStock <= i.minStock).length;
  const activeRecipients = emailReportsConfig.recipients.filter(r => r.isActive);

  return (
    <div id="email-reports-section" className="space-y-6">
      {/* Top Banner: Overview and Test Action */}
      <div className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/30 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#0E4D82]/10 text-[#0E4D82] flex items-center justify-center">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-[#0E4D82]">
                Reportes Automáticos por Correo & Alertas Fiscales
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase">
                Servidor SMTP Activo
              </span>
            </div>
            <p className="text-xs text-[#0E4D82]/70 mt-0.5 max-w-2xl">
              Despacho automatizado en PDF y Excel de Cierres Z, arqueos de caja contables y alertas en tiempo real de
              anulaciones de órdenes y stock bajo para el dueño y equipo contable.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-center">
          <button
            id="btn-open-test-email"
            type="button"
            onClick={() => {
              setTestSentMessage(null);
              setIsTestEmailModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D9784D] hover:bg-[#c2653b] text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>Probar Transmisión de Reporte</span>
          </button>
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* 1. CORREOS ELECTRÓNICOS RECEPTORES (DUEÑO / CONTADOR) */}
      {/* ---------------------------------------------------- */}
      <div className="bg-white rounded-2xl border border-[#5D8AA8]/25 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-[#0E4D82]/5 border-b border-[#5D8AA8]/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Inbox className="w-4 h-4 text-[#0E4D82]" />
            <h4 className="text-xs font-black uppercase tracking-wider text-[#0E4D82]">
              Correos Receptores Configurados (Dueño / Contador / Gerencia)
            </h4>
          </div>
          <button
            id="btn-add-recipient"
            type="button"
            onClick={handleOpenCreateRecipient}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0E4D82] hover:bg-[#0b3c66] text-white text-xs font-bold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar Destinatario</span>
          </button>
        </div>

        <div className="divide-y divide-[#5D8AA8]/15">
          {emailReportsConfig.recipients.map(recipient => {
            const roleLabels: Record<string, { label: string; bg: string }> = {
              dueño: { label: 'Dueño / Socio', bg: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
              contador: { label: 'Contador DIAN', bg: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
              gerente: { label: 'Gerente Operativo', bg: 'bg-amber-100 text-amber-800 border-amber-200' },
              auditor: { label: 'Auditor Externo', bg: 'bg-purple-100 text-purple-800 border-purple-200' }
            };
            const meta = roleLabels[recipient.role] || {
              label: recipient.role,
              bg: 'bg-slate-100 text-slate-800 border-slate-200'
            };

            return (
              <div key={recipient.id} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#EBE6D8]/60 text-[#0E4D82] flex items-center justify-center font-bold text-xs border border-[#5D8AA8]/30">
                    <UserCheck className="w-5 h-5 text-[#0E4D82]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-[#0E4D82]">{recipient.name}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.bg}`}>
                        {meta.label}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-[#5D8AA8] mt-0.5">{recipient.email}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <button
                    id={`toggle-recipient-status-${recipient.id}`}
                    type="button"
                    onClick={() => updateEmailRecipient(recipient.id, { isActive: !recipient.isActive })}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                      recipient.isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {recipient.isActive ? 'Activo (Recibe Informes)' : 'Pausado'}
                  </button>

                  <button
                    id={`btn-edit-recipient-${recipient.id}`}
                    type="button"
                    onClick={() => handleOpenEditRecipient(recipient)}
                    className="p-1.5 rounded-lg text-[#0E4D82] hover:bg-[#0E4D82]/10 transition-colors"
                    title="Editar destinatario"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>

                  <button
                    id={`btn-delete-recipient-${recipient.id}`}
                    type="button"
                    onClick={() => {
                      if (confirm(`¿Eliminar a ${recipient.name} de la lista de envíos automáticos?`)) {
                        deleteEmailRecipient(recipient.id);
                      }
                    }}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Eliminar destinatario"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* 2. FRECUENCIAS DE ENVÍO DE REPORTES PROGRAMADOS      */}
      {/* ---------------------------------------------------- */}
      <div className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/25 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#0E4D82]" />
            <h4 className="text-xs font-black uppercase tracking-wider text-[#0E4D82]">
              Frecuencias de Envío Programadas
            </h4>
          </div>
          <span className="text-[11px] text-[#0E4D82]/70 font-medium">
            Formato: PDF Térmico + Hoja Excel (.xlsx) adjunta
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Cierre Diario Z */}
          <div className="p-4 rounded-2xl border border-[#5D8AA8]/30 bg-[#EBE6D8]/20 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#0E4D82]" />
                <h5 className="text-xs font-bold text-[#0E4D82]">Cierre Diario Fiscal Z</h5>
              </div>
              <p className="text-[11px] text-[#0E4D82]/70">
                Se transmite inmediatamente al ejecutar el Cierre Z de medianoche. Incluye total de ventas,
                desglose de Impoconsumo 8%, medios de pago (efectivo, datáfono, transferencias) y propinas.
              </p>
              <div className="flex items-center gap-2 pt-2">
                <span className="text-[10px] font-bold text-slate-500">Hora de corte habitual:</span>
                <input
                  type="time"
                  value={emailReportsConfig.dailyZTime}
                  onChange={e => updateEmailReportsConfig({ dailyZTime: e.target.value })}
                  className="px-2 py-0.5 text-xs font-mono rounded-lg border border-[#5D8AA8]/30 bg-white"
                />
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                id="toggle-daily-z"
                type="checkbox"
                checked={emailReportsConfig.dailyZEnabled}
                onChange={e => updateEmailReportsConfig({ dailyZEnabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0E4D82]"></div>
            </label>
          </div>

          {/* Arqueos de Caja */}
          <div className="p-4 rounded-2xl border border-[#5D8AA8]/30 bg-[#EBE6D8]/20 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0E4D82]" />
                <h5 className="text-xs font-bold text-[#0E4D82]">Arqueos y Cuadres de Caja</h5>
              </div>
              <p className="text-[11px] text-[#0E4D82]/70">
                Envía una copia en tiempo real de cada arqueo parcial o cierre de turno realizado por los cajeros,
                destacando faltantes o sobrantes de efectivo.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                id="toggle-cash-closing"
                type="checkbox"
                checked={emailReportsConfig.cashClosingEnabled}
                onChange={e => updateEmailReportsConfig({ cashClosingEnabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0E4D82]"></div>
            </label>
          </div>

          {/* Reportes Semanales */}
          <div className="p-4 rounded-2xl border border-[#5D8AA8]/30 bg-[#EBE6D8]/20 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-[#0E4D82]" />
                <h5 className="text-xs font-bold text-[#0E4D82]">Reportes Semanales de Rendimiento</h5>
              </div>
              <p className="text-[11px] text-[#0E4D82]/70">
                Consolidado emitido cada lunes al amanecer. Incluye ranking de platos más vendidos, costo promedio de
                receta y rendimiento de comandas.
              </p>
              <div className="text-[10px] text-slate-500 pt-1">
                Frecuencia: Cada Lunes a las 06:00 AM COT
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                id="toggle-weekly-report"
                type="checkbox"
                checked={emailReportsConfig.weeklyReportEnabled}
                onChange={e => updateEmailReportsConfig({ weeklyReportEnabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0E4D82]"></div>
            </label>
          </div>

          {/* Reportes Mensuales */}
          <div className="p-4 rounded-2xl border border-[#5D8AA8]/30 bg-[#EBE6D8]/20 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#0E4D82]" />
                <h5 className="text-xs font-bold text-[#0E4D82]">Reportes Mensuales para DIAN</h5>
              </div>
              <p className="text-[11px] text-[#0E4D82]/70">
                Paquete contable para el contador con el cálculo acumulado del Impoconsumo (8%), facturas emitidas,
                notas crédito y libro de compras del mes.
              </p>
              <div className="text-[10px] text-slate-500 pt-1">
                Frecuencia: Primer día calendario de cada mes a las 00:05 AM COT
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                id="toggle-monthly-report"
                type="checkbox"
                checked={emailReportsConfig.monthlyReportEnabled}
                onChange={e => updateEmailReportsConfig({ monthlyReportEnabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0E4D82]"></div>
            </label>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* 3. ALERTAS AUTOMÁTICAS: STOCK MÍNIMO Y ANULACIONES   */}
      {/* ---------------------------------------------------- */}
      <div className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/25 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BellRing className="w-4 h-4 text-[#D9784D]" />
            <h4 className="text-xs font-black uppercase tracking-wider text-[#0E4D82]">
              Alertas Automáticas Críticas en Tiempo Real
            </h4>
          </div>
          <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Disparo Inmediato
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Alerta Stock Mínimo */}
          <div className="p-4 rounded-2xl border border-[#5D8AA8]/30 bg-white flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <h5 className="text-xs font-bold text-[#0E4D82]">Alerta por Stock Mínimo</h5>
                </div>
                <p className="text-[11px] text-[#0E4D82]/70 mt-1">
                  Dispara un correo automático con la lista de insumos críticos cuando el stock en cocina caiga por
                  debajo del umbral configurado.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  id="toggle-low-stock-alert"
                  type="checkbox"
                  checked={emailReportsConfig.lowStockAlertEnabled}
                  onChange={e => updateEmailReportsConfig({ lowStockAlertEnabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#D9784D]"></div>
              </label>
            </div>

            <div className="text-[11px] p-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
              Estado actual: <strong>{lowStockCount} insumos</strong> se encuentran actualmente bajo el stock mínimo.
            </div>
          </div>

          {/* Alerta Devoluciones y Anulaciones */}
          <div className="p-4 rounded-2xl border border-[#5D8AA8]/30 bg-white flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <h5 className="text-xs font-bold text-[#0E4D82]">Alerta por Devoluciones y Anulaciones</h5>
                </div>
                <p className="text-[11px] text-[#0E4D82]/70 mt-1">
                  Envía notificación urgente al dueño cuando un mesero o cajero cancele una orden o devuelva ítems
                  que superen el monto de tolerancia.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  id="toggle-order-void-alert"
                  type="checkbox"
                  checked={emailReportsConfig.orderVoidAlertEnabled}
                  onChange={e => updateEmailReportsConfig({ orderVoidAlertEnabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#D9784D]"></div>
              </label>
            </div>

            <div className="flex items-center justify-between text-[11px] p-2 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-600">Umbral mínimo para disparar alerta:</span>
              <div className="flex items-center gap-1 font-mono font-bold text-[#0E4D82]">
                <span>$</span>
                <input
                  id="input-void-threshold"
                  type="number"
                  step={5000}
                  value={emailReportsConfig.orderVoidThreshold}
                  onChange={e => updateEmailReportsConfig({ orderVoidThreshold: parseFloat(e.target.value) || 0 })}
                  className="w-20 px-2 py-0.5 text-xs rounded border border-slate-300 text-right"
                />
                <span>COP</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* MODAL: AGREGAR / EDITAR DESTINATARIO DE REPORTES    */}
      {/* ---------------------------------------------------- */}
      {isRecipientModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#5D8AA8]/30 shadow-2xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-[#EBE6D8]" />
                <h3 className="text-sm font-black">
                  {editingRecipientId ? 'Modificar Destinatario' : 'Registrar Destinatario de Reportes'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsRecipientModalOpen(false)}
                className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveRecipientSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0E4D82] mb-1">Nombre Completo *</label>
                <input
                  id="recipient-name-input"
                  type="text"
                  required
                  value={recipientFormData.name}
                  onChange={e => setRecipientFormData({ ...recipientFormData, name: e.target.value })}
                  placeholder="Ej. Carlos Mendoza (Dueño)"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0E4D82] mb-1">Correo Electrónico *</label>
                <input
                  id="recipient-email-input"
                  type="email"
                  required
                  value={recipientFormData.email}
                  onChange={e => setRecipientFormData({ ...recipientFormData, email: e.target.value })}
                  placeholder="carlos@auroragastro.co"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0E4D82] mb-1">Rol del Destinatario *</label>
                <select
                  id="recipient-role-select"
                  value={recipientFormData.role}
                  onChange={e => setRecipientFormData({ ...recipientFormData, role: e.target.value as any })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                >
                  <option value="dueño">Dueño / Propietario</option>
                  <option value="contador">Contador / Revisor Fiscal</option>
                  <option value="gerente">Gerente Operativo</option>
                  <option value="auditor">Auditor Externo</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#5D8AA8]/20">
                <button
                  type="button"
                  onClick={() => setIsRecipientModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-[#0E4D82] hover:bg-[#EBE6D8]/50 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  id="btn-submit-recipient"
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-[#0E4D82] hover:bg-[#0b3c66] text-white rounded-xl shadow-xs"
                >
                  {editingRecipientId ? 'Actualizar' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL: SIMULADOR DE TRANSMISIÓN DE REPORTE           */}
      {/* ---------------------------------------------------- */}
      {isTestEmailModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-[#5D8AA8]/30 shadow-2xl max-w-xl w-full overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Send className="w-5 h-5 text-[#EBE6D8]" />
                <h3 className="text-sm font-black">Simulador de Transmisión de Reporte</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsTestEmailModalOpen(false)}
                className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0E4D82] mb-1">
                  Selecciona el reporte o alerta para probar:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'cierre_z', label: 'Cierre Z Diario' },
                    { id: 'arqueo_caja', label: 'Cuadre de Caja' },
                    { id: 'stock_minimo', label: 'Alerta Stock Mínimo' },
                    { id: 'anulaciones', label: 'Alerta de Anulación' }
                  ].map(rep => (
                    <button
                      key={rep.id}
                      type="button"
                      onClick={() => {
                        setSelectedReportToTest(rep.id as any);
                        setTestSentMessage(null);
                      }}
                      className={`p-2.5 rounded-xl border text-xs font-bold text-left transition-all ${
                        selectedReportToTest === rep.id
                          ? 'border-[#0E4D82] bg-[#0E4D82]/5 text-[#0E4D82] ring-1 ring-[#0E4D82]'
                          : 'border-slate-200 text-slate-700 bg-white'
                      }`}
                    >
                      {rep.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Email Mockup Preview */}
              <div className="border border-[#5D8AA8]/30 rounded-2xl overflow-hidden bg-slate-50 text-xs">
                <div className="bg-slate-200/70 p-3 border-b border-slate-300 font-mono text-[11px] space-y-1">
                  <div><strong>De:</strong> Aurora OS &lt;reportes-dian@{activeBranch.code.toLowerCase()}.auroragastro.co&gt;</div>
                  <div>
                    <strong>Para:</strong> {activeRecipients.map(r => `${r.name} <${r.email}>`).join(', ')}
                  </div>
                  <div>
                    <strong>Asunto:</strong> [Aurora OS - {activeBranch.name}] Reporte Fiscal ({selectedReportToTest.toUpperCase()})
                  </div>
                </div>

                <div className="p-4 space-y-2 bg-white">
                  <div className="text-center pb-2 border-b border-slate-200">
                    <h4 className="font-black text-sm text-[#0E4D82]">{tenant.businessName}</h4>
                    <p className="text-[10px] text-slate-500">
                      NIT {tenant.nit} • Sucursal {activeBranch.name} • {activeBranch.address}
                    </p>
                  </div>

                  {selectedReportToTest === 'cierre_z' && (
                    <div className="space-y-1.5 text-[11px]">
                      <div className="font-bold text-[#0E4D82]">RESUMEN DE CIERRE FISCAL Z:</div>
                      <div className="flex justify-between">
                        <span>Total Ventas Brutas:</span>
                        <strong>$3.850.000 COP</strong>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Base Gravable (PVP / 1.08):</span>
                        <span>$3.564.815 COP</span>
                      </div>
                      <div className="flex justify-between text-[#D9784D] font-bold">
                        <span>Impoconsumo (8% DIAN):</span>
                        <span>$285.185 COP</span>
                      </div>
                      <div className="flex justify-between pt-1 border-t">
                        <span>Órdenes Facturadas:</span>
                        <strong>42 comandas</strong>
                      </div>
                    </div>
                  )}

                  {selectedReportToTest === 'stock_minimo' && (
                    <div className="space-y-1.5 text-[11px]">
                      <div className="font-bold text-rose-700">ALERTA URGENTE: INSUMOS CRÍTICOS:</div>
                      <p className="text-[10px] text-slate-600">
                        Los siguientes productos han caído por debajo del umbral mínimo configurado:
                      </p>
                      <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                        <li>Lomo Angus: 1.5 kg (Mínimo requerido: 4.0 kg)</li>
                        <li>Queso Parmesano: 180 g (Mínimo requerido: 300 g)</li>
                      </ul>
                    </div>
                  )}

                  {selectedReportToTest === 'anulaciones' && (
                    <div className="space-y-1.5 text-[11px]">
                      <div className="font-bold text-rose-700">NOTIFICACIÓN DE COMANDA ANULADA:</div>
                      <p className="text-[10px] text-slate-600">
                        Mesa 4 • Cajero: andres.caja • Monto: <strong>$125.000 COP</strong>
                      </p>
                      <p className="text-[10px] text-slate-600">
                        Motivo registrado: "Error de digitación en punto de cocción por cliente".
                      </p>
                    </div>
                  )}

                  {selectedReportToTest === 'arqueo_caja' && (
                    <div className="space-y-1.5 text-[11px]">
                      <div className="font-bold text-[#0E4D82]">CUADRE DE CAJA TURNO TARDE:</div>
                      <div className="flex justify-between">
                        <span>Efectivo Esperado:</span>
                        <strong>$1.200.000 COP</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Efectivo Contado en Gaveta:</span>
                        <strong>$1.200.000 COP</strong>
                      </div>
                      <div className="flex justify-between text-emerald-700 font-bold">
                        <span>Diferencia de Cuadre:</span>
                        <span>$0 COP (Exacto)</span>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 text-center">
                    Documento fiscal generado por Aurora OS Cloud • Transmisión encriptada TLS 1.3
                  </div>
                </div>
              </div>

              {testSentMessage && (
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{testSentMessage}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#5D8AA8]/20">
                <button
                  type="button"
                  onClick={() => setIsTestEmailModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-[#0E4D82] hover:bg-[#EBE6D8]/50 rounded-xl"
                >
                  Cerrar
                </button>
                <button
                  id="btn-execute-send-test"
                  type="button"
                  onClick={handleExecuteSendTest}
                  disabled={isSendingTest}
                  className="px-5 py-2 text-xs font-bold bg-[#0E4D82] hover:bg-[#0b3c66] text-white rounded-xl shadow-xs flex items-center gap-2 transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSendingTest ? 'Transmitiendo...' : 'Enviar Correo de Prueba'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
