import React, { useState, useMemo } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { InventoryItem, MenuItem, Supplier, PurchaseInvoice, BaseUnitMeasure } from '../../types';
import { ModuleWrapper } from '../common/ModuleWrapper';
import {
  Boxes,
  AlertTriangle,
  Plus,
  Search,
  Scale,
  DollarSign,
  ChefHat,
  Truck,
  Download,
  FileSpreadsheet,
  Printer,
  FileText,
  Edit2,
  CheckCircle,
  Clock,
  ArrowUpRight,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/audio';
import { exportToCsvWithBom, exportToNativeXlsx } from '../../utils/excelExport';
import { SupplierModal } from './SupplierModal';
import { NewInventoryItemModal } from './NewInventoryItemModal';
import { PurchaseInvoiceModal } from './PurchaseInvoiceModal';
import { ThermalPurchaseOrderModal } from '../common/ThermalPurchaseOrderModal';

export const InventoryModule: React.FC = () => {
  const {
    inventory,
    menu,
    suppliers,
    purchaseInvoices,
    restockInventory,
    payPurchaseInvoice,
    activeBranch
  } = useAurora();

  const [activeTab, setActiveTab] = useState<'stock' | 'purchases' | 'escandallo' | 'suppliers'>('stock');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Modals state
  const [showNewItemModal, setShowNewItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  const [showPurchaseInvoiceModal, setShowPurchaseInvoiceModal] = useState(false);
  const [thermalInvoiceModal, setThermalInvoiceModal] = useState<PurchaseInvoice | null>(null);

  const [restockModalItem, setRestockModalItem] = useState<InventoryItem | null>(null);
  const [restockQuantity, setRestockQuantity] = useState<number>(10);
  const [selectedRecipeItem, setSelectedRecipeItem] = useState<MenuItem | null>(menu[0] || null);

  // Computed metrics
  const lowStockItems = useMemo(
    () => inventory.filter(i => i.currentStock <= i.minimumStock),
    [inventory]
  );
  const totalInventoryValue = useMemo(
    () => inventory.reduce((acc, i) => acc + i.currentStock * i.unitCost, 0),
    [inventory]
  );
  const pendingInvoicesTotal = useMemo(
    () =>
      purchaseInvoices
        .filter(p => p.paymentStatus === 'pending')
        .reduce((sum, p) => sum + p.totalAmount, 0),
    [purchaseInvoices]
  );

  // Filtered inventory list
  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.unit.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [inventory, categoryFilter, searchQuery]);

  // Inventory categories list
  const inventoryCategories = useMemo(() => {
    const set = new Set<string>();
    inventory.forEach(i => set.add(i.category));
    return Array.from(set);
  }, [inventory]);

  // Helper for Cost per gram/ml display
  const renderCostDetail = (item: InventoryItem) => {
    if (item.unit === 'kg') {
      const perG = item.costPerGramOrUnit || Number((item.unitCost / 1000).toFixed(2));
      return `$${perG} / g`;
    }
    if (item.unit === 'L') {
      const perMl = item.costPerGramOrUnit || Number((item.unitCost / 1000).toFixed(2));
      return `$${perMl} / ml`;
    }
    return `$${item.unitCost.toLocaleString('es-CO')} / un`;
  };

  // Restock action
  const handleRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockModalItem || restockQuantity <= 0) return;
    restockInventory(restockModalItem.id, restockQuantity);
    setRestockModalItem(null);
    sounds.playKitchenChime();
    confetti({
      particleCount: 30,
      spread: 50,
      origin: { y: 0.6 }
    });
  };

  // Pay pending invoice
  const handlePayInvoice = (inv: PurchaseInvoice) => {
    payPurchaseInvoice(inv.id, 'efectivo');
    sounds.playCashRegister();
    confetti({
      particleCount: 35,
      spread: 60,
      origin: { y: 0.6 }
    });
  };

  // Native XLSX Export with Auto-Totals and formatting
  const handleExportInventoryExcel = () => {
    sounds.playBeep(920, 0.05);

    if (activeTab === 'purchases') {
      const headers = [
        'Nº Factura',
        'Fecha',
        'Proveedor',
        'NIT Proveedor',
        'Nº Ítems',
        'Estado de Pago',
        'Forma de Pago',
        'Recibido Por',
        'Total ($ COP)'
      ];

      const rows = purchaseInvoices.map(inv => [
        inv.invoiceNumber,
        inv.date,
        inv.supplierName,
        inv.supplierNit,
        inv.items.length,
        inv.paymentStatus === 'paid' ? 'PAGADA' : 'CRÉDITO PENDIENTE',
        inv.paymentMethod.replace('_', ' ').toUpperCase(),
        inv.receivedBy,
        inv.totalAmount
      ]);

      const totalSum = purchaseInvoices.reduce((acc, p) => acc + p.totalAmount, 0);
      const totalRow = [
        'TOTAL FACTURAS',
        '',
        '',
        '',
        '',
        '',
        '',
        `${purchaseInvoices.length} facturas`,
        totalSum
      ];

      exportToNativeXlsx({
        filename: `Facturas_Compras_${activeBranch.code}_${new Date().toISOString().split('T')[0]}`,
        sheetName: 'Facturas de Compra',
        headers,
        rows,
        totalRow
      });
      return;
    }

    // Default: Inventory stock
    const headers = [
      'Insumo / Materia Prima',
      'Categoría',
      'Unidad Medida',
      'Stock Actual',
      'Stock Mínimo Alerta',
      'Costo Unitario ($ COP)',
      'Costo Base (g / ml / un)',
      'Valorización Total ($ COP)',
      'Estado'
    ];

    const rows = filteredInventory.map(item => [
      item.name,
      item.category,
      item.unit,
      item.currentStock,
      item.minimumStock,
      item.unitCost,
      renderCostDetail(item),
      Math.round(item.currentStock * item.unitCost),
      item.currentStock <= item.minimumStock ? 'REABASTECER (BAJO)' : 'OK'
    ]);

    const totalVal = filteredInventory.reduce((acc, i) => acc + i.currentStock * i.unitCost, 0);
    const totalRow = [
      'VALOR TOTAL EN BODEGA',
      '',
      '',
      '',
      '',
      '',
      '',
      Math.round(totalVal),
      `${filteredInventory.length} Insumos`
    ];

    exportToNativeXlsx({
      filename: `Inventario_Valorizado_${activeBranch.code}_${new Date().toISOString().split('T')[0]}`,
      sheetName: 'Inventario de Bodega',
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

  // CSV Export
  const handleExportInventoryCsv = () => {
    sounds.playBeep(880, 0.05);
    const headers = [
      'Insumo',
      'Categoría',
      'Unidad',
      'Stock Actual',
      'Stock Mínimo',
      'Costo Unitario',
      'Valor Total',
      'Estado'
    ];

    const rows = filteredInventory.map(item => [
      item.name,
      item.category,
      item.unit,
      item.currentStock,
      item.minimumStock,
      Math.round(item.unitCost),
      Math.round(item.currentStock * item.unitCost),
      item.currentStock <= item.minimumStock ? 'BAJO STOCK' : 'OK'
    ]);

    exportToCsvWithBom({
      filename: `Inventario_${activeBranch.code}_${new Date().toISOString().split('T')[0]}`,
      headers,
      rows
    });
  };

  const stats = [
    {
      label: 'Valor Total en Bodega',
      value: `$${Math.round(totalInventoryValue).toLocaleString('es-CO')} COP`,
      subValue: `${inventory.length} insumos catalogados`,
      icon: DollarSign
    },
    {
      label: 'Alertas Stock Mínimo',
      value: `${lowStockItems.length} Insumos`,
      subValue: 'Requieren reabastecimiento urgente',
      icon: AlertTriangle,
      highlight: lowStockItems.length > 0
    },
    {
      label: 'Cuentas x Pagar Proveedor',
      value: `$${pendingInvoicesTotal.toLocaleString('es-CO')} COP`,
      subValue: `${purchaseInvoices.filter(p => p.paymentStatus === 'pending').length} facturas a crédito`,
      icon: Truck
    },
    {
      label: 'Fichas Técnicas Activas',
      value: `${menu.length} Recetas`,
      subValue: 'Costeo por gramo enlazado',
      icon: ChefHat
    }
  ];

  const filterTabs = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {/* Module Tabs */}
      <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-[#5D8AA8]/30">
        <button
          onClick={() => setActiveTab('stock')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'stock'
              ? 'bg-[#0E4D82] text-white shadow-xs'
              : 'text-[#0E4D82] hover:bg-[#5D8AA8]/15'
          }`}
        >
          Insumos & Bodega ({inventory.length})
        </button>

        <button
          onClick={() => setActiveTab('purchases')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'purchases'
              ? 'bg-[#0E4D82] text-white shadow-xs'
              : 'text-[#0E4D82] hover:bg-[#5D8AA8]/15'
          }`}
        >
          <span>Facturas & Entradas ({purchaseInvoices.length})</span>
          {purchaseInvoices.some(p => p.paymentStatus === 'pending') && (
            <span className="w-2 h-2 rounded-full bg-[#D9784D] inline-block animate-pulse"></span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('escandallo')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'escandallo'
              ? 'bg-[#0E4D82] text-white shadow-xs'
              : 'text-[#0E4D82] hover:bg-[#5D8AA8]/15'
          }`}
        >
          Fichas Técnicas & Escandallo
        </button>

        <button
          onClick={() => setActiveTab('suppliers')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'suppliers'
              ? 'bg-[#0E4D82] text-white shadow-xs'
              : 'text-[#0E4D82] hover:bg-[#5D8AA8]/15'
          }`}
        >
          Proveedores ({suppliers.length})
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 flex-wrap">
        {activeTab === 'stock' && (
          <div className="relative w-48">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#5D8AA8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar insumo o unidad..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-[#5D8AA8]/40 rounded-xl text-[#0E4D82] focus:border-[#D9784D] outline-none"
            />
          </div>
        )}

        {/* Export Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            id="btn-export-inventory-csv"
            onClick={handleExportInventoryCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold shadow-xs transition-colors"
            title="Exportar archivo CSV con codificación UTF-8 BOM (;)"
          >
            <Download className="w-3.5 h-3.5 text-emerald-700" />
            <span>CSV (BOM)</span>
          </button>
          <button
            id="btn-export-inventory-excel"
            onClick={handleExportInventoryExcel}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#0E4D82] bg-[#0E4D82] hover:bg-[#09355b] text-white text-xs font-bold shadow-xs transition-colors"
            title="Exportar hoja de cálculo Excel (.xlsx nativo) con formato de moneda COP"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#D9784D]" />
            <span>Excel (.xlsx)</span>
          </button>
        </div>
      </div>
    </div>
  );

  const headerActions = (
    <div className="flex items-center gap-2 flex-wrap">
      <button
        id="btn-add-supplier"
        onClick={() => {
          setEditingSupplier(null);
          setShowSupplierModal(true);
        }}
        className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
      >
        <Truck className="w-3.5 h-3.5 text-[#0E4D82]" />
        <span>+ Proveedor</span>
      </button>

      <button
        id="btn-new-inventory-item"
        onClick={() => {
          setEditingItem(null);
          setShowNewItemModal(true);
        }}
        className="px-3 py-2 bg-white hover:bg-[#0E4D82]/5 text-[#0E4D82] border border-[#0E4D82]/30 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
      >
        <Plus className="w-3.5 h-3.5 text-[#0E4D82]" />
        <span>+ Nuevo Insumo</span>
      </button>

      <button
        id="btn-record-purchase-invoice"
        onClick={() => setShowPurchaseInvoiceModal(true)}
        className="px-4 py-2 bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
      >
        <FileSpreadsheet className="w-4 h-4" />
        <span>+ Registrar Factura de Compra</span>
      </button>
    </div>
  );

  return (
    <ModuleWrapper
      moduleId="inventory"
      title="Compras, Insumos & Escandallo Gastronómico"
      subtitle="Gestión de proveedores, unidades de masa/volumen, costeo por gramo y compras interconectadas"
      icon={Boxes}
      badgeText="Bodega & Compras"
      badgeVariant="teal"
      actions={headerActions}
      stats={stats}
      filters={filterTabs}
    >
      <div className="space-y-6 select-none">
        {/* TAB 1: STOCK & INSUMOS */}
        {activeTab === 'stock' && (
          <div className="bg-white rounded-2xl border border-[#5D8AA8]/35 shadow-xs overflow-hidden">
            {/* Category pills for stock */}
            <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2 overflow-x-auto">
              <button
                onClick={() => setCategoryFilter('all')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  categoryFilter === 'all'
                    ? 'bg-[#0E4D82] text-white'
                    : 'bg-white text-slate-600 border border-slate-300'
                }`}
              >
                Todas ({inventory.length})
              </button>
              {inventoryCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    categoryFilter === cat
                      ? 'bg-[#0E4D82] text-white'
                      : 'bg-white text-slate-600 border border-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#0E4D82] text-white font-bold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">Insumo / Materia Prima</th>
                    <th className="py-3 px-3">Categoría</th>
                    <th className="py-3 px-2">Unidad</th>
                    <th className="py-3 px-3">Stock en Bodega</th>
                    <th className="py-3 px-3">Stock Mínimo</th>
                    <th className="py-3 px-3">Costo Compra</th>
                    <th className="py-3 px-3">Costo Base Escandallo</th>
                    <th className="py-3 px-3">Valor Total</th>
                    <th className="py-3 px-4 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5D8AA8]/15">
                  {filteredInventory.map(item => {
                    const isLow = item.currentStock <= item.minimumStock;
                    return (
                      <tr key={item.id} className="hover:bg-[#5D8AA8]/5 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#0E4D82]">{item.name}</div>
                          {item.supplierId && (
                            <div className="text-[10px] text-slate-400">
                              Prov:{' '}
                              {suppliers.find(s => s.id === item.supplierId)?.name || 'Asignado'}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#5D8AA8]/20 text-[#0E4D82] border border-[#5D8AA8]/30 uppercase">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-2 font-mono font-bold text-slate-700">
                          {item.unit}
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`font-bold font-mono px-2 py-0.5 rounded-md ${
                              isLow
                                ? 'bg-[#D9784D]/20 text-[#D9784D] border border-[#D9784D]/40'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {item.currentStock} {item.unit}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-mono text-slate-500">
                          {item.minimumStock} {item.unit}
                        </td>
                        <td className="py-3.5 px-3 font-mono text-slate-700">
                          ${(item.unitCost ?? 0).toLocaleString('es-CO')}
                        </td>
                        <td className="py-3.5 px-3 font-mono font-bold text-emerald-800">
                          {renderCostDetail(item)}
                        </td>
                        <td className="py-3.5 px-3 font-mono font-black text-[#0E4D82]">
                          ${Math.round((item.currentStock ?? 0) * (item.unitCost ?? 0)).toLocaleString('es-CO')}
                        </td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => {
                                setEditingItem(item);
                                setShowNewItemModal(true);
                              }}
                              className="p-1.5 text-slate-500 hover:text-[#0E4D82] hover:bg-slate-100 rounded-lg transition-colors"
                              title="Editar Insumo"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setRestockModalItem(item)}
                              className="px-2.5 py-1 rounded-lg bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-[11px] shadow-xs transition-all cursor-pointer"
                            >
                              + Entrada
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: FACTURAS DE COMPRA & ENTRADAS */}
        {activeTab === 'purchases' && (
          <div className="bg-white rounded-2xl border border-[#5D8AA8]/35 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-xs text-[#0E4D82] uppercase tracking-wide">
                  Histórico de Facturas Comerciales de Entrada
                </h4>
                <p className="text-[11px] text-slate-500">
                  Control de compras a proveedores, remisiones y soporte de liquidación
                </p>
              </div>
              <button
                onClick={() => setShowPurchaseInvoiceModal(true)}
                className="px-3 py-1.5 bg-[#D9784D] hover:bg-[#C26338] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Nueva Entrada de Compra</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#0E4D82] text-white font-bold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">Nº Factura</th>
                    <th className="py-3 px-3">Fecha</th>
                    <th className="py-3 px-3">Proveedor / NIT</th>
                    <th className="py-3 px-3">Ítems Comprados</th>
                    <th className="py-3 px-3">Estado de Pago</th>
                    <th className="py-3 px-3">Medio de Pago</th>
                    <th className="py-3 px-3 text-right">Total Factura</th>
                    <th className="py-3 px-4 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5D8AA8]/15">
                  {purchaseInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-500">
                        No hay facturas de compra registradas. Pulsa '+ Nueva Entrada de Compra' para ingresar insumos.
                      </td>
                    </tr>
                  ) : (
                    purchaseInvoices.map(inv => {
                      const isPending = inv.paymentStatus === 'pending';
                      return (
                        <tr key={inv.id} className="hover:bg-[#5D8AA8]/5 transition-colors">
                          <td className="py-3 px-4 font-mono font-bold text-[#0E4D82]">
                            {inv.invoiceNumber}
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-600">
                            {inv.date}
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-bold text-slate-800">{inv.supplierName}</div>
                            <div className="text-[10px] text-slate-500 font-mono">NIT: {inv.supplierNit}</div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="text-slate-700">
                              <span className="font-bold">{inv.items.length} productos</span>
                              <p className="text-[10px] text-slate-500 truncate max-w-[180px]">
                                {inv.items.map(i => `${i.quantity} ${i.unit} ${i.name}`).join(', ')}
                              </p>
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                isPending
                                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {isPending ? 'Crédito Pendiente' : 'Pagada'}
                            </span>
                          </td>
                          <td className="py-3 px-3 capitalize text-slate-600 font-medium">
                            {inv.paymentMethod.replace('_', ' ')}
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-black text-sm text-[#0E4D82]">
                            ${inv.totalAmount.toLocaleString('es-CO')}
                          </td>
                          <td className="py-3 px-4 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1.5">
                              {isPending && (
                                <button
                                  onClick={() => handlePayInvoice(inv)}
                                  className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold shadow-xs transition-colors flex items-center gap-1"
                                  title="Marcar como pagada y asentar egreso"
                                >
                                  <DollarSign className="w-3 h-3" />
                                  <span>Pagar</span>
                                </button>
                              )}
                              <button
                                onClick={() => setThermalInvoiceModal(inv)}
                                className="p-1.5 text-[#0E4D82] hover:bg-[#0E4D82]/10 rounded-lg transition-colors"
                                title="Imprimir Tirilla Térmica de Bodega (80mm)"
                              >
                                <Printer className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ESCANDALLO & RECETAS TÉCNICAS */}
        {activeTab === 'escandallo' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Menu dishes list */}
            <div className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-3">
              <h3 className="font-bold text-sm text-[#0E4D82] flex items-center gap-2">
                <ChefHat className="w-4 h-4 text-[#D9784D]" />
                <span>Platos del Menú ({menu.length})</span>
              </h3>

              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1 custom-scrollbar">
                {menu.map(dish => (
                  <button
                    key={dish.id}
                    onClick={() => setSelectedRecipeItem(dish)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                      selectedRecipeItem?.id === dish.id
                        ? 'bg-[#0E4D82] text-white border-[#0E4D82] shadow-sm'
                        : 'bg-white border-[#5D8AA8]/25 hover:bg-[#5D8AA8]/10 text-[#0E4D82]'
                    }`}
                  >
                    <div>
                      <h5 className="font-bold text-xs">{dish.name}</h5>
                      <span
                        className={`text-[10px] ${
                          selectedRecipeItem?.id === dish.id ? 'text-[#EBE6D8]/80' : 'text-slate-500'
                        }`}
                      >
                        {dish.recipeIngredients?.length || 0} ingredientes en ficha
                      </span>
                    </div>
                    <span className="font-bold text-xs font-mono">
                      ${(dish.price ?? 0).toLocaleString('es-CO')}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Detailed Recipe Sheet */}
            {selectedRecipeItem && (
              <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#5D8AA8]/20">
                  <div>
                    <h3 className="font-extrabold text-base text-[#0E4D82]">
                      Ficha Técnica de Escandallo: {selectedRecipeItem.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Estación: <strong>{selectedRecipeItem.station}</strong> • Código: <strong>{selectedRecipeItem.code}</strong>
                    </p>
                  </div>

                  <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-xs">
                    Margen:{' '}
                    {selectedRecipeItem?.price
                      ? ((1 - (selectedRecipeItem.costPrice || 0) / selectedRecipeItem.price) * 100).toFixed(1)
                      : 0}
                    %
                  </span>
                </div>

                {/* Cost Breakdown */}
                <div className="grid grid-cols-3 gap-3 bg-[#EBE6D8]/40 p-4 rounded-xl border border-[#5D8AA8]/30 text-xs">
                  <div>
                    <span className="text-[#0E4D82]/70 text-[10px] uppercase font-bold block">
                      Precio de Venta (PVP):
                    </span>
                    <strong className="text-sm font-extrabold text-[#0E4D82]">
                      ${(selectedRecipeItem.price ?? 0).toLocaleString('es-CO')} COP
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#0E4D82]/70 text-[10px] uppercase font-bold block">
                      Costo Materia Prima:
                    </span>
                    <strong className="text-sm font-extrabold text-[#D9784D]">
                      ${(selectedRecipeItem.costPrice ?? 0).toLocaleString('es-CO')} COP
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#0E4D82]/70 text-[10px] uppercase font-bold block">
                      Utilidad Bruta:
                    </span>
                    <strong className="text-sm font-extrabold text-emerald-700">
                      ${((selectedRecipeItem.price ?? 0) - (selectedRecipeItem.costPrice ?? 0)).toLocaleString('es-CO')} COP
                    </strong>
                  </div>
                </div>

                {/* Recipe table */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0E4D82] mb-2">
                    Desglose de Ingredientes & Deducción Automática POS
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#5D8AA8]/20 text-[#0E4D82]/70 text-[10px] uppercase font-bold">
                          <th className="pb-2">Ingrediente</th>
                          <th className="pb-2">Cantidad</th>
                          <th className="pb-2">Unidad</th>
                          <th className="pb-2">Costo Base Insumo</th>
                          <th className="pb-2 text-right">Costo Calculado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#5D8AA8]/15">
                        {selectedRecipeItem.recipeIngredients?.map((ing, idx) => {
                          const invItem = inventory.find(i => i.id === ing.ingredientId);
                          let costPerUnit = invItem ? invItem.costPerGramOrUnit || invItem.unitCost : 0;
                          if (invItem && invItem.unit === 'kg' && ing.unit === 'g') {
                            costPerUnit = invItem.costPerGramOrUnit || invItem.unitCost / 1000;
                          } else if (invItem && invItem.unit === 'L' && ing.unit === 'ml') {
                            costPerUnit = invItem.costPerGramOrUnit || invItem.unitCost / 1000;
                          }
                          const ingCost = costPerUnit * ing.quantity;

                          return (
                            <tr key={idx}>
                              <td className="py-2.5 font-semibold text-[#0E4D82]">
                                {invItem ? invItem.name : ing.ingredientId}
                              </td>
                              <td className="py-2.5 font-mono">{ing.quantity}</td>
                              <td className="py-2.5 font-mono text-slate-500">{ing.unit}</td>
                              <td className="py-2.5 font-mono text-slate-600">
                                {invItem ? renderCostDetail(invItem) : 'N/A'}
                              </td>
                              <td className="py-2.5 font-mono font-bold text-right text-slate-800">
                                ${Math.round(ingCost ?? 0).toLocaleString('es-CO')} COP
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SUPPLIERS */}
        {activeTab === 'suppliers' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-[#5D8AA8]/30">
              <div>
                <h4 className="font-bold text-xs text-[#0E4D82] uppercase tracking-wide">
                  Directorio de Proveedores Homologados
                </h4>
                <p className="text-[11px] text-slate-500">
                  Condiciones de crédito, días de entrega y categorías de insumo
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingSupplier(null);
                  setShowSupplierModal(true);
                }}
                className="px-3.5 py-2 bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Registrar Proveedor</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {suppliers.map(sup => (
                <div
                  key={sup.id}
                  className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-3 relative group"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-[#0E4D82]">{sup.name}</h4>
                      <p className="text-[10px] text-slate-500 font-mono">NIT: {sup.nit}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#5D8AA8]/20 text-[#0E4D82] border border-[#5D8AA8]/30 uppercase">
                      {sup.category || 'General'}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1">
                    <p className="flex justify-between">
                      <span className="text-slate-400">Contacto:</span>
                      <span className="font-semibold">{sup.contactName}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-slate-400">Teléfono:</span>
                      <span className="font-mono font-semibold text-slate-800">{sup.phone}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-slate-400">Plazo Pago:</span>
                      <span className="font-bold text-[#D9784D]">
                        {sup.paymentTerms || `${sup.paymentTermsDays || 0} días`}
                      </span>
                    </p>
                    <p className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Despachos:</span>
                      <span>
                        {Array.isArray(sup.deliveryDays) && sup.deliveryDays.length > 0
                          ? sup.deliveryDays.join(', ')
                          : 'Bajo pedido'}
                      </span>
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex justify-end">
                    <button
                      onClick={() => {
                        setEditingSupplier(sup);
                        setShowSupplierModal(true);
                      }}
                      className="px-2.5 py-1 text-xs font-bold text-[#0E4D82] hover:bg-[#0E4D82]/10 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Editar</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MODAL: REABASTECER INSUMO */}
        {restockModalItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-3xl shadow-2xl border border-[#5D8AA8] w-full max-w-md overflow-hidden">
              <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Boxes className="w-5 h-5 text-[#D9784D]" />
                  <span>Entrada Directa de Stock</span>
                </h3>
                <button
                  onClick={() => setRestockModalItem(null)}
                  className="p-1 rounded-lg text-white/70 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleRestockSubmit} className="p-6 space-y-4">
                <div>
                  <span className="text-xs text-[#0E4D82]/70 block uppercase font-bold">
                    Insumo Seleccionado
                  </span>
                  <p className="font-bold text-base text-[#0E4D82]">{restockModalItem.name}</p>
                  <p className="text-xs text-slate-500 font-mono">
                    Stock Actual: {restockModalItem.currentStock} {restockModalItem.unit}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                    Cantidad a Ingresar ({restockModalItem.unit}) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={restockQuantity}
                    onChange={e => setRestockQuantity(Number(e.target.value))}
                    className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl font-mono text-sm font-bold text-[#0E4D82] focus:border-[#D9784D] outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#5D8AA8]/20">
                  <button
                    type="button"
                    onClick={() => setRestockModalItem(null)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                  >
                    Confirmar Entrada de Stock
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: SUPPLIER CREATE / EDIT */}
        {showSupplierModal && (
          <SupplierModal
            supplier={editingSupplier}
            onClose={() => {
              setShowSupplierModal(false);
              setEditingSupplier(null);
            }}
          />
        )}

        {/* MODAL: NEW / EDIT INVENTORY ITEM */}
        {showNewItemModal && (
          <NewInventoryItemModal
            item={editingItem}
            onClose={() => {
              setShowNewItemModal(false);
              setEditingItem(null);
            }}
          />
        )}

        {/* MODAL: PURCHASE INVOICE ENTRY */}
        {showPurchaseInvoiceModal && (
          <PurchaseInvoiceModal
            onClose={() => setShowPurchaseInvoiceModal(false)}
            onInvoiceCreated={newInv => {
              setThermalInvoiceModal(newInv);
            }}
          />
        )}

        {/* MODAL: THERMAL PURCHASE ORDER TICKET (80MM) */}
        {thermalInvoiceModal && (
          <ThermalPurchaseOrderModal
            invoice={thermalInvoiceModal}
            onClose={() => setThermalInvoiceModal(null)}
          />
        )}
      </div>
    </ModuleWrapper>
  );
};
