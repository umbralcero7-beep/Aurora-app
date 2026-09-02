import React, { useState, useEffect, useMemo } from 'react';
import { PosOrder } from '../../types';
import { generateEscPosSalesReport, EscPosFormattedOutput, SalesReportFilterOptions } from '../../utils/escpos';
import { useAurora } from '../../context/AuroraContext';
import {
  Printer,
  X,
  FileSpreadsheet,
  Copy,
  Check,
  Download,
  Receipt,
  Layers,
  Sliders,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/audio';

interface ThermalSalesReportModalProps {
  orders: PosOrder[];
  reportType?: 'sales_detail' | 'report_x' | 'close_z';
  title?: string;
  cashierName?: string;
  initialFloat?: number;
  physicalCash?: number;
  notes?: string;
  onClose: () => void;
}

export const ThermalSalesReportModal: React.FC<ThermalSalesReportModalProps> = ({
  orders,
  reportType = 'sales_detail',
  title,
  cashierName,
  initialFloat,
  physicalCash,
  notes,
  onClose
}) => {
  const { activeBranch, updateBranchPrinterWidth } = useAurora();
  const [paperWidth, setPaperWidth] = useState<'58mm' | '80mm'>(activeBranch.printerPaperWidth || '80mm');
  const [includeItemBreakdown, setIncludeItemBreakdown] = useState<boolean>(true);
  const [includeInvoiceList, setIncludeInvoiceList] = useState<boolean>(reportType === 'sales_detail');
  const [copied, setCopied] = useState<boolean>(false);
  const [output, setOutput] = useState<EscPosFormattedOutput | null>(null);

  const reportOptions: SalesReportFilterOptions = useMemo(() => ({
    title,
    reportType,
    cashierName: cashierName || 'Valentina Ríos (Cajera Principal)',
    initialFloat,
    physicalCash,
    notes,
    includeItemBreakdown,
    includeInvoiceList
  }), [title, reportType, cashierName, initialFloat, physicalCash, notes, includeItemBreakdown, includeInvoiceList]);

  useEffect(() => {
    const res = generateEscPosSalesReport(orders, activeBranch, paperWidth, reportOptions);
    setOutput(res);
  }, [orders, activeBranch, paperWidth, reportOptions]);

  const handleSelectPaperWidth = (width: '58mm' | '80mm') => {
    setPaperWidth(width);
    updateBranchPrinterWidth(width);
    sounds.playBeep(520, 0.04);
  };

  const handlePrint = () => {
    sounds.playCashRegister();
    confetti({
      particleCount: 40,
      spread: 55,
      origin: { y: 0.7 }
    });
    window.print();
  };

  const handleCopyText = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output.rawText);
      setCopied(true);
      sounds.playBeep(880, 0.05);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Error copying text to clipboard', e);
    }
  };

  const handleDownloadTxt = () => {
    if (!output) return;
    const blob = new Blob([output.rawText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const directDownload = document.createElement('a');
    directDownload.href = url;
    directDownload.download = `reporte_termico_${reportType}_${paperWidth}_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(directDownload);
    directDownload.click();
    document.body.removeChild(directDownload);
    URL.revokeObjectURL(url);
    sounds.playBeep(700, 0.04);
  };

  if (!output) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* MODAL HEADER */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#0E4D82] text-white flex items-center justify-between border-b border-[#5D8AA8]/40 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-[#D9784D] text-white shrink-0">
              <Printer className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white font-['Outfit'] leading-tight truncate">
                Tirilla Térmica de Reporte
              </h3>
              <p className="text-[11px] text-[#EBE6D8]/80 truncate">
                {title || (reportType === 'report_x' ? 'Arqueo X Parcial' : reportType === 'close_z' ? 'Cierre Z Fiscal' : 'Detallado de Ventas')} • {orders.length} tickets
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Paper Size Switcher */}
            <div className="flex items-center bg-[#093357] border border-[#5D8AA8]/50 rounded-lg p-0.5">
              <button
                type="button"
                id="btn-paper-58mm"
                onClick={() => handleSelectPaperWidth('58mm')}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${
                  paperWidth === '58mm' ? 'bg-[#D9784D] text-white shadow-xs' : 'text-[#EBE6D8] hover:bg-white/10'
                }`}
                title="Papel 58mm (32 columnas - Mini POS / Lexa 58IIH)"
              >
                58mm (32c)
              </button>
              <button
                type="button"
                id="btn-paper-80mm"
                onClick={() => handleSelectPaperWidth('80mm')}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${
                  paperWidth === '80mm' ? 'bg-[#D9784D] text-white shadow-xs' : 'text-[#EBE6D8] hover:bg-white/10'
                }`}
                title="Papel estándar 80mm (48 columnas - Epson / Star / Bixolon)"
              >
                80mm (48c)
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

        {/* TOOLBAR FOR OPTIONS */}
        <div className="px-4 sm:px-6 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-bold text-slate-500 text-[11px] uppercase tracking-wider">
              Contenido:
            </span>
            <label className="flex items-center gap-1.5 cursor-pointer select-none text-slate-700 font-semibold">
              <input
                type="checkbox"
                checked={includeItemBreakdown}
                onChange={(e) => setIncludeItemBreakdown(e.target.checked)}
                className="rounded text-[#0E4D82] focus:ring-[#D9784D]"
              />
              <span>Desglose de Artículos</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer select-none text-slate-700 font-semibold">
              <input
                type="checkbox"
                checked={includeInvoiceList}
                onChange={(e) => setIncludeInvoiceList(e.target.checked)}
                className="rounded text-[#0E4D82] focus:ring-[#D9784D]"
              />
              <span>Lista de Comprobantes</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyText}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-bold transition-colors"
              title="Copiar texto monoespaciado para terminales ESC/POS"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
              <span>{copied ? '¡Copiado!' : 'Copiar Texto'}</span>
            </button>

            <button
              onClick={handleDownloadTxt}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-bold transition-colors"
              title="Descargar archivo de texto sin formato (.txt)"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Guardar .TXT</span>
            </button>
          </div>
        </div>

        {/* MODAL BODY: HIGH-CONTRAST THERMAL PAPER RECEIPT */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-200/80 flex justify-center custom-scrollbar">
          <div
            id="thermal-report-printable"
            className={`printable-ticket thermal-printable-document bg-white text-black shadow-lg border border-slate-300 p-4 rounded-xs font-mono select-text transition-all paper-${paperWidth} ${
              paperWidth === '58mm'
                ? 'w-[280px] text-[9.5px] leading-tight tracking-tighter'
                : 'w-[320px] text-[11px] leading-tight tracking-normal'
            }`}
            style={{
              fontFamily: '"JetBrains Mono", "Courier New", Courier, monospace',
              color: '#000000',
              backgroundColor: '#ffffff'
            }}
          >
            {/* Direct formatted ASCII Thermal Output */}
            <pre
              className="whitespace-pre font-mono m-0 p-0 text-black overflow-x-hidden"
              style={{
                fontFamily: '"JetBrains Mono", "Courier New", Courier, monospace',
                fontSize: paperWidth === '58mm' ? '9.5px' : '11px',
                lineHeight: paperWidth === '58mm' ? '1.15' : '1.25'
              }}
            >
              {output.rawText}
            </pre>
          </div>
        </div>

        {/* MODAL FOOTER WITH PRINT BUTTON */}
        <div className="px-4 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-mono bg-slate-200 px-2 py-0.5 rounded text-slate-700 font-bold">
              {paperWidth} • {output.columnWidth} columnas
            </span>
            <span className="hidden sm:inline">Ajuste exacto sin desbordamiento</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-colors"
            >
              Cerrar
            </button>

            <button
              type="button"
              id="btn-print-thermal-report"
              onClick={handlePrint}
              className="px-6 py-2.5 rounded-xl bg-[#0E4D82] hover:bg-[#09355b] text-white font-bold text-xs shadow-md flex items-center gap-2 transition-transform active:scale-95"
            >
              <Printer className="w-4 h-4 text-[#D9784D]" />
              <span>Imprimir Reporte Térmico ({paperWidth})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
