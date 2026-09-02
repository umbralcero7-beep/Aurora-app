import React, { useState, useEffect } from 'react';
import { PosOrder } from '../../types';
import { generateEscPosReceipt, EscPosFormattedOutput } from '../../utils/escpos';
import { useAurora } from '../../context/AuroraContext';
import {
  Printer,
  X,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ThermalReceiptModalProps {
  order: PosOrder;
  onClose: () => void;
  onOpenXml?: (order: PosOrder) => void;
}

export const ThermalReceiptModal: React.FC<ThermalReceiptModalProps> = ({
  order,
  onClose
}) => {
  const { activeBranch, updateBranchPrinterWidth } = useAurora();
  const [paperWidth, setPaperWidth] = useState<'58mm' | '80mm'>(activeBranch.printerPaperWidth || '58mm');
  const [output, setOutput] = useState<EscPosFormattedOutput | null>(null);

  useEffect(() => {
    generateEscPosReceipt(order, activeBranch, paperWidth).then(setOutput);
  }, [order, activeBranch, paperWidth]);

  const handleSelectPaperWidth = (width: '58mm' | '80mm') => {
    setPaperWidth(width);
    updateBranchPrinterWidth(width);
  };

  const handlePrint = () => {
    confetti({
      particleCount: 45,
      spread: 60,
      origin: { y: 0.75 }
    });
    window.print();
  };

  if (!output) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header: Title, Paper Size Selector & Close */}
        <div className="px-5 py-3.5 bg-[#0E4D82] text-white flex items-center justify-between border-b border-[#5D8AA8]/40">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#D9784D] text-white">
              <Printer className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-['Outfit'] leading-tight">
                Imprimir Comprobante
              </h3>
              <p className="text-[11px] text-[#EBE6D8]/80">
                {order.dianInvoiceNumber || order.orderNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Paper Size Selector (58mm vs 80mm) */}
            <div className="flex items-center bg-[#093357] border border-[#5D8AA8]/50 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => handleSelectPaperWidth('58mm')}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${
                  paperWidth === '58mm' ? 'bg-[#D9784D] text-white shadow-xs' : 'text-[#EBE6D8] hover:bg-white/10'
                }`}
                title="Formato 58mm (Lexa 58IIH / POS-58)"
              >
                58mm
              </button>
              <button
                type="button"
                onClick={() => handleSelectPaperWidth('80mm')}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${
                  paperWidth === '80mm' ? 'bg-[#D9784D] text-white shadow-xs' : 'text-[#EBE6D8] hover:bg-white/10'
                }`}
                title="Formato estándar 80mm"
              >
                80mm
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
              aria-label="Cerrar modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body: Thermal Paper Receipt */}
        <div className="flex-1 overflow-y-auto p-5 bg-slate-100 flex justify-center custom-scrollbar">
          <div
            id="thermal-ticket"
            className={`printable-ticket bg-white text-black shadow-md border border-slate-300 p-4 rounded font-mono select-text transition-all paper-${paperWidth} ${
              paperWidth === '58mm' ? 'w-[280px] text-[9.5px] leading-tight' : 'w-[320px] text-[11px] leading-tight'
            }`}
            style={{
              fontFamily: '"JetBrains Mono", "Courier New", Courier, monospace',
              color: '#000000'
            }}
          >
            {/* Receipt Header */}
            <div className="text-center border-b border-dashed border-black pb-2 mb-2 no-break w-full">
              <div className="w-7 h-7 mx-auto mb-1 rounded-full bg-black text-white flex items-center justify-center font-bold text-xs">
                A
              </div>
              <h4 className="font-extrabold text-xs text-black uppercase tracking-tight">{activeBranch.commercialName}</h4>
              <p className="text-[10px] text-black">NIT: {activeBranch.nit}-{activeBranch.dv}</p>
              <p className="text-[9px] text-black">{activeBranch.address}</p>
              <p className="text-[9px] text-black">{activeBranch.city} • Tel: {activeBranch.phone}</p>
            </div>

            {/* DIAN Header */}
            <div className="border border-black p-1.5 rounded mb-2 text-[9.5px] leading-tight text-center no-break bg-white text-black w-full">
              <p className="font-extrabold">
                {order.requiresElectronicInvoice ? 'FACTURA ELECTRÓNICA DE VENTA' : 'DOCUMENTO EQUIVALENTE POS'}
              </p>
              <p className="font-extrabold text-xs">{order.dianInvoiceNumber}</p>
              <p className="mt-0.5">Res. DIAN No. {activeBranch.dianResolution.resolutionNumber}</p>
              <p>Prefijo: {activeBranch.dianResolution.prefix} ({activeBranch.dianResolution.fromNumber}-{activeBranch.dianResolution.toNumber})</p>
              <p>Vigencia: {activeBranch.dianResolution.resolutionDate} al {activeBranch.dianResolution.validUntil}</p>
            </div>

            {/* Order Meta */}
            <div className="border-b border-dashed border-black pb-1.5 mb-1.5 text-[9.5px] space-y-0.5 no-break w-full">
              <div className="flex justify-between w-full">
                <span className="text-left flex-1">FECHA: {new Date(order.createdAt).toLocaleDateString('es-CO')}</span>
                <span className="text-right">HORA: {new Date(order.createdAt).toLocaleTimeString('es-CO')}</span>
              </div>
              <div className="flex justify-between w-full">
                <span className="text-left flex-1">MESA: {order.tableName || 'Mostrador'}</span>
                <span className="text-right">MESERO: {order.waiterName || 'Caja'}</span>
              </div>
              {order.customer?.documentNumber && (
                <div className="pt-0.5 text-black w-full border-t border-dashed border-black/40 mt-1">
                  <p className="font-bold text-left">CLIENTE: {order.customer.fullName}</p>
                  <p className="text-left">DOC: {order.customer.documentType} {order.customer.documentNumber}</p>
                  {order.customer.email && <p className="truncate text-left">EMAIL: {order.customer.email}</p>}
                </div>
              )}
            </div>

            {/* Item Table */}
            <div className="border-b-2 border-black pb-1.5 mb-1.5 no-break w-full">
              <div className="flex justify-between items-center font-extrabold text-[10px] border-b border-black pb-0.5 mb-1 w-full">
                <span className="text-left flex-1">CANT DESCRIPCIÓN</span>
                <span className="text-right w-16 shrink-0">TOTAL</span>
              </div>
              <div className="space-y-1 w-full">
                {order.items?.map((item, i) => (
                  <div key={i} className="flex justify-between items-start text-[11px] leading-tight font-mono w-full">
                    <div className="text-left pr-1 flex-1 min-w-0">
                      <span className="font-bold">{item.quantity}x</span> {item.name}
                      {item.notes && <div className="text-[8.5px] pl-2 italic text-black break-words">* {item.notes}</div>}
                    </div>
                    <span className="font-bold text-right w-16 shrink-0 font-mono">${((item.unitPrice || 0) * (item.quantity || 1)).toLocaleString('es-CO')}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="space-y-0.5 border-b-2 border-black pb-1.5 mb-2 text-[10px] no-break w-full">
              <div className="flex justify-between items-center w-full">
                <span className="text-left flex-1">SUBTOTAL:</span>
                <span className="text-right w-20 shrink-0 font-mono">${(order.subtotal ?? 0).toLocaleString('es-CO')}</span>
              </div>
              {(order.taxImpoconsumo ?? 0) > 0 && (
                <div className="flex justify-between items-center w-full">
                  <span className="text-left flex-1">IMPOCONSUMO (8%):</span>
                  <span className="text-right w-20 shrink-0 font-mono">${(order.taxImpoconsumo ?? 0).toLocaleString('es-CO')}</span>
                </div>
              )}
              {(order.taxIva ?? 0) > 0 && (
                <div className="flex justify-between items-center w-full">
                  <span className="text-left flex-1">IVA (19%):</span>
                  <span className="text-right w-20 shrink-0 font-mono">${(order.taxIva ?? 0).toLocaleString('es-CO')}</span>
                </div>
              )}
              {(order.tipAmount ?? 0) > 0 && (
                <div className="flex justify-between items-center w-full">
                  <span className="text-left flex-1">PROPINA VOLUNTARIA (10%):</span>
                  <span className="text-right w-20 shrink-0 font-mono">${(order.tipAmount ?? 0).toLocaleString('es-CO')}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-xs font-extrabold pt-1 border-t border-black w-full">
                <span className="text-left flex-1">TOTAL PAGADO:</span>
                <span className="text-right w-24 shrink-0 font-mono">${(order.total ?? 0).toLocaleString('es-CO')} COP</span>
              </div>
              <div className="flex justify-between items-center text-[9.5px] pt-0.5 font-bold w-full">
                <span className="text-left flex-1">MEDIO: {order.paymentMethod?.toUpperCase() || 'EFECTIVO'}</span>
                <span className="text-right w-20 shrink-0 font-mono">${((order.amountPaid || order.total) ?? 0).toLocaleString('es-CO')}</span>
              </div>
              {order.changeDue != null && order.changeDue > 0 && (
                <div className="flex justify-between items-center text-[10px] font-extrabold w-full">
                  <span className="text-left flex-1">CAMBIO / VUELTO:</span>
                  <span className="text-right w-24 shrink-0 font-mono">${(order.changeDue ?? 0).toLocaleString('es-CO')} COP</span>
                </div>
              )}
            </div>

            {/* DIAN QR & CUFE */}
            <div className="text-center pt-1 no-break w-full">
              {output.qrDataUrl && (
                <img
                  src={output.qrDataUrl}
                  alt="QR DIAN"
                  className="w-24 h-24 mx-auto my-1.5 border border-black p-0.5 bg-white"
                />
              )}
              <p className="text-[8.5px] font-extrabold uppercase">
                {order.requiresElectronicInvoice ? 'CUFE:' : 'CUDE:'}
              </p>
              <p className="text-[7.5px] break-all leading-tight px-1 font-mono text-black font-semibold">
                {order.dianCufe || '39f82ab7c104e7...[SHA-384]'}
              </p>
              <div className="mt-2 text-[8.5px] leading-tight text-black border-t border-dashed border-black pt-1.5 w-full">
                <p>Software: AURORA OS SAS (NIT 901.442.883-1)</p>
                <p className="font-extrabold mt-0.5">¡GRACIAS POR SU VISITA!</p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer: Print Button & Close */}
        <div className="px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between">
          <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Documento Fiscal DIAN</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-xs transition-colors"
            >
              Cerrar
            </button>
            <button
              id="btn-trigger-hardware-print"
              onClick={handlePrint}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#D9784D] hover:bg-[#c6683e] text-white font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Ticket</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
