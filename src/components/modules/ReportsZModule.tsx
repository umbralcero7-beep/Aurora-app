import React, { useState, useMemo } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { PosOrder, ZReportClose } from '../../types';
import {
  FileSpreadsheet,
  Printer,
  Calendar,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  Download,
  Receipt,
  Layers,
  Sparkles,
  AlertCircle,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  User,
  Users,
  CreditCard,
  Banknote,
  QrCode,
  FileCode,
  Eye,
  RefreshCw,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  Flame,
  UtensilsCrossed,
  Wine,
  Cake,
  Hash,
  Store,
  Bike
} from 'lucide-react';
import { DianXmlModal } from '../common/DianXmlModal';
import { ThermalSalesReportModal } from '../common/ThermalSalesReportModal';
import { generateEscPosSalesReport } from '../../utils/escpos';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/audio';
import { exportToCsvWithBom, exportToExcelXmlCop, ExcelColumn } from '../../utils/excelExport';

export const ReportsZModule: React.FC = () => {
  const {
    zReports,
    generateZReport,
    completedOrders,
    activeBranch,
    deliveries,
    setViewingReceiptOrder
  } = useAurora();

  // Active Main Tab
  const [activeTab, setActiveTab] = useState<'sales_detail' | 'report_x' | 'close_z'>('sales_detail');

  // Sales Detail Filters & Search
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [docTypeFilter, setDocTypeFilter] = useState<'all' | 'fe' | 'pos'>('all');
  const [channelFilter, setChannelFilter] = useState<'all' | 'dine_in' | 'takeaway' | 'delivery'>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // XML Modal state
  const [selectedXmlOrder, setSelectedXmlOrder] = useState<PosOrder | null>(null);

  // Thermal Sales Report Modal State
  const [thermalModalConfig, setThermalModalConfig] = useState<{
    isOpen: boolean;
    orders: PosOrder[];
    reportType: 'sales_detail' | 'report_x' | 'close_z';
    title?: string;
    cashierName?: string;
    initialFloat?: number;
    physicalCash?: number;
    notes?: string;
  }>({
    isOpen: false,
    orders: [],
    reportType: 'sales_detail'
  });

  // Report X (Arqueo Parcial) State
  const [reportXInitialFloat, setReportXInitialFloat] = useState<number>(200000);
  const [reportXPhysicalCash, setReportXPhysicalCash] = useState<number>(520000);
  const [reportXCashier, setReportXCashier] = useState<string>('Valentina Ríos (Cajera Principal)');

  // Close Z State
  const [zCashierName, setZCashierName] = useState<string>('Valentina Ríos (Cajera Principal)');
  const [zInitialFloat, setZInitialFloat] = useState<number>(200000);
  const [zActualCashInDrawer, setZActualCashInDrawer] = useState<number>(520000);
  const [zNotes, setZNotes] = useState<string>('Cierre fiscal de jornada sin descuadres de caja.');
  const [generatedZNotice, setGeneratedZNotice] = useState<string | null>(null);

  // Global KPIs from all completed orders
  const totalGrossSales = useMemo(() => completedOrders.reduce((acc, o) => acc + o.total, 0), [completedOrders]);
  const totalImpoconsumo = useMemo(() => completedOrders.reduce((acc, o) => acc + o.taxImpoconsumo, 0), [completedOrders]);
  const totalTips = useMemo(() => completedOrders.reduce((acc, o) => acc + o.tipAmount, 0), [completedOrders]);
  const totalNet = totalGrossSales - totalImpoconsumo - totalTips;

  const totalCash = useMemo(() => completedOrders.filter(o => o.paymentMethod === 'efectivo').reduce((acc, o) => acc + o.total, 0), [completedOrders]);
  const totalCards = useMemo(() => completedOrders.filter(o => o.paymentMethod === 'datafono' || o.paymentMethod === 'tarjeta_bold').reduce((acc, o) => acc + o.total, 0), [completedOrders]);
  const totalTransfers = useMemo(() => completedOrders.filter(o => o.paymentMethod === 'transferencia_bancolombia' || o.paymentMethod === 'nequi' || o.paymentMethod === 'daviplata').reduce((acc, o) => acc + o.total, 0), [completedOrders]);

  // Filtered Sales List
  const filteredOrders = useMemo(() => {
    return completedOrders.filter(order => {
      // Search term
      const matchesSearch =
        searchTerm === '' ||
        order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.dianInvoiceNumber && order.dianInvoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (order.tableName && order.tableName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (order.customer?.fullName && order.customer.fullName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (order.customer?.documentNumber && order.customer.documentNumber.includes(searchTerm)) ||
        (order.waiterName && order.waiterName.toLowerCase().includes(searchTerm.toLowerCase()));

      // Payment Filter
      const matchesPayment =
        paymentFilter === 'all' ||
        (paymentFilter === 'efectivo' && order.paymentMethod === 'efectivo') ||
        (paymentFilter === 'datafono' && (order.paymentMethod === 'datafono' || order.paymentMethod === 'tarjeta_bold')) ||
        (paymentFilter === 'transferencias' && (order.paymentMethod === 'transferencia_bancolombia' || order.paymentMethod === 'nequi' || order.paymentMethod === 'daviplata'));

      // Doc Type
      const matchesDocType =
        docTypeFilter === 'all' ||
        (docTypeFilter === 'fe' && order.requiresElectronicInvoice) ||
        (docTypeFilter === 'pos' && !order.requiresElectronicInvoice);

      // Channel Filter
      const matchesChannel =
        channelFilter === 'all' || order.orderType === channelFilter;

      return matchesSearch && matchesPayment && matchesDocType && matchesChannel;
    });
  }, [completedOrders, searchTerm, paymentFilter, docTypeFilter, channelFilter]);

  // Filtered totals
  const filteredGross = useMemo(() => filteredOrders.reduce((acc, o) => acc + o.total, 0), [filteredOrders]);
  const filteredImpoconsumo = useMemo(() => filteredOrders.reduce((acc, o) => acc + o.taxImpoconsumo, 0), [filteredOrders]);
  const filteredTips = useMemo(() => filteredOrders.reduce((acc, o) => acc + o.tipAmount, 0), [filteredOrders]);

  // Breakdown by Station for Report X
  const itemsByStation = useMemo((): Record<string, { count: number; total: number; name: string }> => {
    const counts: Record<string, { count: number; total: number; name: string }> = {
      parrilla: { count: 0, total: 0, name: 'Parrilla & Asados' },
      cocina_caliente: { count: 0, total: 0, name: 'Cocina Caliente' },
      barra_bebidas: { count: 0, total: 0, name: 'Barra & Bebidas' },
      postres: { count: 0, total: 0, name: 'Repostería & Postres' }
    };

    completedOrders.forEach(o => {
      o.items.forEach(it => {
        const st = it.station || 'cocina_caliente';
        if (!counts[st]) {
          counts[st] = { count: 0, total: 0, name: st };
        }
        counts[st].count += it.quantity;
        counts[st].total += it.unitPrice * it.quantity;
      });
    });

    return counts;
  }, [completedOrders]);

  // Report X Cash Calculation
  const reportXExpectedCash = reportXInitialFloat + totalCash;
  const reportXCashDifference = reportXPhysicalCash - reportXExpectedCash;

  // CSV Export Handler with UTF-8 BOM and Semicolon delimiter (Excel Windows Standard)
  const handleExportCsv = () => {
    sounds.playBeep(880, 0.05);
    const headers = [
      'Consecutivo',
      'Fecha y Hora',
      'Tipo Documento',
      'Canal / Mesa',
      'Cliente',
      'Documento / NIT',
      'Mesero',
      'Subtotal (COP)',
      'Impoconsumo 8% (COP)',
      'Propina 10% (COP)',
      'Total Facturado (COP)',
      'Medio de Pago',
      'CUFE / UUID DIAN'
    ];

    const rows = filteredOrders.map(o => [
      o.dianInvoiceNumber || o.orderNumber,
      new Date(o.createdAt).toLocaleString('es-CO'),
      o.requiresElectronicInvoice ? 'Factura Electrónica (01)' : 'Documento POS (POS01)',
      o.tableName || o.orderType,
      o.customer?.fullName || 'Consumidor Final',
      o.customer?.documentNumber || '222222222222',
      o.waiterName || 'Caja',
      Math.round(o.subtotal),
      Math.round(o.taxImpoconsumo),
      Math.round(o.tipAmount),
      Math.round(o.total),
      o.paymentMethod || 'Efectivo',
      o.dianCufe || 'N/A'
    ]);

    exportToCsvWithBom({
      filename: `Detallado_Ventas_${activeBranch.code}_${new Date().toISOString().split('T')[0]}`,
      headers,
      rows
    });

    confetti({
      particleCount: 35,
      spread: 60,
      origin: { y: 0.6 }
    });
  };

  // Binary / XML Excel (.xlsx) Export Handler with Colombian Peso cell styling
  const handleExportExcel = () => {
    sounds.playBeep(920, 0.05);
    const columns: ExcelColumn[] = [
      { header: 'Consecutivo', type: 'string', width: 110 },
      { header: 'Fecha y Hora', type: 'date', width: 140 },
      { header: 'Tipo Documento', type: 'string', width: 170 },
      { header: 'Canal / Mesa', type: 'string', width: 110 },
      { header: 'Cliente', type: 'string', width: 160 },
      { header: 'Documento / NIT', type: 'string', width: 120 },
      { header: 'Mesero', type: 'string', width: 110 },
      { header: 'Subtotal', type: 'currency', width: 120 },
      { header: 'Impoconsumo (8%)', type: 'currency', width: 120 },
      { header: 'Propina (10%)', type: 'currency', width: 110 },
      { header: 'Total Facturado', type: 'currency', width: 130 },
      { header: 'Medio de Pago', type: 'string', width: 110 },
      { header: 'CUFE / UUID DIAN', type: 'string', width: 220 }
    ];

    const rows = filteredOrders.map(o => [
      o.dianInvoiceNumber || o.orderNumber,
      new Date(o.createdAt).toLocaleString('es-CO'),
      o.requiresElectronicInvoice ? 'Factura Electrónica (01)' : 'Documento POS (POS01)',
      o.tableName || o.orderType,
      o.customer?.fullName || 'Consumidor Final',
      o.customer?.documentNumber || '222222222222',
      o.waiterName || 'Caja',
      o.subtotal,
      o.taxImpoconsumo,
      o.tipAmount,
      o.total,
      o.paymentMethod || 'Efectivo',
      o.dianCufe || 'N/A'
    ]);

    exportToExcelXmlCop({
      filename: `Reporte_Ventas_${activeBranch.code}_${new Date().toISOString().split('T')[0]}`,
      sheetName: `Ventas ${activeBranch.code}`,
      columns,
      rows
    });

    confetti({
      particleCount: 40,
      spread: 65,
      origin: { y: 0.6 }
    });
  };

  const handleGenerateZReport = () => {
    const newZ = generateZReport(zCashierName, zActualCashInDrawer, zInitialFloat, zNotes);
    setGeneratedZNotice(`¡Cierre Z ${newZ.consecutiveNumber} emitido y firmado fiscalmente!`);
    setTimeout(() => setGeneratedZNotice(null), 5000);
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  return (
    <div className="h-full flex flex-col p-4 md:p-6 overflow-y-auto bg-[#EBE6D8] space-y-5 select-none custom-scrollbar min-h-0">
      {/* Top Banner Header */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-[#5D8AA8]/40 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#0E4D82] text-white shadow-md">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-['Outfit'] font-black text-xl text-[#0E4D82]">
                Reportes, Detalle de Ventas & Cierres Fiscales (DIAN)
              </h2>
              <span className="text-[11px] bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-2.5 py-0.5 rounded-full">
                Resolución DIAN No. {activeBranch.dianResolution.resolutionNumber}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Sucursal: <strong>{activeBranch.name}</strong> • Prefijo: <strong>{activeBranch.dianResolution.prefix}</strong> • Ambiente: <strong>{activeBranch.dianResolution.environment.toUpperCase()}</strong>
            </p>
          </div>
        </div>

        {/* Global Quick Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            id="btn-print-thermal-sales-report"
            onClick={() => {
              sounds.playBeep(650, 0.03);
              setThermalModalConfig({
                isOpen: true,
                orders: filteredOrders,
                reportType: 'sales_detail',
                title: 'DETALLADO DE VENTAS POS',
                cashierName: 'Valentina Ríos (Cajera Principal)'
              });
            }}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#0E4D82] bg-[#0E4D82] hover:bg-[#09355b] text-white text-xs font-bold shadow-sm transition-transform active:scale-95"
            title="Imprimir tirilla térmica optimizada para 58mm y 80mm con columnas limpias y separadores punteados"
          >
            <Printer className="w-4 h-4 text-[#D9784D]" />
            <span>Tirilla Térmica (58/80mm)</span>
          </button>
          <button
            id="btn-export-sales-csv"
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold shadow-xs transition-colors"
            title="Exportar archivo .CSV con encabezado UTF-8 BOM y delimitador estándar punto y coma (;)"
          >
            <Download className="w-4 h-4 text-emerald-700" />
            <span>CSV (UTF-8 BOM ;)</span>
          </button>
          <button
            id="btn-export-sales-excel"
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold shadow-xs transition-colors"
            title="Exportar archivo Excel (.xlsx) con celdas formateadas en Pesos Colombianos COP ($)"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Excel (.xlsx COP)</span>
          </button>
        </div>
      </div>

      {/* Main View Selector Navigation Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-white rounded-2xl border border-[#5D8AA8]/30 shadow-xs">
        <button
          id="tab-sales-detail"
          onClick={() => {
            sounds.playBeep(600, 0.02);
            setActiveTab('sales_detail');
          }}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
            activeTab === 'sales_detail'
              ? 'bg-[#0E4D82] text-white shadow-md font-black'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>1. Detallado de Ventas & Facturas ({completedOrders.length})</span>
        </button>

        <button
          id="tab-report-x"
          onClick={() => {
            sounds.playBeep(600, 0.02);
            setActiveTab('report_x');
          }}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
            activeTab === 'report_x'
              ? 'bg-[#D9784D] text-white shadow-md font-black'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>2. Reporte X (Arqueo Parcial en Vivo)</span>
        </button>

        <button
          id="tab-close-z"
          onClick={() => {
            sounds.playBeep(600, 0.02);
            setActiveTab('close_z');
          }}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
            activeTab === 'close_z'
              ? 'bg-[#082E50] text-white shadow-md font-black'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>3. Cierre Z Fiscal Diario (DIAN)</span>
        </button>
      </div>

      {/* Notice Banner when Z Report is created */}
      {generatedZNotice && (
        <div className="bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-md flex items-center justify-between text-xs font-bold animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            <span>{generatedZNotice}</span>
          </div>
          <span className="bg-black/20 px-2 py-0.5 rounded font-mono">Consolidado Guardado</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: DETALLADO DE VENTAS                                               */}
      {/* ========================================================================= */}
      {activeTab === 'sales_detail' && (
        <div className="space-y-5 animate-in fade-in duration-200">
          {/* Summary KPIs Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="bg-white p-4 rounded-2xl border border-[#5D8AA8]/40 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Ventas Brutas</span>
              <p className="text-xl font-black text-[#0E4D82] mt-1 font-['Outfit']">
                ${filteredGross.toLocaleString('es-CO')} COP
              </p>
              <span className="text-[10px] text-emerald-600 font-semibold">{filteredOrders.length} transacciones</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-[#5D8AA8]/40 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Impoconsumo (8% DIAN)</span>
              <p className="text-xl font-black text-[#D9784D] mt-1 font-['Outfit']">
                ${filteredImpoconsumo.toLocaleString('es-CO')} COP
              </p>
              <span className="text-[10px] text-slate-500">Impuesto al consumo</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-[#5D8AA8]/40 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Propinas (10% Vol.)</span>
              <p className="text-xl font-black text-[#5D8AA8] mt-1 font-['Outfit']">
                ${filteredTips.toLocaleString('es-CO')} COP
              </p>
              <span className="text-[10px] text-slate-500">Servicio voluntario</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-[#5D8AA8]/40 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Recaudo Efectivo</span>
              <p className="text-xl font-black text-slate-800 mt-1 font-['Outfit']">
                ${totalCash.toLocaleString('es-CO')} COP
              </p>
              <span className="text-[10px] text-slate-500">En caja registradora</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-[#5D8AA8]/40 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Tarjetas & QR Bancos</span>
              <p className="text-xl font-black text-blue-700 mt-1 font-['Outfit']">
                ${(totalCards + totalTransfers).toLocaleString('es-CO')} COP
              </p>
              <span className="text-[10px] text-slate-500">Datafono / Bancolombia / Nequi</span>
            </div>
          </div>

          {/* Filters and Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-[#5D8AA8]/40 shadow-xs flex flex-wrap items-center justify-between gap-3">
            {/* Search Input */}
            <div className="flex-1 min-w-[240px] relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por Factura, Mesa, Cliente, NIT o Mesero..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs text-[#0E4D82] focus:ring-2 focus:ring-[#D9784D]"
              />
            </div>

            {/* Filter Buttons Group */}
            <div className="flex items-center gap-2 flex-wrap text-xs">
              {/* Doc Type Selector */}
              <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  onClick={() => setDocTypeFilter('all')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                    docTypeFilter === 'all' ? 'bg-[#0E4D82] text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Todos
                </button>
                <button
                  onClick={() => setDocTypeFilter('fe')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                    docTypeFilter === 'fe' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Electrónica (FE)
                </button>
                <button
                  onClick={() => setDocTypeFilter('pos')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                    docTypeFilter === 'pos' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  POS
                </button>
              </div>

              {/* Payment Filter */}
              <select
                value={paymentFilter}
                onChange={e => setPaymentFilter(e.target.value)}
                className="py-1.5 px-3 border border-slate-300 rounded-xl font-bold text-slate-700 bg-white text-xs focus:ring-2 focus:ring-[#D9784D]"
              >
                <option value="all">💳 Todos los Medios</option>
                <option value="efectivo">💵 Efectivo</option>
                <option value="datafono">💳 Datáfono / Tarjeta</option>
                <option value="transferencias">📱 Bancolombia / Nequi</option>
              </select>

              {/* Channel Filter */}
              <select
                value={channelFilter}
                onChange={e => setChannelFilter(e.target.value as any)}
                className="py-1.5 px-3 border border-slate-300 rounded-xl font-bold text-slate-700 bg-white text-xs focus:ring-2 focus:ring-[#D9784D]"
              >
                <option value="all">🍽️ Todos los Canales</option>
                <option value="dine_in">Mesa / Salón</option>
                <option value="takeaway">Para Llevar / Barra</option>
                <option value="delivery">Domicilio</option>
              </select>

              {(searchTerm !== '' || paymentFilter !== 'all' || docTypeFilter !== 'all' || channelFilter !== 'all') && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setPaymentFilter('all');
                    setDocTypeFilter('all');
                    setChannelFilter('all');
                  }}
                  className="p-2 text-slate-500 hover:text-red-600 transition-colors"
                  title="Restablecer Filtros"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Sales Detailed Table */}
          <div className="bg-white rounded-2xl border border-[#5D8AA8]/40 shadow-sm overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/90 text-slate-700 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-3.5">Factura / Orden</th>
                    <th className="py-3 px-3">Hora / Fecha</th>
                    <th className="py-3 px-3">Canal / Mesa</th>
                    <th className="py-3 px-3">Cliente / NIT</th>
                    <th className="py-3 px-3">Mesero</th>
                    <th className="py-3 px-3 text-right">Subtotal</th>
                    <th className="py-3 px-3 text-right">Impoconsumo</th>
                    <th className="py-3 px-3 text-right">Propina</th>
                    <th className="py-3 px-3 text-right">Total Facturado</th>
                    <th className="py-3 px-3 text-center">Medio Pago</th>
                    <th className="py-3 px-3 text-center">Estado DIAN</th>
                    <th className="py-3 px-3.5 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={12} className="py-12 text-center text-slate-400">
                        <Receipt className="w-12 h-12 mx-auto opacity-30 text-[#0E4D82] mb-2" />
                        <p className="font-bold text-sm text-slate-600">No se encontraron ventas con los filtros aplicados.</p>
                        <p className="text-xs text-slate-400">Prueba ajustando los criterios de búsqueda o registra una venta en el POS.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map(order => {
                      const isExpanded = expandedOrderId === order.id;
                      const isFe = order.requiresElectronicInvoice;

                      return (
                        <React.Fragment key={order.id}>
                          <tr className={`hover:bg-slate-50 transition-colors ${isExpanded ? 'bg-amber-50/40' : ''}`}>
                            {/* Invoice / Consecutive */}
                            <td className="py-3 px-3.5">
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                                  className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
                                  title="Ver ítems comprados"
                                >
                                  {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                </button>
                                <div>
                                  <span className="font-mono font-black text-xs text-[#0E4D82] block">
                                    {order.dianInvoiceNumber || order.orderNumber}
                                  </span>
                                  <span className={`inline-block text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                                    isFe ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                                  }`}>
                                    {isFe ? 'Electrónica 01' : 'POS01'}
                                  </span>
                                </div>
                              </div>
                            </td>

                            {/* Time / Date */}
                            <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                              <div className="font-medium text-[11px]">
                                {new Date(order.createdAt).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                              </div>
                              <span className="text-[10px] text-slate-400 block">
                                {new Date(order.createdAt).toLocaleDateString('es-CO')}
                              </span>
                            </td>

                            {/* Channel / Table */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="flex items-center gap-1 font-bold text-slate-800">
                                {order.orderType === 'dine_in' && <Store className="w-3.5 h-3.5 text-[#0E4D82]" />}
                                {order.orderType === 'delivery' && <Bike className="w-3.5 h-3.5 text-[#D9784D]" />}
                                <span>{order.tableName || (order.orderType === 'delivery' ? 'Domicilio' : 'Para Llevar')}</span>
                              </div>
                              {order.guestsCount && (
                                <span className="text-[10px] text-slate-500 font-mono">
                                  {order.guestsCount} Pax
                                </span>
                              )}
                            </td>

                            {/* Customer / NIT */}
                            <td className="py-3 px-3">
                              <div className="font-bold text-slate-800 truncate max-w-[160px]" title={order.customer?.fullName}>
                                {order.customer?.fullName || 'Consumidor Final'}
                              </div>
                              <span className="text-[10px] font-mono text-slate-400 block">
                                {order.customer?.documentType || 'CC'}: {order.customer?.documentNumber || '222222222222'}
                              </span>
                            </td>

                            {/* Waiter */}
                            <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                              <span className="text-[11px] font-medium">{order.waiterName || 'Cajero'}</span>
                            </td>

                            {/* Subtotal */}
                            <td className="py-3 px-3 text-right font-mono font-medium text-slate-700">
                              ${order.subtotal.toLocaleString('es-CO')}
                            </td>

                            {/* Impoconsumo */}
                            <td className="py-3 px-3 text-right font-mono font-bold text-[#D9784D]">
                              ${order.taxImpoconsumo.toLocaleString('es-CO')}
                            </td>

                            {/* Tip */}
                            <td className="py-3 px-3 text-right font-mono font-medium text-[#5D8AA8]">
                              ${order.tipAmount.toLocaleString('es-CO')}
                            </td>

                            {/* Total */}
                            <td className="py-3 px-3 text-right font-mono font-black text-sm text-[#0E4D82]">
                              ${order.total.toLocaleString('es-CO')}
                            </td>

                            {/* Payment Method */}
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                order.paymentMethod === 'efectivo'
                                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                  : order.paymentMethod === 'datafono' || order.paymentMethod === 'tarjeta_bold'
                                  ? 'bg-blue-100 text-blue-900 border border-blue-300'
                                  : 'bg-purple-100 text-purple-900 border border-purple-300'
                              }`}>
                                {order.paymentMethod === 'efectivo' && <Banknote className="w-3 h-3" />}
                                {(order.paymentMethod === 'datafono' || order.paymentMethod === 'tarjeta_bold') && <CreditCard className="w-3 h-3" />}
                                {(order.paymentMethod === 'transferencia_bancolombia' || order.paymentMethod === 'nequi' || order.paymentMethod === 'daviplata') && <QrCode className="w-3 h-3" />}
                                <span className="capitalize">{order.paymentMethod ? order.paymentMethod.replace('_', ' ') : 'Efectivo'}</span>
                              </span>
                            </td>

                            {/* DIAN Status */}
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full font-bold">
                                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                <span>Aprobado DIAN</span>
                              </span>
                            </td>

                            {/* Actions */}
                            <td className="py-3 px-3.5 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => setViewingReceiptOrder(order)}
                                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-[#0E4D82] hover:text-white text-slate-700 transition-colors"
                                  title="Ver Tirilla Térmica POS (80mm)"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                </button>
                                {isFe && (
                                  <button
                                    onClick={() => setSelectedXmlOrder(order)}
                                    className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-800 transition-colors border border-emerald-200"
                                    title="Ver XML UBL 2.1 & CUFE"
                                  >
                                    <FileCode className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>

                          {/* Expanded Items Breakdown Row */}
                          {isExpanded && (
                            <tr className="bg-amber-50/60">
                              <td colSpan={12} className="p-3.5 border-t border-b border-amber-200">
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                                    <span>🍽️ Platos e Ítems Consumidos en la Orden ({order.items.length} líneas):</span>
                                    {order.dianCufe && (
                                      <span className="font-mono text-[10px] text-slate-500 truncate max-w-md">
                                        CUFE: {order.dianCufe}
                                      </span>
                                    )}
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                                    {order.items.map(it => (
                                      <div
                                        key={it.id}
                                        className="bg-white p-2.5 rounded-xl border border-slate-200 text-xs flex items-center justify-between shadow-2xs"
                                      >
                                        <div>
                                          <div className="font-bold text-slate-800 flex items-center gap-1.5">
                                            <span className="font-mono font-black text-xs text-[#0E4D82] bg-slate-100 px-1.5 py-0.2 rounded">
                                              {it.quantity}x
                                            </span>
                                            <span>{it.name}</span>
                                          </div>
                                          {it.notes && (
                                            <span className="text-[10px] text-[#D9784D] italic block">
                                              Nota: {it.notes}
                                            </span>
                                          )}
                                        </div>
                                        <span className="font-mono font-bold text-slate-700 shrink-0 ml-2">
                                          ${(it.unitPrice * it.quantity).toLocaleString('es-CO')}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer with Summary */}
            <div className="bg-slate-100 px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between text-xs font-bold text-slate-700 gap-2">
              <span>Mostrando {filteredOrders.length} de {completedOrders.length} transacciones totales</span>
              <div className="flex items-center gap-4">
                <span>Subtotal: ${(filteredGross - filteredImpoconsumo - filteredTips).toLocaleString('es-CO')}</span>
                <span className="text-[#D9784D]">Impoconsumo (8%): ${filteredImpoconsumo.toLocaleString('es-CO')}</span>
                <span className="text-[#0E4D82] font-black text-sm">Total: ${filteredGross.toLocaleString('es-CO')} COP</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: REPORTE X (ARQUEO PARCIAL EN VIVO)                                */}
      {/* ========================================================================= */}
      {activeTab === 'report_x' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Header Explanation */}
          <div className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/40 shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-[#D9784D] text-white shadow-md">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-['Outfit'] font-black text-lg text-[#0E4D82]">
                  Reporte X de Arqueo Parcial en Vivo (Corte Acumulado)
                </h3>
                <p className="text-xs text-slate-500">
                  Consulta de auditoría y arqueo de caja sin cerrar la jornada fiscal. Ideal para cambios de turno o control en vivo.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="btn-print-report-x"
                onClick={() => {
                  sounds.playBeep(650, 0.03);
                  setThermalModalConfig({
                    isOpen: true,
                    orders: completedOrders,
                    reportType: 'report_x',
                    title: 'REPORTE X - ARQUEO EN VIVO',
                    cashierName: reportXCashier,
                    initialFloat: reportXInitialFloat,
                    physicalCash: reportXPhysicalCash,
                    notes: `Arqueo en vivo: Diferencia ${reportXCashDifference >= 0 ? '+' : ''}$${reportXCashDifference.toLocaleString('es-CO')} COP`
                  });
                }}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0E4D82] hover:bg-[#0E4D82]/90 text-white text-xs font-bold shadow-md transition-transform active:scale-95"
              >
                <Printer className="w-4 h-4 text-[#D9784D]" />
                <span>Imprimir Tirilla Reporte X (58/80mm)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Cash Count & Discrepancy Calculator */}
            <div className="bg-white p-6 rounded-2xl border border-[#5D8AA8]/40 shadow-xs space-y-5">
              <h4 className="font-['Outfit'] font-bold text-base text-[#0E4D82] flex items-center gap-2 border-b border-slate-200 pb-3">
                <Banknote className="w-5 h-5 text-emerald-600" />
                <span>Cuadre de Efectivo en Gaveta</span>
              </h4>

              <div>
                <label className="text-xs font-bold text-[#0E4D82] block mb-1">Responsable del Arqueo</label>
                <input
                  type="text"
                  value={reportXCashier}
                  onChange={e => setReportXCashier(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs text-[#0E4D82] focus:ring-2 focus:ring-[#D9784D]"
                />
              </div>

              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold">Base Inicial de Caja:</span>
                  <input
                    type="number"
                    value={reportXInitialFloat}
                    onChange={e => setReportXInitialFloat(Number(e.target.value))}
                    className="w-32 p-1.5 border border-slate-300 rounded-lg text-right font-mono font-bold text-xs"
                  />
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold">(+) Ventas en Efectivo:</span>
                  <span className="font-mono font-bold text-slate-800">${totalCash.toLocaleString('es-CO')}</span>
                </div>

                <div className="pt-2 border-t border-slate-300 flex justify-between items-center text-slate-900 font-bold">
                  <span>(=) Efectivo Esperado en Caja:</span>
                  <span className="font-mono font-black text-sm text-[#0E4D82]">${reportXExpectedCash.toLocaleString('es-CO')}</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                  Efectivo Físico Contado en Gaveta ($)
                </label>
                <input
                  type="number"
                  value={reportXPhysicalCash}
                  onChange={e => setReportXPhysicalCash(Number(e.target.value))}
                  className="w-full p-3 border-2 border-[#5D8AA8] rounded-xl font-mono text-base font-black text-[#0E4D82] focus:ring-2 focus:ring-[#D9784D]"
                />
              </div>

              {/* Difference Badge */}
              <div
                className={`p-3.5 rounded-xl border-2 text-xs font-bold flex items-center justify-between ${
                  Math.abs(reportXCashDifference) === 0
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : reportXCashDifference > 0
                    ? 'bg-blue-50 border-blue-400 text-blue-950'
                    : 'bg-red-50 border-red-400 text-red-950'
                }`}
              >
                <div className="flex items-center gap-2">
                  {Math.abs(reportXCashDifference) === 0 ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-amber-600" />
                  )}
                  <div>
                    <span className="block font-black">
                      {Math.abs(reportXCashDifference) === 0
                        ? 'Caja Perfectamente Cuadrada'
                        : reportXCashDifference > 0
                        ? 'Sobrante de Caja'
                        : 'Faltante de Caja'}
                    </span>
                    <span className="text-[10px] font-normal opacity-80">
                      Diferencia = Contado - Esperado
                    </span>
                  </div>
                </div>
                <span className="font-mono text-base font-black">
                  {reportXCashDifference >= 0 ? '+' : ''}${reportXCashDifference.toLocaleString('es-CO')}
                </span>
              </div>
            </div>

            {/* Right: Thermal Simulation & Breakdown */}
            <div className="lg:col-span-2 space-y-6">
              {/* Means of Payment and Taxes Breakdown */}
              <div className="bg-white p-6 rounded-2xl border border-[#5D8AA8]/40 shadow-xs space-y-4">
                <h4 className="font-['Outfit'] font-bold text-base text-[#0E4D82] flex items-center gap-2 border-b border-slate-200 pb-3">
                  <CreditCard className="w-5 h-5 text-[#5D8AA8]" />
                  <span>Desglose por Medios de Pago & Recaudo</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
                      <Banknote className="w-4 h-4 text-emerald-600" />
                      <span>Efectivo Registrado</span>
                    </div>
                    <p className="text-lg font-mono font-black text-slate-800 mt-1">
                      ${totalCash.toLocaleString('es-CO')}
                    </p>
                    <span className="text-[10px] text-slate-400">
                      {completedOrders.filter(o => o.paymentMethod === 'efectivo').length} órdenes
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
                      <CreditCard className="w-4 h-4 text-blue-600" />
                      <span>Datáfonos & Tarjetas</span>
                    </div>
                    <p className="text-lg font-mono font-black text-blue-800 mt-1">
                      ${totalCards.toLocaleString('es-CO')}
                    </p>
                    <span className="text-[10px] text-slate-400">
                      {completedOrders.filter(o => o.paymentMethod === 'datafono' || o.paymentMethod === 'tarjeta_bold').length} órdenes
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
                      <QrCode className="w-4 h-4 text-purple-600" />
                      <span>QR & Transferencias</span>
                    </div>
                    <p className="text-lg font-mono font-black text-purple-800 mt-1">
                      ${totalTransfers.toLocaleString('es-CO')}
                    </p>
                    <span className="text-[10px] text-slate-400">
                      {completedOrders.filter(o => o.paymentMethod === 'transferencia_bancolombia' || o.paymentMethod === 'nequi' || o.paymentMethod === 'daviplata').length} órdenes
                    </span>
                  </div>
                </div>

                {/* Taxes & Service */}
                <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Base Gravable</span>
                    <p className="font-mono font-bold text-slate-800">${totalNet.toLocaleString('es-CO')}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#D9784D] uppercase">Impoconsumo (8%)</span>
                    <p className="font-mono font-bold text-[#D9784D]">${totalImpoconsumo.toLocaleString('es-CO')}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#5D8AA8] uppercase">Propinas (10%)</span>
                    <p className="font-mono font-bold text-[#5D8AA8]">${totalTips.toLocaleString('es-CO')}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-emerald-700 uppercase">Ventas Brutas</span>
                    <p className="font-mono font-black text-[#0E4D82] text-sm">${totalGrossSales.toLocaleString('es-CO')}</p>
                  </div>
                </div>
              </div>

              {/* Station Sales Breakdown */}
              <div className="bg-white p-6 rounded-2xl border border-[#5D8AA8]/40 shadow-xs space-y-3">
                <h4 className="font-['Outfit'] font-bold text-base text-[#0E4D82] flex items-center gap-2 border-b border-slate-200 pb-3">
                  <Flame className="w-5 h-5 text-[#D9784D]" />
                  <span>Ventas Acumuladas por Estación de Producción</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {Object.entries(itemsByStation).map(([key, val]: [string, { count: number; total: number; name: string }]) => (
                    <div key={key} className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs">
                      <span className="font-bold text-slate-700 block truncate">{val.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{val.count} platos servidos</span>
                      <p className="font-mono font-black text-[#0E4D82] mt-1 text-sm">
                        ${val.total.toLocaleString('es-CO')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: CIERRE Z FISCAL DIARIO                                            */}
      {/* ========================================================================= */}
      {activeTab === 'close_z' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Generator Form */}
            <div className="bg-white p-6 rounded-2xl border border-[#5D8AA8]/40 shadow-sm space-y-4">
              <h3 className="font-['Outfit'] font-bold text-base text-[#0E4D82] flex items-center gap-2 border-b border-slate-200 pb-3">
                <ShieldCheck className="w-5 h-5 text-[#5D8AA8]" />
                <span>Generar y Firmar Nuevo Cierre Z</span>
              </h3>

              <div>
                <label className="text-xs font-bold text-[#0E4D82] block mb-1">Nombre del Cajero / Responsable</label>
                <input
                  type="text"
                  value={zCashierName}
                  onChange={e => setZCashierName(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs text-[#0E4D82] focus:ring-2 focus:ring-[#D9784D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#0E4D82] block mb-1">Base Inicial Caja ($)</label>
                  <input
                    type="number"
                    value={zInitialFloat}
                    onChange={e => setZInitialFloat(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-mono text-xs text-[#0E4D82] focus:ring-2 focus:ring-[#D9784D]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#0E4D82] block mb-1">Efectivo Físico ($)</label>
                  <input
                    type="number"
                    value={zActualCashInDrawer}
                    onChange={e => setZActualCashInDrawer(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-mono text-xs text-[#0E4D82] focus:ring-2 focus:ring-[#D9784D]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#0E4D82] block mb-1">Observaciones / Bitácora de Cierre</label>
                <textarea
                  value={zNotes}
                  onChange={e => setZNotes(e.target.value)}
                  rows={3}
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs text-[#0E4D82] focus:ring-2 focus:ring-[#D9784D]"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Facturado Hoy:</span>
                  <span className="font-mono font-bold text-[#0E4D82]">${totalGrossSales.toLocaleString('es-CO')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Impoconsumo (8%):</span>
                  <span className="font-mono font-bold text-[#D9784D]">${totalImpoconsumo.toLocaleString('es-CO')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Comprobantes Emitidos:</span>
                  <span className="font-mono font-bold text-slate-800">{completedOrders.length} tickets</span>
                </div>
              </div>

              <button
                id="btn-generate-z-report"
                onClick={handleGenerateZReport}
                className="w-full py-3.5 rounded-xl bg-[#D9784D] hover:bg-[#D9784D]/90 text-white font-black text-xs shadow-lg shadow-[#D9784D]/30 transition-transform active:scale-95 flex items-center justify-center gap-2"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Emitir y Firmar Cierre Z Fiscal</span>
              </button>
            </div>

            {/* Right: History & Detailed Audit View */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-[#5D8AA8]/40 shadow-sm flex flex-col space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <h3 className="font-['Outfit'] font-bold text-base text-[#0E4D82]">
                  Historial de Cierres Z Emitidos ({zReports.length})
                </h3>
                <span className="text-xs font-mono font-bold text-slate-500">
                  Resolución {activeBranch.dianResolution.resolutionNumber}
                </span>
              </div>

              {zReports.length === 0 ? (
                <div className="py-12 text-center text-slate-400 space-y-2">
                  <FileSpreadsheet className="w-12 h-12 mx-auto opacity-30 text-[#0E4D82]" />
                  <p className="text-xs font-medium">Aún no se han generado cierres Z en esta sesión.</p>
                  <p className="text-[11px] text-slate-400">Haz clic en "Emitir y Firmar Cierre Z" para auditar.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {zReports.map(z => (
                    <div
                      key={z.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#5D8AA8]/10 transition-colors space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-xs bg-[#0E4D82] text-white px-2.5 py-0.5 rounded shadow-2xs">
                            {z.consecutiveNumber}
                          </span>
                          <span className="text-xs font-bold text-slate-800">
                            {z.date} • Cerrado {z.closedAt}
                          </span>
                        </div>

                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          z.isBalanced ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {z.isBalanced ? '✓ Cuadrado' : '⚠️ Descuadre'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Ventas Brutas:</span>
                          <strong className="text-[#0E4D82] font-mono">${(z.grossSales ?? 0).toLocaleString('es-CO')}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Impoconsumo (8%):</span>
                          <strong className="text-[#D9784D] font-mono">${(z.taxImpoconsumo8 ?? 0).toLocaleString('es-CO')}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Propinas (10%):</span>
                          <strong className="text-[#5D8AA8] font-mono">${(z.voluntaryTips ?? 0).toLocaleString('es-CO')}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Diferencia Caja:</span>
                          <strong className={`font-mono ${(z.cashDifference ?? 0) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                            ${(z.cashDifference ?? 0).toLocaleString('es-CO')}
                          </strong>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span>Cajero: <strong>{z.cashierName}</strong></span>
                          <span>Rango Facturas: <strong className="font-mono">{z.initialInvoiceNumber} - {z.finalInvoiceNumber}</strong></span>
                          <span>Total Facturas: <strong>{z.totalInvoicesIssued}</strong></span>
                        </div>

                        <button
                          onClick={() => {
                            sounds.playBeep(650, 0.03);
                            setThermalModalConfig({
                              isOpen: true,
                              orders: completedOrders,
                              reportType: 'close_z',
                              title: `CIERRE Z FISCAL - ${z.consecutiveNumber}`,
                              cashierName: z.cashierName,
                              initialFloat: z.initialFloat,
                              physicalCash: z.actualCashInDrawer,
                              notes: `${z.notes || 'Cierre fiscal validado'} (Consecutivo: ${z.consecutiveNumber})`
                            });
                          }}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0E4D82] hover:bg-[#09355b] text-white text-[11px] font-bold shadow-xs transition-transform active:scale-95"
                          title="Imprimir tirilla térmica de este cierre Z"
                        >
                          <Printer className="w-3.5 h-3.5 text-[#D9784D]" />
                          <span>Tirilla Térmica Z</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* XML DIAN Modal */}
      {selectedXmlOrder && (
        <DianXmlModal
          order={selectedXmlOrder}
          onClose={() => setSelectedXmlOrder(null)}
        />
      )}

      {/* Thermal Sales Report Modal (58mm / 80mm ESC/POS) */}
      {thermalModalConfig.isOpen && (
        <ThermalSalesReportModal
          orders={thermalModalConfig.orders}
          reportType={thermalModalConfig.reportType}
          title={thermalModalConfig.title}
          cashierName={thermalModalConfig.cashierName}
          initialFloat={thermalModalConfig.initialFloat}
          physicalCash={thermalModalConfig.physicalCash}
          notes={thermalModalConfig.notes}
          onClose={() => setThermalModalConfig(prev => ({ ...prev, isOpen: false }))}
        />
      )}
    </div>
  );
};
