import React, { useState } from 'react';
import { PurchaseInvoice } from '../../types';
import { useAurora } from '../../context/AuroraContext';
import {
  Printer,
  X,
  ShieldCheck,
  Copy,
  Check,
  FileSpreadsheet
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ThermalPurchaseOrderModalProps {
  invoice: PurchaseInvoice;
  onClose: () => void;
}

export const ThermalPurchaseOrderModal: React.FC<ThermalPurchaseOrderModalProps> = ({
  invoice,
  onClose
}) => {
  const { activeBranch } = useAurora();
  const [copied, setCopied] = useState(false);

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
================================================
ORDEN DE COMPRA / ENTRADA DE INSUMOS
FACTURA NO: ${invoice.invoiceNumber}
FECHA: ${invoice.date}
------------------------------------------------
PROVEEDOR: ${invoice.supplierName.toUpperCase()}
NIT: ${invoice.supplierNit}
PAGO: ${invoice.paymentMethod.toUpperCase()} (${invoice.paymentStatus === 'paid' ? 'PAGADA' : 'PENDIENTE'})
------------------------------------------------
CANT  INSUMO / DETALLE       VR.UNIT     TOTAL
------------------------------------------------
${invoice.items
  .map(
    item =>
      `${String(item.quantity).padEnd(5)} ${item.name.substring(0, 18).padEnd(19)} $${item.unitCost.toLocaleString('es-CO')}  $${item.total.toLocaleString('es-CO')}`
  )
  .join('\n')}
------------------------------------------------
SUBTOTAL:             $ ${invoice.subtotal.toLocaleString('es-CO')}
IVA (19% / 0%):       $ ${invoice.taxTotal.toLocaleString('es-CO')}
TOTAL COMPRA:         $ ${invoice.totalAmount.toLocaleString('es-CO')} COP
================================================
RECIBIDO EN BODEGA: ${invoice.receivedBy}

________________________________________________
Firma Responsable Bodega

________________________________________________
Firma Transportador / Entrega Proveedor
================================================
`.trim();

  const handleCopy = () => {
    navigator.clipboard.writeText(plainTextReceipt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      id="thermal-purchase-modal-backdrop"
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
                Tirilla Entrada de Insumos (80mm)
              </h3>
              <p className="text-[11px] text-[#EBE6D8]/80 font-mono">
                {invoice.invoiceNumber} • {invoice.supplierName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-2.5 py-1 text-xs bg-white/10 hover:bg-white/20 text-white rounded-md flex items-center gap-1.5 transition-colors border border-white/20"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-[#EBE6D8]/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Paper Format Tag Bar */}
        <div className="px-5 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-[#0E4D82]/10 text-[#0E4D82]">
            Tirilla Bodega 80mm
          </span>
          <span className="font-mono text-[11px] font-bold text-slate-700">
            {invoice.invoiceNumber}
          </span>
        </div>

        {/* Scrollable Receipt Preview */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-200/80 flex justify-center">
          <div
            id="thermal-purchase-printable"
            className="paper-80mm w-[72mm] max-w-[72mm] bg-white text-black p-4 shadow-md font-mono text-[11px] leading-[1.22] border border-slate-300 select-all"
          >
            {/* Store Header */}
            <div className="text-center pb-2 border-b border-dashed border-black/70">
              <p className="font-black text-xs tracking-wider uppercase">{activeBranch.name}</p>
              <p className="text-[10px]">NIT: {activeBranch.nit}</p>
              <p className="text-[10px]">{activeBranch.address}</p>
              <p className="text-[10px]">Tel: {activeBranch.phone}</p>
            </div>

            {/* Voucher Header */}
            <div className="text-center py-2 border-b border-dashed border-black/70">
              <p className="font-bold text-xs uppercase tracking-tight">ENTRADA DE COMPRAS E INSUMOS</p>
              <p className="font-black text-sm my-0.5">{invoice.invoiceNumber}</p>
              <p className="text-[10px]">Fecha: {invoice.date}</p>
            </div>

            {/* Supplier Details */}
            <div className="py-2 space-y-1 text-[10.5px] border-b border-dashed border-black/70">
              <p>
                <span className="text-slate-600 text-[9.5px]">PROVEEDOR: </span>
                <span className="font-bold uppercase">{invoice.supplierName}</span>
              </p>
              <p className="text-[10px]">NIT: {invoice.supplierNit}</p>
              <p className="text-[10px]">
                ESTADO: <span className="font-bold uppercase">{invoice.paymentStatus === 'paid' ? 'PAGADO' : 'CRÉDITO PENDIENTE'}</span>
              </p>
            </div>

            {/* Items Table */}
            <div className="py-2 border-b border-dashed border-black/70">
              <div className="grid grid-cols-12 font-bold text-[9.5px] border-b border-black/40 pb-1 mb-1">
                <span className="col-span-2">CANT</span>
                <span className="col-span-6">INSUMO</span>
                <span className="col-span-4 text-right">TOTAL</span>
              </div>
              <div className="space-y-1">
                {invoice.items.map(item => (
                  <div key={item.id} className="grid grid-cols-12 text-[10px] items-start">
                    <span className="col-span-2 font-bold">
                      {item.quantity} {item.unit}
                    </span>
                    <span className="col-span-6 leading-tight break-words">{item.name}</span>
                    <span className="col-span-4 text-right font-bold font-mono">
                      ${item.total.toLocaleString('es-CO')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="py-2 space-y-1 text-[10.5px] border-b-2 border-black">
              <div className="flex justify-between">
                <span>SUBTOTAL:</span>
                <span>${invoice.subtotal.toLocaleString('es-CO')}</span>
              </div>
              <div className="flex justify-between">
                <span>IVA (19%):</span>
                <span>${invoice.taxTotal.toLocaleString('es-CO')}</span>
              </div>
              <div className="flex justify-between font-black text-sm pt-1 border-t border-dashed border-black">
                <span>TOTAL:</span>
                <span>${invoice.totalAmount.toLocaleString('es-CO')} COP</span>
              </div>
            </div>

            {/* Signatures */}
            <div className="pt-3 pb-2 space-y-4">
              <div className="text-center pt-2">
                <div className="border-t border-black w-4/5 mx-auto mb-1"></div>
                <p className="text-[9.5px] font-bold uppercase">{invoice.receivedBy}</p>
                <p className="text-[8.5px] text-slate-600">RESPONSABLE DE BODEGA AURORA</p>
              </div>

              <div className="text-center pt-2">
                <div className="border-t border-black w-4/5 mx-auto mb-1"></div>
                <p className="text-[9.5px] font-bold uppercase">{invoice.supplierName}</p>
                <p className="text-[8.5px] text-slate-600">ENTREGA PROVEEDOR / TRANSPORTADOR</p>
              </div>
            </div>

            <div className="text-center pt-2 border-t border-dashed border-black/60 text-[8.5px] text-slate-500">
              <p>CONTROL DE INVENTARIOS Y COSTOS</p>
              <p>*** CORTE 80MM ***</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Actualización automática de stock en bodega</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cerrar
            </button>
            <button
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
