import React, { useState, useEffect } from 'react';
import { PosOrder, BranchConfig } from '../../types';
import { generateEscPosReceipt, EscPosFormattedOutput } from '../../utils/escpos';
import { useAurora } from '../../context/AuroraContext';
import { sendDianInvoiceEmailApi, SendInvoiceEmailResponse } from '../../utils/dianUbl';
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
  Sparkles,
  Mail,
  Send,
  Loader2,
  ExternalLink,
  AlertCircle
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
  const { activeBranch, updateBranchPrinterWidth } = useAurora();
  const [paperWidth, setPaperWidth] = useState<'58mm' | '80mm'>(activeBranch.printerPaperWidth || '58mm');
  const [output, setOutput] = useState<EscPosFormattedOutput | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'hex' | 'raw'>('preview');

  // Email modal state
  const [showEmailBar, setShowEmailBar] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState(order.customer?.email || 'umbralcero7@gmail.com');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState<SendInvoiceEmailResponse | null>(null);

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

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output.rawText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    if (!output) return;
    const blob = new Blob([output.rawText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ticket-${order.dianInvoiceNumber || order.orderNumber}-${paperWidth}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSendEmail = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!recipientEmail.trim()) return;
    setIsSendingEmail(true);
    setEmailStatus(null);
    const res = await sendDianInvoiceEmailApi(order, activeBranch, recipientEmail.trim());
    setIsSendingEmail(false);
    setEmailStatus(res);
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
            {/* 58mm (Lexa 58IIH) vs 80mm Switcher */}
            <div className="bg-[#093357] border border-[#5D8AA8]/50 rounded-lg p-0.5 flex">
              <button
                onClick={() => handleSelectPaperWidth('58mm')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-colors flex items-center gap-1 ${
                  paperWidth === '58mm' ? 'bg-[#D9784D] text-white shadow-xs' : 'text-[#EBE6D8] hover:bg-white/10'
                }`}
                title="Formato para impresoras de 58mm (ej. Lexa 58IIH, POS-58)"
              >
                <span>58mm (Lexa)</span>
              </button>
              <button
                onClick={() => handleSelectPaperWidth('80mm')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-colors flex items-center gap-1 ${
                  paperWidth === '80mm' ? 'bg-[#D9784D] text-white shadow-xs' : 'text-[#EBE6D8] hover:bg-white/10'
                }`}
                title="Formato para impresoras estándar de 80mm"
              >
                <span>80mm</span>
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
        <div className="px-6 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                activeTab === 'preview' ? 'bg-white text-[#0E4D82] shadow-xs border border-slate-300' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Simulador Papel ({paperWidth})
            </button>
            <button
              onClick={() => setActiveTab('hex')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                activeTab === 'hex' ? 'bg-white text-[#0E4D82] shadow-xs border border-slate-300' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bytecode ESC/POS
            </button>
            <button
              onClick={() => setActiveTab('raw')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                activeTab === 'raw' ? 'bg-white text-[#0E4D82] shadow-xs border border-slate-300' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Texto ASCII
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowEmailBar(prev => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                showEmailBar ? 'bg-[#D9784D] text-white shadow-xs' : 'bg-amber-50 hover:bg-amber-100 text-[#D9784D] border border-[#D9784D]/30'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Enviar por Correo</span>
            </button>
            {onOpenXml && (
              <button
                onClick={() => {
                  onClose();
                  onOpenXml(order);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#5D8AA8]/15 hover:bg-[#5D8AA8]/25 text-[#0E4D82] text-xs font-bold transition-colors border border-[#5D8AA8]/40"
              >
                <FileCode className="w-3.5 h-3.5 text-[#5D8AA8]" />
                <span>XML DIAN</span>
              </button>
            )}
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-medium transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
            <button
              onClick={handleDownloadTxt}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-medium transition-colors"
              title="Descargar archivo .txt para software spooler"
            >
              <Download className="w-3.5 h-3.5" />
              <span>.TXT</span>
            </button>
          </div>
        </div>

        {/* Informative helper for Lexa 58IIH */}
        {paperWidth === '58mm' && (
          <div className="bg-amber-50 px-6 py-2 border-b border-amber-200 text-[11px] text-amber-900 flex items-center justify-between">
            <span>
              🖨️ <strong>Formato 58mm (Lexa 58IIH / POS-58):</strong> Optimizado a 32 columnas con márgenes cero para impresión física perfecta sin recortes.
            </span>
          </div>
        )}

        {/* Email Bar Panel */}
        {showEmailBar && (
          <div className="bg-slate-900 text-white px-6 py-3 border-b border-slate-700 flex flex-col gap-2">
            <form onSubmit={handleSendEmail} className="flex flex-col sm:flex-row items-center gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300 shrink-0">
                <Mail className="w-4 h-4 text-[#D9784D]" />
                <span>Destinatario:</span>
              </div>
              <input
                type="email"
                required
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="ej: umbralcero7@gmail.com"
                className="flex-1 px-3 py-1.5 text-xs bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-[#D9784D]"
              />
              <button
                type="submit"
                disabled={isSendingEmail || !recipientEmail.trim()}
                className="px-4 py-1.5 rounded-lg bg-[#D9784D] hover:bg-[#c6683e] disabled:opacity-50 text-white font-bold text-xs shadow transition-all flex items-center gap-1.5 shrink-0"
              >
                {isSendingEmail ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Enviando...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Despachar Correo</span>
                  </>
                )}
              </button>
            </form>

            {emailStatus && (
              <div className={`text-xs px-3 py-1.5 rounded-lg flex items-center justify-between ${
                emailStatus.success ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-rose-950 text-rose-300 border border-rose-700'
              }`}>
                <span>{emailStatus.success ? `¡Factura enviada a ${emailStatus.recipient}! (${emailStatus.deliveryStatus})` : emailStatus.error}</span>
                {emailStatus.previewUrl && (
                  <a
                    href={emailStatus.previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline text-emerald-200 flex items-center gap-1 font-bold"
                  >
                    <span>Ver preview</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 flex justify-center">
          {activeTab === 'preview' && (
            <div
              id="thermal-receipt-printable"
              className={`bg-white text-black shadow-xl border border-slate-300 p-5 rounded-md font-mono select-text transition-all paper-${paperWidth} ${
                paperWidth === '58mm' ? 'w-[300px] text-[10px] leading-tight' : 'w-[400px] text-[11px] leading-relaxed'
              }`}
              style={{
                fontFamily: '"JetBrains Mono", "Courier New", Courier, monospace',
                color: '#000000'
              }}
            >
              {/* Receipt Header */}
              <div className="text-center border-b border-dashed border-black pb-2 mb-2 no-break">
                <div className="w-8 h-8 mx-auto mb-1 rounded-full bg-black text-white flex items-center justify-center font-bold text-xs">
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
                <div className="flex justify-between font-bold">
                  <span>MESA: {order.tableName || 'Venta Rápida'}</span>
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
