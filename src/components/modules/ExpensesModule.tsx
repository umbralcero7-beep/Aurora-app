import React, { useState, useMemo } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { ExpenseRecord, PaymentMethod } from '../../types';
import { ModuleWrapper } from '../common/ModuleWrapper';
import {
  ReceiptText,
  Plus,
  DollarSign,
  TrendingDown,
  Tag,
  Building,
  CreditCard,
  Download,
  FileSpreadsheet,
  Printer,
  FileDown,
  Mail,
  Search,
  Filter,
  CheckCircle,
  Clock,
  User,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Sparkles,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/audio';
import { exportToCsvWithBom, exportToNativeXlsx } from '../../utils/excelExport';
import { ThermalExpenseVoucherModal } from '../common/ThermalExpenseVoucherModal';
import { ExpensePdfExportModal } from '../common/ExpensePdfExportModal';

export const ExpensesModule: React.FC = () => {
  const {
    expenses,
    addExpense,
    activeBranch,
    suppliers,
    purchaseInvoices,
    payPurchaseInvoice
  } = useAurora();

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'month'>('all');

  // Modals for Actions
  const [thermalExpenseModal, setThermalExpenseModal] = useState<ExpenseRecord | null>(null);
  const [pdfModalExpense, setPdfModalExpense] = useState<ExpenseRecord | null>(null);
  const [showBatchPdfModal, setShowBatchPdfModal] = useState(false);

  // Form State for Add Expense Modal
  const [category, setCategory] = useState<
    'insumos_proveedores' | 'servicios_publicos' | 'mantenimiento' | 'nomina_anticipos' | 'caja_menor_varios'
  >('insumos_proveedores');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('caja_menor');
  const [paidTo, setPaidTo] = useState('');
  const [approvedBy, setApprovedBy] = useState('Mariana Ríos (Administradora)');
  const [conceptNotes, setConceptNotes] = useState('');

  // Supplier link state
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>('');

  // Next sequential preview
  const nextSeqNum = useMemo(() => {
    let max = 1000;
    expenses.forEach(e => {
      if (e.voucherNumber) {
        const match = e.voucherNumber.match(/EG-(\d+)/);
        if (match && match[1]) {
          const num = parseInt(match[1], 10);
          if (num > max) max = num;
        }
      }
    });
    return `EG-${max + 1}`;
  }, [expenses]);

  // Handle category change in modal
  const handleCategorySelect = (
    newCat: 'insumos_proveedores' | 'servicios_publicos' | 'mantenimiento' | 'nomina_anticipos' | 'caja_menor_varios'
  ) => {
    setCategory(newCat);
    setSelectedSupplierId('');
    setSelectedInvoiceId('');

    switch (newCat) {
      case 'insumos_proveedores':
        setDescription('Pago a proveedor de insumos y materia prima');
        if (suppliers.length > 0) {
          const firstSup = suppliers[0];
          setSelectedSupplierId(firstSup.id);
          setPaidTo(firstSup.name);
          setDescription(`Pago Insumos - ${firstSup.name}`);
        }
        break;
      case 'servicios_publicos':
        setPaidTo('Empresas Públicas / Operador de Servicios');
        setDescription('Pago de Servicios Públicos (Energía / Acueducto / Gas)');
        break;
      case 'mantenimiento':
        setPaidTo('Técnico Especializado');
        setDescription('Mantenimiento preventivo / correctivo de equipos de cocina');
        break;
      case 'nomina_anticipos':
        setPaidTo('Colaborador / Personal de Operación');
        setDescription('Anticipo de nómina / Pago de turno de mesero');
        break;
      case 'caja_menor_varios':
        setPaidTo('Caja Menor Restaurante');
        setDescription('Gastos varios de caja menor / Aseo e imprevistos');
        setPaymentMethod('caja_menor');
        break;
    }
  };

  // When supplier changes in modal
  const handleSupplierChange = (supId: string) => {
    setSelectedSupplierId(supId);
    setSelectedInvoiceId('');
    const sup = suppliers.find(s => s.id === supId);
    if (sup) {
      setPaidTo(sup.name);
      setDescription(`Pago Proveedor - ${sup.name}`);
    }
  };

  // Pending invoices for selected supplier
  const supplierPendingInvoices = useMemo(() => {
    if (!selectedSupplierId) return [];
    return purchaseInvoices.filter(
      pi => pi.supplierId === selectedSupplierId && pi.paymentStatus === 'pending'
    );
  }, [selectedSupplierId, purchaseInvoices]);

  // When a pending invoice is selected
  const handleInvoiceSelect = (invId: string) => {
    setSelectedInvoiceId(invId);
    if (!invId) return;
    const inv = purchaseInvoices.find(p => p.id === invId);
    if (inv) {
      setAmount(inv.totalAmount);
      setDescription(`Pago Factura ${inv.invoiceNumber} - ${inv.supplierName}`);
      setConceptNotes(`Soporte de factura comercial ${inv.invoiceNumber}, recibido en bodega el ${inv.date}`);
    }
  };

  // Quick preset buttons for public services, payroll, etc.
  const applyPreset = (presetPaidTo: string, presetDesc: string, presetAmount?: number) => {
    setPaidTo(presetPaidTo);
    setDescription(presetDesc);
    if (presetAmount) setAmount(presetAmount);
  };

  // Filtering
  const filteredExpenses = useMemo(() => {
    return expenses.filter(exp => {
      // Category filter
      if (selectedCategoryFilter !== 'all') {
        const cat = exp.category;
        if (selectedCategoryFilter === 'insumos_proveedores') {
          if (cat !== 'insumos_proveedores' && cat !== 'insumos' && cat !== 'materia_prima' && cat !== 'proveedores') {
            return false;
          }
        } else if (selectedCategoryFilter === 'servicios_publicos') {
          if (cat !== 'servicios_publicos' && cat !== 'servicios') return false;
        } else if (selectedCategoryFilter === 'nomina_anticipos') {
          if (cat !== 'nomina_anticipos' && cat !== 'nomina') return false;
        } else if (selectedCategoryFilter === 'caja_menor_varios') {
          if (cat !== 'caja_menor_varios' && cat !== 'caja_menor') return false;
        } else if (cat !== selectedCategoryFilter) {
          return false;
        }
      }

      // Date filter
      if (dateFilter === 'today') {
        const todayStr = new Date().toISOString().split('T')[0];
        if (!exp.paidAt.startsWith(todayStr)) return false;
      } else if (dateFilter === 'month') {
        const curMonth = new Date().toISOString().substring(0, 7);
        if (!exp.paidAt.startsWith(curMonth)) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchVoucher = exp.voucherNumber.toLowerCase().includes(q);
        const matchDesc = exp.description.toLowerCase().includes(q);
        const matchPaidTo = exp.paidTo.toLowerCase().includes(q);
        const matchInvoice = exp.pendingInvoiceNumber?.toLowerCase().includes(q);
        if (!matchVoucher && !matchDesc && !matchPaidTo && !matchInvoice) {
          return false;
        }
      }

      return true;
    });
  }, [expenses, selectedCategoryFilter, dateFilter, searchQuery]);

  // Totals
  const totalExpenses = filteredExpenses.reduce((acc, e) => acc + (e.amount || 0), 0);
  const pettyCashTotal = expenses
    .filter(e => e.paymentMethod === 'caja_menor')
    .reduce((acc, e) => acc + (e.amount || 0), 0);
  const suppliesTotal = expenses
    .filter(
      e =>
        e.category === 'insumos_proveedores' ||
        e.category === 'insumos' ||
        (e.category as any) === 'proveedores' ||
        (e.category as any) === 'materia_prima'
    )
    .reduce((acc, e) => acc + (e.amount || 0), 0);

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || amount <= 0 || !paidTo.trim()) return;

    const supplierObj = suppliers.find(s => s.id === selectedSupplierId);

    const createdExpense = addExpense({
      branchId: activeBranch.id,
      category,
      description: description.trim(),
      amount,
      paymentMethod,
      recipient: paidTo.trim(),
      approvedBy,
      supplierId: selectedSupplierId || undefined,
      supplierName: supplierObj?.name,
      supplierNit: supplierObj?.nit,
      purchaseInvoiceId: selectedInvoiceId || undefined,
      pendingInvoiceNumber: selectedInvoiceId
        ? purchaseInvoices.find(p => p.id === selectedInvoiceId)?.invoiceNumber
        : undefined,
      conceptNotes: conceptNotes.trim() || undefined
    });

    // If an unpaid invoice was linked, mark it as paid!
    if (selectedInvoiceId) {
      payPurchaseInvoice(selectedInvoiceId, paymentMethod, createdExpense.voucherNumber);
    }

    setShowAddModal(false);
    setDescription('');
    setAmount(0);
    setPaidTo('');
    setConceptNotes('');
    setSelectedSupplierId('');
    setSelectedInvoiceId('');

    sounds.playCashRegister();
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.6 }
    });

    // Open thermal voucher immediately for easy 1-click POS print
    setThermalExpenseModal(createdExpense);
  };

  // EXCEL (.xlsx) Export Handler with Filters and Auto-Totals
  const handleExportExpensesExcel = () => {
    sounds.playBeep(920, 0.05);

    const headers = [
      'Nº Comprobante',
      'Fecha',
      'Hora',
      'Categoría',
      'Beneficiario / Proveedor',
      'NIT / Cédula',
      'Factura Asociada',
      'Concepto / Detalle',
      'Forma de Pago',
      'Autorizado Por',
      'Valor ($ COP)'
    ];

    const rows = filteredExpenses.map(exp => {
      const parts = exp.paidAt.split(' ');
      const datePart = parts[0] || exp.date || '';
      const timePart = parts[1] || exp.time || '';
      return [
        exp.voucherNumber,
        datePart,
        timePart,
        getCategoryLabel(exp.category).toUpperCase(),
        exp.paidTo,
        exp.supplierNit || 'N/A',
        exp.pendingInvoiceNumber || 'N/A',
        exp.description,
        exp.paymentMethod.replace('_', ' ').toUpperCase(),
        exp.approvedBy,
        exp.amount
      ];
    });

    // Calculate sum for total row
    const totalSum = filteredExpenses.reduce((sum, r) => sum + r.amount, 0);
    const totalRow = [
      'TOTAL GENERAL',
      '',
      '',
      '',
      '',
      '',
      '',
      `${filteredExpenses.length} Comprobantes generados`,
      '',
      '',
      totalSum
    ];

    exportToNativeXlsx({
      filename: `Egresos_Contables_${activeBranch.code}_${new Date().toISOString().split('T')[0]}`,
      sheetName: 'Egresos y Comprobantes',
      headers,
      rows,
      totalRow
    });

    confetti({
      particleCount: 35,
      spread: 55,
      origin: { y: 0.6 }
    });
  };

  // CSV Export Handler
  const handleExportExpensesCsv = () => {
    sounds.playBeep(880, 0.05);
    const headers = [
      'Comprobante',
      'Fecha',
      'Hora',
      'Categoría',
      'Beneficiario',
      'NIT',
      'Factura',
      'Descripción',
      'Medio de Pago',
      'Autorizado',
      'Monto COP'
    ];

    const rows = filteredExpenses.map(e => [
      e.voucherNumber,
      e.date,
      e.time || '',
      getCategoryLabel(e.category),
      e.paidTo,
      e.supplierNit || '',
      e.pendingInvoiceNumber || '',
      e.description,
      e.paymentMethod.replace('_', ' '),
      e.approvedBy,
      Math.round(e.amount)
    ]);

    exportToCsvWithBom({
      filename: `Comprobantes_Egresos_${activeBranch.code}_${new Date().toISOString().split('T')[0]}`,
      headers,
      rows
    });
  };

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'insumos_proveedores':
      case 'materia_prima':
      case 'compras_insumos':
      case 'insumos':
      case 'proveedores':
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
      case 'caja_menor':
        return 'Caja Menor / Varios';
      case 'marketing':
        return 'Marketing';
      case 'arriendo':
        return 'Arriendo';
      default:
        return cat.replace('_', ' ');
    }
  };

  const stats = [
    {
      label: 'Total Egresos Filtrados',
      value: `$${totalExpenses.toLocaleString('es-CO')} COP`,
      subValue: `${filteredExpenses.length} comprobantes emitidos`,
      icon: TrendingDown,
      highlight: true
    },
    {
      label: 'Caja Menor (Efectivo)',
      value: `$${pettyCashTotal.toLocaleString('es-CO')} COP`,
      subValue: 'Fondo de contingencia POS',
      icon: DollarSign
    },
    {
      label: 'Insumos & Proveedores',
      value: `$${suppliesTotal.toLocaleString('es-CO')} COP`,
      subValue: 'Costo operacional materias primas',
      icon: Building
    }
  ];

  const headerActions = (
    <div className="flex items-center gap-2 flex-wrap">
      <button
        id="btn-print-last-thermal"
        onClick={() => {
          if (expenses.length > 0) {
            setThermalExpenseModal(expenses[0]);
          }
        }}
        className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
        title="Imprimir tirilla térmica (80mm) del último comprobante registrado"
      >
        <Printer className="w-3.5 h-3.5 text-[#0E4D82]" />
        <span>Imprimir Tirilla (80mm)</span>
      </button>

      <button
        id="btn-export-pdf-report"
        onClick={() => setShowBatchPdfModal(true)}
        className="px-3 py-2 bg-white hover:bg-[#0E4D82]/5 text-[#0E4D82] border border-[#0E4D82]/30 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
        title="Exportar informe en formato PDF corporativo o enviar soporte contable por correo"
      >
        <FileDown className="w-3.5 h-3.5 text-[#0E4D82]" />
        <span>Exportar PDF / Correo</span>
      </button>

      <button
        id="btn-export-expenses-excel"
        onClick={handleExportExpensesExcel}
        className="px-3 py-2 bg-[#0E4D82] hover:bg-[#09355b] text-white border border-[#0E4D82] font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
        title="Exportar hoja de cálculo Excel (.xlsx nativo) con celdas COP y fila de totales"
      >
        <FileSpreadsheet className="w-3.5 h-3.5 text-[#D9784D]" />
        <span>Excel (.xlsx)</span>
      </button>

      <button
        id="btn-add-expense"
        onClick={() => {
          handleCategorySelect('insumos_proveedores');
          setShowAddModal(true);
        }}
        className="px-4 py-2 bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>+ Registrar Nuevo Egreso</span>
      </button>
    </div>
  );

  const filterBar = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {/* Category filter pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
        {[
          { id: 'all', label: 'Todos los Egresos' },
          { id: 'insumos_proveedores', label: 'Insumos / Proveedores' },
          { id: 'servicios_publicos', label: 'Servicios Públicos' },
          { id: 'mantenimiento', label: 'Mantenimiento' },
          { id: 'nomina_anticipos', label: 'Nómina / Anticipos' },
          { id: 'caja_menor_varios', label: 'Caja Menor / Varios' }
        ].map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategoryFilter(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategoryFilter === cat.id
                ? 'bg-[#0E4D82] text-white font-bold shadow-xs'
                : 'bg-white text-[#0E4D82] border border-[#5D8AA8]/30 hover:bg-[#5D8AA8]/15'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Date and text search */}
      <div className="flex items-center gap-2">
        <div className="relative w-48">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar comprobante, NIT o beneficiario..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl text-slate-800 placeholder-slate-400 focus:border-[#0E4D82] outline-none"
          />
        </div>

        <select
          value={dateFilter}
          onChange={e => setDateFilter(e.target.value as any)}
          className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-xl text-slate-700 outline-none"
        >
          <option value="all">Todo el Histórico</option>
          <option value="today">Solo Hoy</option>
          <option value="month">Este Mes</option>
        </select>
      </div>
    </div>
  );

  return (
    <ModuleWrapper
      moduleId="expenses"
      title="Control de Gastos, Egresos & Proveedores"
      subtitle="Comprobantes de egreso con numeración secuencial, soporte tributario y conexión a compras"
      icon={ReceiptText}
      badgeText="Finanzas & Flujo"
      badgeVariant="terracotta"
      actions={headerActions}
      stats={stats}
      filters={filterBar}
    >
      <div className="space-y-6 select-none">
        {/* Table of Expenses */}
        <div className="bg-white rounded-2xl border border-[#5D8AA8]/35 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#0E4D82] text-white font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Comprobante</th>
                  <th className="py-3 px-3">Fecha / Hora</th>
                  <th className="py-3 px-3">Categoría</th>
                  <th className="py-3 px-3">Beneficiario / Proveedor</th>
                  <th className="py-3 px-3">Concepto / Factura</th>
                  <th className="py-3 px-3">Medio de Pago</th>
                  <th className="py-3 px-3 text-right">Monto ($ COP)</th>
                  <th className="py-3 px-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#5D8AA8]/15">
                {filteredExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-500">
                      No se encontraron comprobantes de egreso que coincidan con los filtros aplicados.
                    </td>
                  </tr>
                ) : (
                  filteredExpenses.map(exp => (
                    <tr key={exp.id} className="hover:bg-[#5D8AA8]/5 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-[#0E4D82] block">
                          {exp.voucherNumber}
                        </span>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          ID: {exp.id.substring(0, 10)}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600 font-mono">
                        <div>{exp.paidAt.split(' ')[0]}</div>
                        <div className="text-[10px] text-slate-400">
                          {exp.paidAt.split(' ')[1] || exp.time}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#5D8AA8]/20 text-[#0E4D82] border border-[#5D8AA8]/30 uppercase whitespace-nowrap">
                          {getCategoryLabel(exp.category)}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-800">{exp.paidTo}</div>
                        {exp.supplierNit && (
                          <div className="text-[10px] text-slate-500 font-mono">
                            NIT: {exp.supplierNit}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 max-w-[220px]">
                        <p className="font-medium text-slate-800 truncate" title={exp.description}>
                          {exp.description}
                        </p>
                        {exp.pendingInvoiceNumber && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded mt-0.5">
                            <CheckCircle className="w-2.5 h-2.5" />
                            Factura: {exp.pendingInvoiceNumber}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        <span className="capitalize font-medium block">
                          {exp.paymentMethod.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          Por: {exp.approvedBy.split(' ')[0]}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-black text-[#D9784D] text-sm whitespace-nowrap">
                        ${(exp.amount ?? 0).toLocaleString('es-CO')}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setThermalExpenseModal(exp)}
                            className="p-1.5 text-[#0E4D82] hover:bg-[#0E4D82]/10 rounded-lg transition-colors"
                            title="Imprimir Tirilla Térmica (80mm)"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setPdfModalExpense(exp)}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Exportar Comprobante PDF / Correo"
                          >
                            <FileDown className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* MODAL: REGISTRAR NUEVO EGRESO */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-3xl shadow-2xl border border-[#5D8AA8] w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden">
              {/* Header */}
              <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-[#D9784D] text-white">
                    <ReceiptText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-white font-['Outfit'] leading-tight">
                      Registrar Comprobante de Egreso
                    </h3>
                    <p className="text-xs text-[#EBE6D8]/80 font-mono">
                      Consecutivo: <span className="font-bold text-white bg-white/20 px-2 py-0.5 rounded">{nextSeqNum}</span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
                {/* 1. Categoría Selector */}
                <div>
                  <label className="text-xs font-bold text-[#0E4D82] block mb-1.5 uppercase tracking-wide">
                    1. Categoría de Gasto *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'insumos_proveedores', label: 'Insumos / Proveedores', color: 'border-blue-300' },
                      { id: 'servicios_publicos', label: 'Servicios Públicos', color: 'border-amber-300' },
                      { id: 'mantenimiento', label: 'Mantenimiento', color: 'border-emerald-300' },
                      { id: 'nomina_anticipos', label: 'Nómina / Anticipos', color: 'border-purple-300' },
                      { id: 'caja_menor_varios', label: 'Caja Menor / Varios', color: 'border-slate-300' }
                    ].map(item => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleCategorySelect(item.id as any)}
                        className={`p-2 rounded-xl text-left border text-xs font-bold transition-all ${
                          category === item.id
                            ? 'bg-[#0E4D82] text-white border-[#0E4D82] shadow-sm'
                            : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Conditional Sub-panel: Insumos / Proveedores */}
                {category === 'insumos_proveedores' && (
                  <div className="p-3.5 bg-blue-50/70 rounded-2xl border border-blue-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5 text-blue-700" />
                        <span>Seleccionar Proveedor Homologado:</span>
                      </label>
                      <span className="text-[10px] text-blue-600 font-semibold">
                        {suppliers.length} proveedores disponibles
                      </span>
                    </div>

                    <select
                      value={selectedSupplierId}
                      onChange={e => handleSupplierChange(e.target.value)}
                      className="w-full p-2 text-xs bg-white border border-blue-300 rounded-xl text-slate-800 font-semibold outline-none"
                    >
                      <option value="">-- Pago a Proveedor Ocasional / Directo --</option>
                      {suppliers.map(sup => (
                        <option key={sup.id} value={sup.id}>
                          {sup.name} (NIT: {sup.nit}) • {sup.category || 'Insumos'}
                        </option>
                      ))}
                    </select>

                    {/* Pending Invoices Dropdown */}
                    {selectedSupplierId && supplierPendingInvoices.length > 0 ? (
                      <div className="pt-2 border-t border-blue-200/60">
                        <label className="text-xs font-bold text-amber-900 block mb-1">
                          Facturas Comerciales Pendientes por Pagar ({supplierPendingInvoices.length}):
                        </label>
                        <select
                          value={selectedInvoiceId}
                          onChange={e => handleInvoiceSelect(e.target.value)}
                          className="w-full p-2 text-xs bg-amber-50 border border-amber-300 rounded-xl text-amber-950 font-bold outline-none"
                        >
                          <option value="">-- No asociar factura (Pago Libre / Anticipo) --</option>
                          {supplierPendingInvoices.map(inv => (
                            <option key={inv.id} value={inv.id}>
                              Factura {inv.invoiceNumber} • $ {inv.totalAmount.toLocaleString('es-CO')} COP • Fecha: {inv.date}
                            </option>
                          ))}
                        </select>
                        <p className="text-[10px] text-blue-700 mt-1">
                          Al seleccionar una factura pendiente, se auto-completa el valor y se marcará como pagada automáticamente.
                        </p>
                      </div>
                    ) : selectedSupplierId ? (
                      <p className="text-[11px] text-slate-500 italic">
                        Este proveedor no tiene facturas a crédito pendientes. Se registrará egreso directo.
                      </p>
                    ) : null}
                  </div>
                )}

                {/* Conditional Sub-panel: Servicios Públicos Presets */}
                {category === 'servicios_publicos' && (
                  <div className="p-3 bg-amber-50/60 rounded-2xl border border-amber-200">
                    <label className="text-[11px] font-bold text-amber-900 block mb-1.5">
                      Sugerencias Rápidas de Servicio:
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => applyPreset('Empresas Públicas de Energía', 'Factura de Energía Eléctrica')}
                        className="px-2.5 py-1 bg-white hover:bg-amber-100 border border-amber-300 rounded-lg text-[11px] font-semibold text-amber-900"
                      >
                        Energía Eléctrica
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPreset('Empresa de Acueducto', 'Factura de Agua y Alcantarillado')}
                        className="px-2.5 py-1 bg-white hover:bg-amber-100 border border-amber-300 rounded-lg text-[11px] font-semibold text-amber-900"
                      >
                        Agua / Acueducto
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPreset('Gas Natural del Café', 'Factura de Gas Natural')}
                        className="px-2.5 py-1 bg-white hover:bg-amber-100 border border-amber-300 rounded-lg text-[11px] font-semibold text-amber-900"
                      >
                        Gas Natural
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPreset('Operador de Telecomunicaciones', 'Internet Fibra Óptica')}
                        className="px-2.5 py-1 bg-white hover:bg-amber-100 border border-amber-300 rounded-lg text-[11px] font-semibold text-amber-900"
                      >
                        Internet & POS
                      </button>
                    </div>
                  </div>
                )}

                {/* Conditional Sub-panel: Nómina / Anticipos Presets */}
                {category === 'nomina_anticipos' && (
                  <div className="p-3 bg-purple-50/60 rounded-2xl border border-purple-200">
                    <label className="text-[11px] font-bold text-purple-900 block mb-1.5">
                      Tipo de Pago de Personal:
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => applyPreset('Mesero de Turno Extra', 'Pago de turno adicional fin de semana')}
                        className="px-2.5 py-1 bg-white hover:bg-purple-100 border border-purple-300 rounded-lg text-[11px] font-semibold text-purple-900"
                      >
                        Turno Extra Mesero
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPreset('Personal de Cocina', 'Anticipo quincenal de sueldo')}
                        className="px-2.5 py-1 bg-white hover:bg-purple-100 border border-purple-300 rounded-lg text-[11px] font-semibold text-purple-900"
                      >
                        Anticipo Quincena
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPreset('Auxiliar de Aseo', 'Pago por jornada de aseo profundo')}
                        className="px-2.5 py-1 bg-white hover:bg-purple-100 border border-purple-300 rounded-lg text-[11px] font-semibold text-purple-900"
                      >
                        Jornada de Aseo
                      </button>
                    </div>
                  </div>
                )}

                {/* 2. Beneficiario y Monto */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                      Beneficiario / Páguese a *
                    </label>
                    <input
                      type="text"
                      required
                      value={paidTo}
                      onChange={e => setPaidTo(e.target.value)}
                      placeholder="Nombre de la persona o empresa"
                      className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] focus:ring-2 focus:ring-[#D9784D]/20 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                      Valor a Pagar ($ COP) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-slate-400 font-bold text-xs">$</span>
                      <input
                        type="number"
                        min="1"
                        required
                        value={amount || ''}
                        onChange={e => setAmount(Number(e.target.value))}
                        placeholder="0"
                        className="w-full pl-7 p-2.5 border border-[#5D8AA8]/40 rounded-xl font-mono text-sm font-bold text-[#0E4D82] focus:border-[#D9784D] focus:ring-2 focus:ring-[#D9784D]/20 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Concepto / Descripción */}
                <div>
                  <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                    Concepto / Descripción del Egreso *
                  </label>
                  <input
                    type="text"
                    required
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Ej: Pago de 10kg de Lomo y Pechugas / Mantenimiento freidora"
                    className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none"
                  />
                </div>

                {/* 4. Medio de Pago y Autorizado Por */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                      Medio de Pago
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={e => setPaymentMethod(e.target.value as PaymentMethod)}
                      className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs bg-white text-[#0E4D82] font-semibold outline-none"
                    >
                      <option value="caja_menor">Efectivo (Caja Menor)</option>
                      <option value="transferencia">Transferencia Bancolombia / Nequi</option>
                      <option value="tarjeta">Datáfono / Tarjeta</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                      Autorizado Por (Responsable)
                    </label>
                    <input
                      type="text"
                      required
                      value={approvedBy}
                      onChange={e => setApprovedBy(e.target.value)}
                      className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] outline-none"
                    />
                  </div>
                </div>

                {/* 5. Notas Adicionales */}
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">
                    Notas u Observaciones (Opcional)
                  </label>
                  <input
                    type="text"
                    value={conceptNotes}
                    onChange={e => setConceptNotes(e.target.value)}
                    placeholder="Ej: Soporte físico anexo con recibo de caja #092"
                    className="w-full p-2 border border-slate-200 rounded-xl text-xs text-slate-600 outline-none"
                  />
                </div>

                {/* Modal Footer Controls */}
                <div className="pt-4 flex items-center justify-between border-t border-slate-200">
                  <span className="text-[11px] text-slate-500">
                    Al guardar se generará la tirilla térmica para impresión inmediata.
                  </span>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddModal(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Guardar & Generar Tirilla</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: IMPRESIÓN DE TIRILLA TÉRMICA (80MM) */}
        {thermalExpenseModal && (
          <ThermalExpenseVoucherModal
            expense={thermalExpenseModal}
            onClose={() => setThermalExpenseModal(null)}
          />
        )}

        {/* MODAL: EXPORTAR PDF / CORREO (INDIVIDUAL O BATCH) */}
        {(pdfModalExpense || showBatchPdfModal) && (
          <ExpensePdfExportModal
            expense={pdfModalExpense}
            expensesList={showBatchPdfModal ? filteredExpenses : undefined}
            filterTitle={
              showBatchPdfModal
                ? `Reporte Consolidado: ${filteredExpenses.length} Comprobantes de Egreso`
                : undefined
            }
            onClose={() => {
              setPdfModalExpense(null);
              setShowBatchPdfModal(false);
            }}
          />
        )}
      </div>
    </ModuleWrapper>
  );
};
