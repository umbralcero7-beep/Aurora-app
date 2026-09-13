import React, { useState } from 'react';
import { ExpenseRecord } from '../../types';
import { useAurora } from '../../context/AuroraContext';
import {
  FileDown,
  Mail,
  X,
  Send,
  CheckCircle2,
  Printer,
  Calendar,
  Building,
  DollarSign,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ExpensePdfExportModalProps {
  expense?: ExpenseRecord | null;
  expensesList?: ExpenseRecord[];
  filterTitle?: string;
  onClose: () => void;
}

export const ExpensePdfExportModal: React.FC<ExpensePdfExportModalProps> = ({
  expense,
  expensesList,
  filterTitle,
  onClose
}) => {
  const { activeBranch, triggerLiveEvent } = useAurora();
  const [activeTab, setActiveTab] = useState<'preview' | 'email'>('preview');
  const [emailTo, setEmailTo] = useState(
    expense?.supplierId
      ? 'pedidos@proveedor.com'
      : 'contabilidad@auroragourmet.co'
  );
  const [emailSubject, setEmailSubject] = useState(
    expense
      ? `Comprobante de Egreso ${expense.voucherNumber} - ${activeBranch.name}`
      : `Informe de Gastos y Egresos Operativos - ${activeBranch.name}`
  );
  const [emailNotes, setEmailNotes] = useState(
    'Adjunto el soporte contable y comprobante detallado generado por el sistema Aurora OS para registro y auditoría.'
  );
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);

  // List of expenses to display if in batch mode
  const records = expense ? [expense] : expensesList || [];
  const totalAmount = records.reduce((sum, r) => sum + r.amount, 0);

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'insumos_proveedores':
      case 'materia_prima':
      case 'compras_insumos':
        return 'Insumos / Proveedores';
      case 'servicios_publicos':
      case 'servicios':
        return 'Servicios Públicos';
      case 'mantenimiento':
        return 'Mantenimiento';
      case 'nomina_anticipos':
      case 'nomina':
        return 'Nómina / Anticipos';
      case 'caja_menor_varios':
        return 'Caja Menor / Varios';
      case 'marketing':
        return 'Marketing';
      case 'arriendo':
        return 'Arrendamiento';
      case 'impuestos_dian':
        return 'Impuestos DIAN';
      default:
        return cat.replace('_', ' ');
    }
  };

  const handlePrintPdf = () => {
    confetti({
      particleCount: 35,
      spread: 50,
      origin: { y: 0.6 }
    });
    window.print();
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailTo) return;

    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setSendSuccess(true);
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 }
      });
      triggerLiveEvent(
        'Comprobante Enviado por Correo',
        `Documento enviado satisfactoriamente a ${emailTo}`,
        'pos'
      );
      setTimeout(() => {
        setSendSuccess(false);
      }, 3500);
    }, 1200);
  };

  return (
    <div
      id="expense-pdf-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between border-b border-[#5D8AA8]/40">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/10 text-white border border-white/20">
              <FileDown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-['Outfit'] leading-tight">
                {expense ? `Comprobante PDF: ${expense.voucherNumber}` : 'Reporte Corporativo de Gastos'}
              </h3>
              <p className="text-xs text-[#EBE6D8]/80">
                {filterTitle || 'Documento contable digital con validez fiscal interna'}
              </p>
            </div>
          </div>

          <button
            id="btn-close-pdf-modal"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#EBE6D8]/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-2">
          <button
            id="tab-btn-preview-pdf"
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`pb-2.5 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'preview'
                ? 'border-[#0E4D82] text-[#0E4D82]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Printer className="w-4 h-4" />
            <span>Vista Previa PDF / Imprimir</span>
          </button>

          <button
            id="tab-btn-email-pdf"
            type="button"
            onClick={() => setActiveTab('email')}
            className={`pb-2.5 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'email'
                ? 'border-[#D9784D] text-[#D9784D]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>Enviar por Correo Electrónico</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-100/70">
          {activeTab === 'preview' ? (
            <div className="space-y-4">
              {/* Document Sheet (A4 / Corporate Paper Representation) */}
              <div
                id="corporate-expense-sheet"
                className="bg-white p-6 md:p-8 rounded-xl border border-slate-300 shadow-sm text-slate-800 font-sans text-xs"
              >
                {/* Corporate Header */}
                <div className="flex justify-between items-start pb-4 border-b border-slate-300">
                  <div>
                    <h2 className="text-base font-black text-[#0E4D82] uppercase tracking-wider">
                      {activeBranch.name}
                    </h2>
                    <p className="text-[11px] text-slate-600 font-medium">NIT: {activeBranch.nit}</p>
                    <p className="text-[11px] text-slate-500">{activeBranch.address} • {activeBranch.city}</p>
                    <p className="text-[11px] text-slate-500">Tel: {activeBranch.phone} • {activeBranch.email}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2.5 py-1 rounded bg-[#0E4D82]/10 text-[#0E4D82] font-black text-xs uppercase tracking-wide">
                      {expense ? 'Comprobante de Egreso' : 'Reporte de Gastos'}
                    </span>
                    <p className="text-xs font-bold text-slate-800 mt-1.5 font-mono">
                      {expense ? expense.voucherNumber : `EXP-${new Date().toISOString().split('T')[0]}`}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Fecha: {expense?.date || new Date().toISOString().split('T')[0]}
                    </p>
                  </div>
                </div>

                {/* Single Expense Detail View */}
                {expense ? (
                  <div className="py-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 block">Beneficiario / Proveedor:</span>
                        <span className="text-xs font-black text-slate-900">{expense.paidTo}</span>
                        {expense.supplierNit && (
                          <p className="text-[10px] text-slate-600 font-mono">NIT: {expense.supplierNit}</p>
                        )}
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 block">Categoría de Gasto:</span>
                        <span className="text-xs font-bold text-[#0E4D82]">{getCategoryLabel(expense.category)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 block">Forma de Pago:</span>
                        <span className="text-xs font-medium text-slate-800 capitalize">
                          {expense.paymentMethod.replace('_', ' ')}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 block">Autorizado por:</span>
                        <span className="text-xs font-medium text-slate-800">{expense.approvedBy}</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Concepto y Justificación:</span>
                      <div className="p-3 bg-white rounded-lg border border-slate-200 text-slate-700 leading-relaxed">
                        <p className="font-semibold text-slate-900">{expense.description}</p>
                        {expense.conceptNotes && (
                          <p className="text-slate-600 mt-1 italic text-[11px]">{expense.conceptNotes}</p>
                        )}
                        {expense.pendingInvoiceNumber && (
                          <p className="text-xs text-[#0E4D82] font-mono mt-1 font-semibold">
                            Factura comercial asociada: {expense.pendingInvoiceNumber}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-between items-center p-4 bg-[#0E4D82]/5 rounded-xl border border-[#0E4D82]/20">
                      <div>
                        <p className="text-xs font-bold text-[#0E4D82]">TOTAL AUTORIZADO Y LIQUIDADO</p>
                        <p className="text-[10px] text-slate-500">Comprobante de egreso operativo POS</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xl font-black text-slate-900 font-mono">
                          $ {expense.amount.toLocaleString('es-CO')} COP
                        </span>
                      </div>
                    </div>

                    {/* Corporate Signatures */}
                    <div className="grid grid-cols-2 gap-8 pt-8 pb-2">
                      <div className="text-center">
                        <div className="border-t border-slate-400 w-3/4 mx-auto mb-1.5"></div>
                        <p className="text-xs font-bold text-slate-800 uppercase">{expense.approvedBy}</p>
                        <p className="text-[10px] text-slate-500 font-medium">Administración / Tesorería</p>
                      </div>
                      <div className="text-center">
                        <div className="border-t border-slate-400 w-3/4 mx-auto mb-1.5"></div>
                        <p className="text-xs font-bold text-slate-800 uppercase">
                          {expense.recipientSignatureName || expense.paidTo}
                        </p>
                        <p className="text-[10px] text-slate-500 font-medium">Firma Recibido / C.C. o NIT</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Batch Table View */
                  <div className="py-4 space-y-4">
                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="w-full text-left text-[11px]">
                        <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                          <tr>
                            <th className="py-2 px-3">Comprobante</th>
                            <th className="py-2 px-3">Fecha</th>
                            <th className="py-2 px-3">Categoría</th>
                            <th className="py-2 px-3">Beneficiario</th>
                            <th className="py-2 px-3">Concepto</th>
                            <th className="py-2 px-3 text-right">Monto</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {records.slice(0, 15).map(item => (
                            <tr key={item.id} className="hover:bg-slate-50">
                              <td className="py-2 px-3 font-mono font-bold text-[#0E4D82]">{item.voucherNumber}</td>
                              <td className="py-2 px-3 text-slate-600">{item.paidAt.split(' ')[0]}</td>
                              <td className="py-2 px-3">{getCategoryLabel(item.category)}</td>
                              <td className="py-2 px-3 font-medium text-slate-900">{item.paidTo}</td>
                              <td className="py-2 px-3 max-w-[180px] truncate text-slate-600">{item.description}</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                                ${item.amount.toLocaleString('es-CO')}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-slate-100 font-bold border-t-2 border-slate-300">
                          <tr>
                            <td colSpan={5} className="py-2.5 px-3 text-right text-xs">
                              TOTAL GENERAL ({records.length} registros):
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-sm font-black text-[#0E4D82]">
                              $ {totalAmount.toLocaleString('es-CO')}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}

                {/* Footer */}
                <div className="pt-3 border-t border-slate-200 text-center text-[10px] text-slate-400">
                  <p>Documento generado digitalmente por Aurora OS Gastronómico v3.2 • Auditoría interna</p>
                </div>
              </div>
            </div>
          ) : (
            /* Email Dispatch Form */
            <form onSubmit={handleSendEmail} className="space-y-4">
              <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Correo Electrónico del Destinatario:
                  </label>
                  <input
                    type="email"
                    required
                    value={emailTo}
                    onChange={e => setEmailTo(e.target.value)}
                    placeholder="ej: contador@empresa.com, proveedor@distribuidora.co"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#0E4D82] outline-none"
                  />
                  <div className="flex gap-2 mt-1.5 text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-600">Sugerencias rápidas:</span>
                    <button
                      type="button"
                      onClick={() => setEmailTo('contabilidad@auroragourmet.co')}
                      className="text-[#0E4D82] hover:underline"
                    >
                      Contabilidad
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => setEmailTo('gerencia@auroragourmet.co')}
                      className="text-[#0E4D82] hover:underline"
                    >
                      Gerencia
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Asunto del Mensaje:
                  </label>
                  <input
                    type="text"
                    required
                    value={emailSubject}
                    onChange={e => setEmailSubject(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#0E4D82] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mensaje / Notas para el Destinatario:
                  </label>
                  <textarea
                    rows={3}
                    value={emailNotes}
                    onChange={e => setEmailNotes(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#0E4D82] outline-none resize-none"
                  />
                </div>

                <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-900 leading-snug">
                    Se adjuntará automáticamente el archivo PDF estilizado del soporte contable con su identificador único y firmas registradas.
                  </p>
                </div>
              </div>

              {sendSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-800 text-xs font-bold animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>¡Comprobante enviado exitosamente a {emailTo}!</span>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Volver a Vista Previa
                </button>
                <button
                  type="submit"
                  disabled={isSending}
                  className="px-6 py-2 text-xs font-bold bg-[#D9784D] hover:bg-[#c2673d] text-white rounded-lg shadow-md flex items-center gap-2 transition-all disabled:opacity-50"
                >
                  {isSending ? (
                    <span>Enviando documento...</span>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Enviar Comprobante por Correo</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer (When in Preview tab) */}
        {activeTab === 'preview' && (
          <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Formato corporativo oficial de exportación PDF
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('email')}
                className="px-4 py-2 text-xs font-bold text-[#0E4D82] hover:bg-[#0E4D82]/10 border border-[#0E4D82]/30 rounded-lg flex items-center gap-1.5 transition-all"
              >
                <Mail className="w-4 h-4" />
                <span>Enviar por Correo</span>
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="px-5 py-2 text-xs font-bold bg-[#0E4D82] hover:bg-[#0b3c66] text-white rounded-lg shadow-md flex items-center gap-2 transition-all cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Descargar / Imprimir PDF</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
