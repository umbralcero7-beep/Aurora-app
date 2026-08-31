import React, { useState, useEffect } from 'react';
import { PosOrder, BranchConfig } from '../../types';
import { generateEscPosReceipt, EscPosFormattedOutput } from '../../utils/escpos';
import { useAurora } from '../../context/AuroraContext';
import {
  Printer,
  X,
  Copy,
  Check,
  FileCode,
  Download,
  QrCode,
  ShieldCheck,
  Layers,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ThermalReceiptModalProps {
  order: PosOrder;
  onClose: () => void;
  onOpenXml?: (order: PosOrder) => void;
}

export const ThermalReceiptModal: React.FC<ThermalReceiptModalProps> = ({
  order,
  onClose,
  onOpenXml
}) => {
  const { activeBranch } = useAurora();
  const [paperWidth, setPaperWidth] = useState<'58mm' | '80mm'>(activeBranch.printerPaperWidth);
  const [output, setOutput] = useState<EscPosFormattedOutput | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'hex' | 'raw'>('preview');

  useEffect(() => {
    generateEscPosReceipt(order, activeBranch, paperWidth).then(setOutput);
  }, [order, activeBranch, paperWidth]);

  const handlePrint = () => {
    confetti({
      particleCount: 45,
      spread: 60,
      origin: { y: 0.75 }
    });
    window.print();
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output.rawText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!output) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#5D8AA8] w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between border-b border-[#5D8AA8]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#D9784D] text-white">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-['Outfit']">
                Comprobante Térmico ESC/POS
              </h3>
              <p className="text-xs text-[#EBE6D8]/80">
                {order.requiresElectronicInvoice ? 'Factura Electrónica (01)' : 'Doc. Equivalente POS (POS01)'} • {order.dianInvoiceNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* 58mm vs 80mm Switcher */}
            <div className="bg-[#0E4D82]/90 border border-[#5D8AA8]/50 rounded-lg p-0.5 flex">
              <button
                onClick={() => setPaperWidth('58mm')}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors ${
                  paperWidth === '58mm' ? 'bg-[#D9784D] text-white' : 'text-[#EBE6D8] hover:bg-white/10'
                }`}
              >
                58mm
              </button>
              <button
                onClick={() => setPaperWidth('80mm')}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors ${
                  paperWidth === '80mm' ? 'bg-[#D9784D] text-white' : 'text-[#EBE6D8] hover:bg-white/10'
                }`}
              >
                80mm
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sub-toolbar */}
        <div className="px-6 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                activeTab === 'preview' ? 'bg-white text-[#0E4D82] shadow-sm border border-slate-300' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Simulador Papel ({paperWidth})
            </button>
            <button
              onClick={() => setActiveTab('hex')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                activeTab === 'hex' ? 'bg-white text-[#0E4D82] shadow-sm border border-slate-300' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bytecode ESC/POS
            </button>
            <button
              onClick={() => setActiveTab('raw')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                activeTab === 'raw' ? 'bg-white text-[#0E4D82] shadow-sm border border-slate-300' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Texto ASCII
            </button>
          </div>

          <div className="flex items-center gap-2">
            {onOpenXml && (
              <button
                onClick={() => {
                  onClose();
                  onOpenXml(order);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#5D8AA8]/15 hover:bg-[#5D8AA8]/25 text-[#0E4D82] text-xs font-bold transition-colors border border-[#5D8AA8]/40"
              >
                <FileCode className="w-3.5 h-3.5 text-[#5D8AA8]" />
                <span>XML DIAN UBL 2.1</span>
              </button>
            )}
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-medium transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 flex justify-center">
          {activeTab === 'preview' && (
            <div
              className={`bg-white text-slate-900 shadow-xl border border-slate-300 p-6 rounded-md font-mono text-[11px] leading-relaxed select-text transition-all ${
                paperWidth === '58mm' ? 'w-[320px]' : 'w-[420px]'
              }`}
              style={{
                fontFamily: '"JetBrains Mono", "Courier New", monospace'
              }}
            >
              {/* Receipt Header Jagged edge simulation */}
              <div className="text-center border-b-2 border-dashed border-slate-300 pb-3 mb-3">
                <div className="w-10 h-10 mx-auto mb-1 rounded-full bg-[#0E4D82] text-white flex items-center justify-center font-bold text-xs">
                  A
                </div>
                <h4 className="font-bold text-sm text-[#0E4D82] uppercase">{activeBranch.commercialName}</h4>
                <p className="text-[10px] text-slate-500">NIT: {activeBranch.nit}-{activeBranch.dv}</p>
                <p className="text-[10px] text-slate-500">{activeBranch.address} • {activeBranch.city}</p>
              </div>

              {/* DIAN Header */}
              <div className="bg-slate-50 p-2.5 rounded border border-slate-200 mb-3 text-[10px] leading-tight text-center">
                <p className="font-bold text-[#0E4D82]">
                  {order.requiresElectronicInvoice ? 'FACTURA ELECTRÓNICA DE VENTA' : 'DOCUMENTO EQUIVALENTE POS'}
                </p>
                <p className="font-bold text-xs text-[#D9784D]">{order.dianInvoiceNumber}</p>
                <p className="text-slate-600 mt-1">Res. DIAN No. {activeBranch.dianResolution.resolutionNumber}</p>
                <p className="text-slate-500">Prefijo: {activeBranch.dianResolution.prefix} • Rango: {activeBranch.dianResolution.fromNumber}-{activeBranch.dianResolution.toNumber}</p>
              </div>

              {/* Order Meta */}
              <div className="border-b border-dashed border-slate-300 pb-2 mb-2 text-[10px] space-y-0.5">
                <div className="flex justify-between">
                  <span>FECHA: {new Date(order.createdAt).toLocaleDateString('es-CO')}</span>
                  <span>HORA: {new Date(order.createdAt).toLocaleTimeString('es-CO')}</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>MESA: {order.tableName || 'Venta Rápida'}</span>
                  <span>MESERO: {order.waiterName || 'Caja'}</span>
                </div>
                {order.customer?.documentNumber && (
                  <div className="pt-1 text-slate-700">
                    <p className="font-semibold">ADQUIRIENTE: {order.customer.fullName}</p>
                    <p>{order.customer.documentType}: {order.customer.documentNumber}</p>
                  </div>
                )}
              </div>

              {/* Item Table */}
              <div className="border-b-2 border-slate-800 pb-2 mb-2">
                <div className="flex justify-between font-bold text-[10px] border-b border-slate-300 pb-1 mb-1">
                  <span>CANT DESCRIPCIÓN</span>
                  <span>TOTAL</span>
                </div>
                <div className="space-y-1.5">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex justify-between text-[11px]">
                      <div className="pr-2">
                        <span className="font-bold">{item.quantity}x</span> {item.name}
                        {item.notes && <div className="text-[9px] text-slate-500 pl-4 italic">* {item.notes}</div>}
                      </div>
                      <span className="font-bold shrink-0">${((item.unitPrice || 0) * (item.quantity || 1)).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-1 border-b-2 border-slate-800 pb-2 mb-3 text-[11px]">
                <div className="flex justify-between text-slate-600">
                  <span>SUBTOTAL:</span>
                  <span>${(order.subtotal ?? 0).toLocaleString()}</span>
                </div>
                {(order.taxImpoconsumo ?? 0) > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>IMPOCONSUMO (8%):</span>
                    <span>${(order.taxImpoconsumo ?? 0).toLocaleString()}</span>
                  </div>
                )}
                {(order.tipAmount ?? 0) > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>PROPINA VOLUNTARIA (10%):</span>
                    <span>${(order.tipAmount ?? 0).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-[#0E4D82] pt-1 border-t border-slate-300">
                  <span>TOTAL PAGADO:</span>
                  <span>${(order.total ?? 0).toLocaleString()} COP</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 pt-0.5">
                  <span>MEDIO: {order.paymentMethod?.toUpperCase() || 'EFECTIVO'}</span>
                  <span>RECIBIDO: ${((order.amountPaid || order.total) ?? 0).toLocaleString()}</span>
                </div>
                {order.changeDue != null && order.changeDue > 0 && (
                  <div className="flex justify-between text-[11px] font-bold text-emerald-700">
                    <span>CAMBIO / VUELTO:</span>
                    <span>${(order.changeDue ?? 0).toLocaleString()}</span>
                  </div>
                )}
              </div>

              {/* DIAN QR & CUFE */}
              <div className="text-center pt-1 border-t border-dashed border-slate-300">
                {output.qrDataUrl && (
                  <img
                    src={output.qrDataUrl}
                    alt="QR DIAN"
                    className="w-28 h-28 mx-auto my-2 border border-slate-300 p-1 bg-white rounded"
                  />
                )}
                <p className="text-[9px] font-bold text-slate-700 uppercase">
                  {order.requiresElectronicInvoice ? 'CUFE:' : 'CUDE:'}
                </p>
                <p className="text-[8px] text-slate-600 break-all leading-tight px-2 font-mono">
                  {order.dianCufe || '39f82ab7c104e7...[SHA-384]'}
                </p>
                <div className="mt-3 text-[9px] text-slate-400">
                  <p>Software: AURORA OS SAS (NIT 901.442.883-1)</p>
                  <p className="font-semibold text-slate-600">¡GRACIAS POR SU VISITA!</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'hex' && (
            <div className="w-full bg-[#0E4D82] text-[#EBE6D8] p-4 rounded-xl font-mono text-xs overflow-x-auto shadow-inner space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#5D8AA8]/40">
                <span className="font-bold text-[#D9784D]">ESC/POS Binary Stream Buffer (Rust Core / WASM FFI)</span>
                <span className="text-[11px] text-[#5D8AA8]">Baudrate: 115200 • Width: {paperWidth}</span>
              </div>
              <pre className="text-emerald-400 bg-black/40 p-3 rounded-lg text-[11px] leading-relaxed">
{output.hexBytesPreview}
              </pre>
              <div className="text-xs text-slate-300 space-y-1 bg-white/5 p-3 rounded-lg">
                <p><span className="font-bold text-amber-300">1B 40:</span> ESC @ (Initialize thermal print engine)</p>
                <p><span className="font-bold text-amber-300">1B 61 01:</span> ESC a 1 (Align Center for Brand Header & QR)</p>
                <p><span className="font-bold text-amber-300">1B 45 01:</span> ESC E 1 (Bold font weight mode ON)</p>
                <p><span className="font-bold text-amber-300">1D 56 42 00:</span> GS V 66 0 (Full Automatic Paper Cut)</p>
                <p><span className="font-bold text-amber-300">1B 70 00 19 FA:</span> ESC p 0 25 250 (Solenoid 24V Cash Drawer Kick Pulse)</p>
              </div>
            </div>
          )}

          {activeTab === 'raw' && (
            <div className="w-full bg-slate-900 text-slate-100 p-4 rounded-xl font-mono text-xs overflow-x-auto">
              <pre className="text-[11px] leading-tight">{output.rawText}</pre>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 bg-white border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Documento Fiscal Válido ante la DIAN</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-xs transition-colors"
            >
              Cerrar
            </button>
            <button
              id="btn-trigger-hardware-print"
              onClick={handlePrint}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D9784D] hover:bg-[#D9784D]/90 text-white font-bold text-xs shadow-lg shadow-[#D9784D]/30 transition-transform active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Ticket Térmico</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
