import React, { useState } from 'react';
import { ExpenseRecord } from '../../types';
import { useAurora } from '../../context/AuroraContext';
import {
  Printer,
  X,
  ShieldCheck,
  Copy,
  Check,
  FileText,
  Building2,
  Calendar,
  DollarSign
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ThermalExpenseVoucherModalProps {
  expense: ExpenseRecord;
  onClose: () => void;
}

export const ThermalExpenseVoucherModal: React.FC<ThermalExpenseVoucherModalProps> = ({
  expense,
  onClose
}) => {
  const { activeBranch } = useAurora();
  const [copied, setCopied] = useState(false);

  const formattedDate = expense.paidAt
    ? expense.paidAt.includes('T')
      ? expense.paidAt.replace('T', ' ').substring(0, 19)
      : expense.paidAt
    : `${expense.date || new Date().toISOString().split('T')[0]} ${expense.time || new Date().toLocaleTimeString('es-CO')}`;

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'insumos_proveedores':
      case 'materia_prima':
      case 'compras_insumos':
        return 'INSUMOS / PROVEEDORES';
      case 'servicios_publicos':
      case 'servicios':
        return 'SERVICIOS PÚBLICOS';
      case 'mantenimiento':
        return 'MANTENIMIENTO Y EQUIPOS';
      case 'nomina_anticipos':
      case 'nomina':
        return 'NÓMINA / ANTICIPOS';
      case 'caja_menor_varios':
        return 'CAJA MENOR / VARIOS';
      case 'marketing':
        return 'MARKETING Y PUBLICIDAD';
      case 'arriendo':
        return 'ARRENDAMIENTO';
      case 'impuestos_dian':
        return 'IMPUESTOS Y TASAS';
      default:
        return cat.toUpperCase().replace('_', ' ');
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'efectivo':
      case 'caja_menor':
        return 'EFECTIVO (CAJA MENOR)';
      case 'transferencia':
      case 'transferencia_bancolombia':
        return 'TRANSFERENCIA BANCOLOMBIA / NEQUI';
      case 'datafono':
        return 'DATÁFONO / TARJETA';
      default:
        return method.toUpperCase().replace('_', ' ');
    }
  };

  const handlePrint = () => {
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.7 }
    });
    window.print();
  };

  const plainTextReceipt = `
================================================
${activeBranch.name.toUpperCase()}
NIT: ${activeBranch.nit}
${activeBranch.address} - Tel: ${activeBranch.phone}
${activeBranch.city} - Colombia
================================================
COMPROBANTE DE EGRESO OPERATIVO
VOUCHER: ${expense.voucherNumber}
FECHA/HORA: ${formattedDate}
------------------------------------------------
BENEFICIARIO: ${expense.paidTo.toUpperCase()}
${expense.supplierNit ? `NIT/CC: ${expense.supplierNit}` : ''}
CATEGORÍA: ${getCategoryLabel(expense.category)}
MEDIO DE PAGO: ${getPaymentMethodLabel(expense.paymentMethod)}
${expense.pendingInvoiceNumber ? `FACTURA ASOCIADA: ${expense.pendingInvoiceNumber}` : ''}
------------------------------------------------
CONCEPTO:
${expense.description}
${expense.conceptNotes ? `Notas: ${expense.conceptNotes}` : ''}
------------------------------------------------
TOTAL PAGADO:
$ ${expense.amount.toLocaleString('es-CO')} COP
================================================
AUTORIZADO POR: ${expense.approvedBy}

________________________________________________
Firma Entrega / Aprobado

________________________________________________
Firma Recibido: ${expense.recipientSignatureName || expense.paidTo}
Cédula / NIT:
================================================
  AURORA OS v3.2 - GESTIÓN POS Y FINANZAS
================================================
`.trim();

  const handleCopy = () => {
    navigator.clipboard.writeText(plainTextReceipt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      id="thermal-expense-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-3.5 bg-[#0E4D82] text-white flex items-center justify-between border-b border-[#5D8AA8]/40">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#D9784D] text-white">
              <Printer className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-['Outfit'] leading-tight">
                Tirilla Térmica de Egreso (80mm)
              </h3>
              <p className="text-[11px] text-[#EBE6D8]/80 font-mono">
                {expense.voucherNumber} • $ {expense.amount.toLocaleString('es-CO')} COP
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-copy-thermal-voucher"
              onClick={handleCopy}
              className="px-2.5 py-1 text-xs bg-white/10 hover:bg-white/20 text-white rounded-md flex items-center gap-1.5 transition-colors border border-white/20"
              title="Copiar texto de tirilla"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>

            <button
              id="btn-close-thermal-expense-modal"
              onClick={onClose}
              className="p-1 rounded-lg text-[#EBE6D8]/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Paper Format Tag Bar */}
        <div className="px-5 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-[#0E4D82]/10 text-[#0E4D82]">
              Rollo Estándar 80mm
            </span>
            <span className="text-[11px] text-slate-500">
              48 columnas monoespaciadas ESC/POS
            </span>
          </div>
          <span className="font-mono text-[11px] font-bold text-slate-700">
            {expense.voucherNumber}
          </span>
        </div>

        {/* Scrollable Receipt Preview (Matches physical 80mm paper roll) */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-200/80 flex justify-center">
          <div
            id="thermal-expense-printable"
            className="paper-80mm w-[72mm] max-w-[72mm] bg-white text-black p-4 shadow-md font-mono text-[11px] leading-[1.22] border border-slate-300 select-all"
          >
            {/* Store Header */}
            <div className="text-center pb-2 border-b border-dashed border-black/70">
              <p className="font-black text-xs tracking-wider uppercase">{activeBranch.name}</p>
              <p className="text-[10px] text-slate-800">NIT: {activeBranch.nit}</p>
              <p className="text-[10px] text-slate-800">{activeBranch.address}</p>
              <p className="text-[10px] text-slate-800">Tel: {activeBranch.phone} • {activeBranch.city}</p>
              <p className="text-[9px] text-slate-600 mt-0.5">SISTEMA POS AURORA OS</p>
            </div>

            {/* Voucher Header */}
            <div className="text-center py-2 border-b border-dashed border-black/70">
              <p className="font-bold text-xs uppercase tracking-tight">
                COMPROBANTE DE EGRESO
              </p>
              <p className="font-black text-sm my-0.5">{expense.voucherNumber}</p>
              <p className="text-[10px]">{formattedDate}</p>
            </div>

            {/* Core Details */}
            <div className="py-2 space-y-1 text-[10.5px] border-b border-dashed border-black/70">
              <div>
                <span className="text-slate-600 block text-[9.5px]">BENEFICIARIO:</span>
                <span className="font-bold block uppercase">{expense.paidTo}</span>
                {expense.supplierNit && (
                  <span className="text-[9.5px] text-slate-700 block">NIT/CC: {expense.supplierNit}</span>
                )}
              </div>

              <div className="pt-1">
                <span className="text-slate-600 block text-[9.5px]">CATEGORÍA:</span>
                <span className="font-semibold block">{getCategoryLabel(expense.category)}</span>
              </div>

              <div className="pt-1">
                <span className="text-slate-600 block text-[9.5px]">FORMA DE PAGO:</span>
                <span className="font-semibold block">{getPaymentMethodLabel(expense.paymentMethod)}</span>
              </div>

              {expense.pendingInvoiceNumber && (
                <div className="pt-1">
                  <span className="text-slate-600 block text-[9.5px]">FACTURA PAGADA:</span>
                  <span className="font-bold block text-[#0E4D82]">{expense.pendingInvoiceNumber}</span>
                </div>
              )}
            </div>

            {/* Concept / Description */}
            <div className="py-2 border-b border-dashed border-black/70">
              <span className="text-slate-600 block text-[9.5px] mb-0.5">CONCEPTO:</span>
              <p className="font-normal text-[10.5px] leading-tight break-words">
                {expense.description}
              </p>
              {expense.conceptNotes && (
                <p className="text-[9.5px] text-slate-600 mt-1 italic leading-tight">
                  Detalle: {expense.conceptNotes}
                </p>
              )}
            </div>

            {/* Prominent Amount Display */}
            <div className="py-2.5 text-center border-b-2 border-black">
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-700">
                VALOR TOTAL DEL EGRESO
              </p>
              <p className="text-lg font-black tracking-tight my-0.5">
                $ {expense.amount.toLocaleString('es-CO')}
              </p>
              <p className="text-[9px] text-slate-600">PESOS COLOMBIANOS (COP)</p>
            </div>

            {/* Authorizer and Recipient Signatures */}
            <div className="pt-3 pb-2 space-y-4">
              <div className="text-center pt-2">
                <div className="border-t border-black w-4/5 mx-auto mb-1"></div>
                <p className="text-[9.5px] font-bold uppercase">{expense.approvedBy}</p>
                <p className="text-[8.5px] text-slate-600">AUTORIZADO (ADMINISTRACIÓN)</p>
              </div>

              <div className="text-center pt-2">
                <div className="border-t border-black w-4/5 mx-auto mb-1"></div>
                <p className="text-[9.5px] font-bold uppercase">
                  {expense.recipientSignatureName || expense.paidTo}
                </p>
                <p className="text-[8.5px] text-slate-600">RECIBIDO CONFORME (FIRMA / CÉDULA)</p>
              </div>
            </div>

            {/* Footer Control Hash */}
            <div className="text-center pt-2 border-t border-dashed border-black/60 text-[8.5px] text-slate-500">
              <p>CONTROL INTERNO CONTABLE</p>
              <p>ID REG: {expense.id}</p>
              <p className="mt-1">*** CORTE DE PAPEL 80MM ***</p>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Comprobante válido para arqueo de caja</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-dismiss-thermal-modal"
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cerrar
            </button>
            <button
              id="btn-print-thermal-80mm-action"
              type="button"
              onClick={handlePrint}
              className="px-5 py-2 text-xs font-bold bg-[#D9784D] hover:bg-[#c2673d] text-white rounded-lg shadow-md flex items-center gap-2 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Tirilla (80mm)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
