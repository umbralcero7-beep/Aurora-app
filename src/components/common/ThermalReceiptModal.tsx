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
            id="thermal-receipt-printable"
            className={`bg-white text-black shadow-md border border-slate-300 p-5 rounded font-mono select-text transition-all paper-${paperWidth} ${
              paperWidth === '58mm' ? 'w-[290px] text-[10px] leading-tight' : 'w-[380px] text-[11px] leading-relaxed'
            }`}
            style={{
              fontFamily: '"JetBrains Mono", "Courier New", Courier, monospace',
              color: '#000000'
            }}
          >
            {/* Receipt Header */}
            <div className="text-center border-b border-dashed border-black pb-2 mb-2 no-break">
              <div className="w-7 h-7 mx-auto mb-1 rounded-full bg-black text-white flex items-center justify-center font-bold text-xs">
                A
              </div>
              <h4 className="font-extrabold text-xs text-black uppercase tracking-tight">{activeBranch.commercialName}</h4>
              <p className="text-[10px] text-black">NIT: {activeBranch.nit}-{activeBranch.dv}</p>
              <p className="text-[9px] text-black">{activeBranch.address}</p>
              <p className="text-[9px] text-black">{activeBranch.city} • Tel: {activeBranch.phone}</p>
            </div>

            {/* DIAN Header */}
            <div className="border border-black p-1.5 rounded mb-2 text-[9.5px] leading-tight text-center no-break bg-white text-black">
              <p className="font-extrabold">
                {order.requiresElectronicInvoice ? 'FACTURA ELECTRÓNICA DE VENTA' : 'DOCUMENTO EQUIVALENTE POS'}
              </p>
              <p className="font-extrabold text-xs">{order.dianInvoiceNumber}</p>
              <p className="mt-0.5">Res. DIAN No. {activeBranch.dianResolution.resolutionNumber}</p>
              <p>Prefijo: {activeBranch.dianResolution.prefix} ({activeBranch.dianResolution.fromNumber}-{activeBranch.dianResolution.toNumber})</p>
              <p>Vigencia: {activeBranch.dianResolution.resolutionDate} al {activeBranch.dianResolution.validUntil}</p>
            </div>

            {/* Order Meta */}
            <div className="border-b border-dashed border-black pb-1.5 mb-1.5 text-[9.5px] space-y-0.5 no-break">
              <div className="flex justify-between">
                <span>FECHA: {new Date(order.createdAt).toLocaleDateString('es-CO')}</span>
                <span>HORA: {new Date(order.createdAt).toLocaleTimeString('es-CO')}</span>
              </div>
              <div className="flex justify-between">
                <span>MESA: {order.tableName || 'Mostrador'}</span>
                <span>MESERO: {order.waiterName || 'Caja'}</span>
              </div>
              {order.customer?.documentNumber && (
                <div className="pt-0.5 text-black">
                  <p className="font-bold">CLIENTE: {order.customer.fullName}</p>
                  <p>DOC: {order.customer.documentType} {order.customer.documentNumber}</p>
                  {order.customer.email && <p className="truncate">EMAIL: {order.customer.email}</p>}
                </div>
              )}
            </div>

            {/* Item Table */}
            <div className="border-b-2 border-black pb-1.5 mb-1.5 no-break">
              <div className="flex justify-between font-extrabold text-[9.5px] border-b border-black pb-0.5 mb-1">
                <span>CANT DESCRIPCIÓN</span>
                <span>TOTAL</span>
              </div>
              <div className="space-y-1">
                {order.items?.map((item, i) => (
                  <div key={i} className="flex justify-between text-[10px] leading-tight">
                    <div className="pr-1 flex-1">
                      <span className="font-bold">{item.quantity}x</span> {item.name}
                      {item.notes && <div className="text-[8.5px] pl-3 italic text-black">* {item.notes}</div>}
                    </div>
                    <span className="font-bold shrink-0">${((item.unitPrice || 0) * (item.quantity || 1)).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="space-y-0.5 border-b-2 border-black pb-1.5 mb-2 text-[10px] no-break">
              <div className="flex justify-between">
                <span>SUBTOTAL:</span>
                <span>${(order.subtotal ?? 0).toLocaleString()}</span>
              </div>
              {(order.taxImpoconsumo ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span>IMPOCONSUMO (8%):</span>
                  <span>${(order.taxImpoconsumo ?? 0).toLocaleString()}</span>
                </div>
              )}
              {(order.taxIva ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span>IVA (19%):</span>
                  <span>${(order.taxIva ?? 0).toLocaleString()}</span>
                </div>
              )}
              {(order.tipAmount ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span>PROPINA VOLUNTARIA (10%):</span>
                  <span>${(order.tipAmount ?? 0).toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-xs font-extrabold pt-1 border-t border-black">
                <span>TOTAL PAGADO:</span>
                <span>${(order.total ?? 0).toLocaleString()} COP</span>
              </div>
              <div className="flex justify-between text-[9.5px] pt-0.5 font-bold">
                <span>MEDIO: {order.paymentMethod?.toUpperCase() || 'EFECTIVO'}</span>
                <span>RECIBIDO: ${((order.amountPaid || order.total) ?? 0).toLocaleString()}</span>
              </div>
              {order.changeDue != null && order.changeDue > 0 && (
                <div className="flex justify-between text-[10px] font-extrabold">
                  <span>CAMBIO / VUELTO:</span>
                  <span>${(order.changeDue ?? 0).toLocaleString()} COP</span>
                </div>
              )}
            </div>

            {/* DIAN QR & CUFE */}
            <div className="text-center pt-1 no-break">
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
              <div className="mt-2 text-[8.5px] leading-tight text-black">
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
