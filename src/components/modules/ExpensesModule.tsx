import React, { useState } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { ExpenseRecord } from '../../types';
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
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/audio';
import { exportToCsvWithBom, exportToExcelXmlCop, ExcelColumn } from '../../utils/excelExport';

export const ExpensesModule: React.FC = () => {
  const { expenses, addExpense, activeBranch } = useAurora();
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Form State
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [category, setCategory] = useState<ExpenseRecord['category']>('insumos');
  const [paymentMethod, setPaymentMethod] = useState<ExpenseRecord['paymentMethod']>('caja_menor');
  const [recipient, setRecipient] = useState('');
  const [approvedBy, setApprovedBy] = useState('Mariana Ríos (Administradora)');

  const filteredExpenses = expenses.filter(e => {
    return selectedCategory === 'all' || e.category === selectedCategory;
  });

  const totalExpenses = filteredExpenses.reduce((acc, e) => acc + (e.amount || 0), 0);
  const pettyCashTotal = expenses
    .filter(e => e.paymentMethod === 'caja_menor')
    .reduce((acc, e) => acc + (e.amount || 0), 0);
  const suppliesTotal = expenses
    .filter(e => e.category === 'insumos' || (e.category as any) === 'proveedores' || (e.category as any) === 'materia_prima')
    .reduce((acc, e) => acc + (e.amount || 0), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || amount <= 0 || !recipient) return;

    addExpense({
      branchId: activeBranch.id,
      category,
      description,
      amount,
      paymentMethod,
      recipient,
      approvedBy,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('es-CO')
    });

    setShowAddModal(false);
    setDescription('');
    setAmount(0);
    setRecipient('');
    sounds.playCashRegister();
    confetti({
      particleCount: 35,
      spread: 50,
      origin: { y: 0.6 }
    });
  };

  const stats = [
    {
      label: 'Total Egresos',
      value: `$${totalExpenses.toLocaleString('es-CO')} COP`,
      subValue: `${filteredExpenses.length} comprobantes`,
      icon: TrendingDown,
      highlight: true
    },
    {
      label: 'Caja Menor Utilizada',
      value: `$${pettyCashTotal.toLocaleString('es-CO')} COP`,
      subValue: 'Fondo reembolsable',
      icon: DollarSign
    },
    {
      label: 'Insumos y Proveedores',
      value: `$${suppliesTotal.toLocaleString('es-CO')} COP`,
      subValue: 'Costo operativo',
      icon: Building
    }
  ];

  // CSV Export Handler with UTF-8 BOM & ';' Delimiter
  const handleExportExpensesCsv = () => {
    sounds.playBeep(880, 0.05);
    const headers = [
      'Fecha',
      'Hora',
      'Categoría',
      'Descripción / Concepto',
      'Beneficiario / Proveedor',
      'Medio de Pago',
      'Autorizado Por',
      'Monto (COP)'
    ];

    const rows = filteredExpenses.map(e => [
      e.date,
      e.time || 'N/A',
      e.category.toUpperCase(),
      e.description,
      e.recipient,
      e.paymentMethod.replace('_', ' ').toUpperCase(),
      e.approvedBy,
      Math.round(e.amount)
    ]);

    exportToCsvWithBom({
      filename: `Comprobantes_Egresos_${activeBranch.code}_${new Date().toISOString().split('T')[0]}`,
      headers,
      rows
    });

    confetti({
      particleCount: 30,
      spread: 50,
      origin: { y: 0.6 }
    });
  };

  // Excel .xlsx XML Export Handler with COP formatting
  const handleExportExpensesExcel = () => {
    sounds.playBeep(920, 0.05);
    const columns: ExcelColumn[] = [
      { header: 'Fecha', type: 'string', width: 100 },
      { header: 'Hora', type: 'string', width: 90 },
      { header: 'Categoría', type: 'string', width: 130 },
      { header: 'Descripción / Concepto', type: 'string', width: 220 },
      { header: 'Beneficiario / Proveedor', type: 'string', width: 180 },
      { header: 'Medio de Pago', type: 'string', width: 130 },
      { header: 'Autorizado Por', type: 'string', width: 160 },
      { header: 'Monto', type: 'currency', width: 130 }
    ];

    const rows = filteredExpenses.map(e => [
      e.date,
      e.time || '',
      e.category.toUpperCase(),
      e.description,
      e.recipient,
      e.paymentMethod.replace('_', ' ').toUpperCase(),
      e.approvedBy,
      e.amount
    ]);

    exportToExcelXmlCop({
      filename: `Egresos_${activeBranch.code}_${new Date().toISOString().split('T')[0]}`,
      sheetName: `Egresos ${activeBranch.code}`,
      columns,
      rows
    });

    confetti({
      particleCount: 35,
      spread: 55,
      origin: { y: 0.6 }
    });
  };

  const headerActions = (
    <div className="flex items-center gap-2 flex-wrap">
      <button
        id="btn-export-expenses-csv"
        onClick={handleExportExpensesCsv}
        className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-600 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
        title="Exportar archivo CSV con UTF-8 BOM y delimitador estándar (;)"
      >
        <Download className="w-3.5 h-3.5 text-emerald-700" />
        <span>CSV (BOM ;)</span>
      </button>

      <button
        id="btn-export-expenses-excel"
        onClick={handleExportExpensesExcel}
        className="px-3 py-2 bg-[#0E4D82] hover:bg-[#09355b] text-white border border-[#0E4D82] font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
        title="Exportar hoja de cálculo Excel (.xlsx) con celdas formateadas en Pesos Colombianos COP ($)"
      >
        <FileSpreadsheet className="w-3.5 h-3.5 text-[#D9784D]" />
        <span>Excel (.xlsx COP)</span>
      </button>

      <button
        id="btn-add-expense"
        onClick={() => setShowAddModal(true)}
        className="px-4 py-2 bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 active:scale-95"
      >
        <Plus className="w-4 h-4" />
        <span>Registrar Nuevo Egreso</span>
      </button>
    </div>
  );

  const filterBar = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'Todos' },
          { id: 'insumos', label: 'Insumos' },
          { id: 'servicios', label: 'Servicios Públicos' },
          { id: 'mantenimiento', label: 'Mantenimiento' },
          { id: 'nomina', label: 'Nómina / Turnos' },
          { id: 'caja_menor', label: 'Caja Menor' },
          { id: 'proveedores', label: 'Proveedores' }
        ].map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === cat.id
                ? 'bg-[#0E4D82] text-white font-bold shadow-xs'
                : 'bg-white text-[#0E4D82] border border-[#5D8AA8]/30 hover:bg-[#5D8AA8]/15'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <span className="text-xs text-[#0E4D82]/70 font-mono font-bold">
        {filteredExpenses.length} Comprobantes
      </span>
    </div>
  );

  return (
    <ModuleWrapper
      moduleId="expenses"
      title="Control de Gastos y Egresos Operativos"
      subtitle="Registro de compras menores, servicios, nómina y proveedores en tiempo real"
      icon={ReceiptText}
      badgeText="Gastos & Flujo"
      badgeVariant="terracotta"
      actions={headerActions}
      stats={stats}
      filters={filterBar}
    >
      <div className="space-y-6 select-none">
        {/* Table in Pure White Card with Adriatic Teal Border */}
        <div className="bg-white rounded-2xl border border-[#5D8AA8]/35 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#0E4D82] text-white font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Comprobante</th>
                  <th className="py-3 px-3">Fecha / Hora</th>
                  <th className="py-3 px-3">Categoría</th>
                  <th className="py-3 px-3">Descripción</th>
                  <th className="py-3 px-3">Beneficiario</th>
                  <th className="py-3 px-3">Medio de Pago</th>
                  <th className="py-3 px-4 text-right">Monto ($ COP)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#5D8AA8]/15">
                {filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-[#5D8AA8]/5 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#0E4D82]">{exp.voucherNumber}</td>
                    <td className="py-3.5 px-3 text-slate-600">{exp.date} • {exp.time}</td>
                    <td className="py-3.5 px-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#5D8AA8]/20 text-[#0E4D82] border border-[#5D8AA8]/30 uppercase">
                        {exp.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-medium text-slate-800">{exp.description}</td>
                    <td className="py-3.5 px-3 text-slate-700">{exp.recipient}</td>
                    <td className="py-3.5 px-3 text-slate-600 capitalize">{exp.paymentMethod.replace('_', ' ')}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-black text-[#D9784D]">
                      ${(exp.amount ?? 0).toLocaleString('es-CO')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal: Add Expense */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-3xl shadow-2xl border border-[#5D8AA8] w-full max-w-lg overflow-hidden">
              <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
                <h3 className="font-bold text-base text-white flex items-center gap-2">
                  <ReceiptText className="w-5 h-5 text-[#D9784D]" />
                  <span>Registrar Comprobante de Egreso</span>
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                    Descripción del Gasto *
                  </label>
                  <input
                    type="text"
                    required
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Ej: Compra de 5kg de limones en plaza de mercado"
                    className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] focus:ring-2 focus:ring-[#D9784D]/20 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                      Monto ($ COP) *
                    </label>
                    <input
                      type="number"
                      required
                      value={amount || ''}
                      onChange={e => setAmount(Number(e.target.value))}
                      placeholder="0"
                      className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl font-mono text-xs text-[#0E4D82] focus:border-[#D9784D] focus:ring-2 focus:ring-[#D9784D]/20 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                      Categoría
                    </label>
                    <select
                      value={category}
                      onChange={e => setCategory(e.target.value as ExpenseRecord['category'])}
                      className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs bg-white text-[#0E4D82] outline-none"
                    >
                      <option value="insumos">Insumos</option>
                      <option value="servicios">Servicios Públicos</option>
                      <option value="mantenimiento">Mantenimiento</option>
                      <option value="nomina">Nómina / Turnos</option>
                      <option value="caja_menor">Caja Menor</option>
                      <option value="proveedores">Proveedores</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                      Medio de Pago
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={e => setPaymentMethod(e.target.value as ExpenseRecord['paymentMethod'])}
                      className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs bg-white text-[#0E4D82] outline-none"
                    >
                      <option value="caja_menor">Caja Menor (Efectivo)</option>
                      <option value="transferencia">Transferencia Bancaria</option>
                      <option value="tarjeta">Tarjeta Débito/Crédito</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                      Beneficiario / Proveedor *
                    </label>
                    <input
                      type="text"
                      required
                      value={recipient}
                      onChange={e => setRecipient(e.target.value)}
                      placeholder="Ej: Distribuidora Central"
                      className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none"
                    />
                  </div>
                </div>

                <div className="pt-3 flex justify-end gap-2 border-t border-[#5D8AA8]/20">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs shadow-md transition-all"
                  >
                    Guardar Comprobante
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </ModuleWrapper>
  );
};
