import React, { useState } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { InventoryItem, MenuItem, Supplier } from '../../types';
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
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/audio';
import { exportToCsvWithBom, exportToExcelXmlCop, ExcelColumn } from '../../utils/excelExport';

export const InventoryModule: React.FC = () => {
  const { inventory, menu, suppliers, restockInventory } = useAurora();
  const [activeTab, setActiveTab] = useState<'stock' | 'escandallo' | 'suppliers'>('stock');
  const [searchQuery, setSearchQuery] = useState('');
  const [restockModalItem, setRestockModalItem] = useState<InventoryItem | null>(null);
  const [restockQuantity, setRestockQuantity] = useState<number>(10);
  const [selectedRecipeItem, setSelectedRecipeItem] = useState<MenuItem | null>(menu[0] || null);

  const lowStockItems = inventory.filter(i => i.currentStock <= i.minimumStock);
  const totalInventoryValue = inventory.reduce((acc, i) => acc + i.currentStock * i.unitCost, 0);

  // CSV Export for Inventory (UTF-8 BOM + Semicolon)
  const handleExportInventoryCsv = () => {
    sounds.playBeep(880, 0.05);
    const headers = [
      'Insumo / Materia Prima',
      'Categoría',
      'Unidad de Medida',
      'Stock Actual',
      'Stock Mínimo Alerta',
      'Costo Unitario (COP)',
      'Valorización Total (COP)',
      'Estado Alerta'
    ];

    const rows = inventory.map(item => [
      item.name,
      item.category,
      item.unit,
      item.currentStock,
      item.minimumStock,
      Math.round(item.unitCost),
      Math.round(item.currentStock * item.unitCost),
      item.currentStock <= item.minimumStock ? 'REABASTECER (BAJO)' : 'OK'
    ]);

    exportToCsvWithBom({
      filename: `Inventario_Stock_AURORA_${new Date().toISOString().split('T')[0]}`,
      headers,
      rows
    });

    confetti({
      particleCount: 30,
      spread: 50,
      origin: { y: 0.6 }
    });
  };

  // Excel .xlsx XML Export for Inventory with COP currency format
  const handleExportInventoryExcel = () => {
    sounds.playBeep(920, 0.05);
    const columns: ExcelColumn[] = [
      { header: 'Insumo / Materia Prima', type: 'string', width: 180 },
      { header: 'Categoría', type: 'string', width: 130 },
      { header: 'Unidad', type: 'string', width: 90 },
      { header: 'Stock Actual', type: 'number', width: 110 },
      { header: 'Stock Mínimo', type: 'number', width: 110 },
      { header: 'Costo Unitario', type: 'currency', width: 130 },
      { header: 'Valorización Total', type: 'currency', width: 140 },
      { header: 'Estado', type: 'string', width: 120 }
    ];

    const rows = inventory.map(item => [
      item.name,
      item.category,
      item.unit,
      item.currentStock,
      item.minimumStock,
      item.unitCost,
      item.currentStock * item.unitCost,
      item.currentStock <= item.minimumStock ? 'REABASTECER' : 'OK'
    ]);

    exportToExcelXmlCop({
      filename: `Inventario_Valorizado_AURORA_${new Date().toISOString().split('T')[0]}`,
      sheetName: 'Inventario y Valorización',
      columns,
      rows
    });

    confetti({
      particleCount: 35,
      spread: 55,
      origin: { y: 0.6 }
    });
  };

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

  const stats = [
    {
      label: 'Valor en Bodega',
      value: `$${Math.round(totalInventoryValue).toLocaleString('es-CO')} COP`,
      subValue: 'Costo promedio ponderado',
      icon: DollarSign
    },
    {
      label: 'Alertas Stock Mínimo',
      value: `${lowStockItems.length} Insumos`,
      subValue: 'Requieren reabastecimiento',
      icon: AlertTriangle,
      highlight: lowStockItems.length > 0
    },
    {
      label: 'Fichas Técnicas Activas',
      value: `${menu.length} Recetas`,
      subValue: 'Deducción automática POS',
      icon: ChefHat
    },
    {
      label: 'Proveedores Homologados',
      value: `${suppliers.length} Registrados`,
      subValue: 'Condiciones pactadas',
      icon: Truck
    }
  ];

  const filterTabs = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-[#5D8AA8]/30">
        <button
          onClick={() => setActiveTab('stock')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'stock'
              ? 'bg-[#0E4D82] text-white shadow-xs'
              : 'text-[#0E4D82] hover:bg-[#5D8AA8]/15'
          }`}
        >
          Insumos & Stock ({inventory.length})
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

      <div className="flex items-center gap-2 flex-wrap">
        {activeTab === 'stock' && (
          <div className="relative w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#5D8AA8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar insumo..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-[#5D8AA8]/40 rounded-xl text-[#0E4D82] focus:border-[#D9784D] outline-none"
            />
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <button
            id="btn-export-inventory-csv"
            onClick={handleExportInventoryCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold shadow-xs transition-colors"
            title="Exportar archivo CSV con codificación UTF-8 BOM y delimitador estándar (;)"
          >
            <Download className="w-3.5 h-3.5 text-emerald-700" />
            <span>CSV (BOM ;)</span>
          </button>
          <button
            id="btn-export-inventory-excel"
            onClick={handleExportInventoryExcel}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#0E4D82] bg-[#0E4D82] hover:bg-[#09355b] text-white text-xs font-bold shadow-xs transition-colors"
            title="Exportar hoja de cálculo Excel (.xlsx) con celdas formateadas en Pesos Colombianos COP ($)"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#D9784D]" />
            <span>Excel (.xlsx COP)</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <ModuleWrapper
      moduleId="inventory"
      title="Compras, Insumos & Escandallo Gastronómico"
      subtitle="Control de recetas técnicas, deducción de mermas y valorización de inventarios"
      icon={Boxes}
      badgeText="Inventarios"
      badgeVariant="teal"
      stats={stats}
      filters={filterTabs}
    >
      <div className="space-y-6 select-none">
        {/* TAB 1: STOCK INSUMOS */}
        {activeTab === 'stock' && (
          <div className="bg-white rounded-2xl border border-[#5D8AA8]/35 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#0E4D82] text-white font-bold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">Insumo</th>
                    <th className="py-3 px-3">Categoría</th>
                    <th className="py-3 px-3">Unidad Medida</th>
                    <th className="py-3 px-3">Stock Actual</th>
                    <th className="py-3 px-3">Stock Mínimo</th>
                    <th className="py-3 px-3">Costo Unitario</th>
                    <th className="py-3 px-3">Valor Total</th>
                    <th className="py-3 px-4 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5D8AA8]/15">
                  {inventory
                    .filter(
                      i =>
                        i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        i.category.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map(item => {
                      const isLow = item.currentStock <= item.minimumStock;
                      return (
                        <tr key={item.id} className="hover:bg-[#5D8AA8]/5 transition-colors">
                          <td className="py-3.5 px-4 font-bold text-[#0E4D82]">{item.name}</td>
                          <td className="py-3.5 px-3">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#5D8AA8]/20 text-[#0E4D82] border border-[#5D8AA8]/30 uppercase">
                              {item.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 font-mono text-slate-600">{item.unit}</td>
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
                          <td className="py-3.5 px-3 font-mono font-bold text-[#0E4D82]">
                            ${Math.round((item.currentStock ?? 0) * (item.unitCost ?? 0)).toLocaleString('es-CO')}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => setRestockModalItem(item)}
                              className="px-3 py-1.5 rounded-xl bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs shadow-xs transition-all"
                            >
                              + Reabastecer
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: ESCANDALLO & RECETAS TÉCNICAS */}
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
                          <th className="pb-2 text-right">Costo Calculado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#5D8AA8]/15">
                        {selectedRecipeItem.recipeIngredients?.map((ing, idx) => {
                          const invItem = inventory.find(i => i.id === ing.ingredientId);
                          const ingCost = invItem ? invItem.unitCost * ing.quantity : 0;
                          return (
                            <tr key={idx}>
                              <td className="py-2.5 font-semibold text-[#0E4D82]">
                                {invItem ? invItem.name : ing.ingredientId}
                              </td>
                              <td className="py-2.5 font-mono">{ing.quantity}</td>
                              <td className="py-2.5 font-mono text-slate-500">{ing.unit}</td>
                              <td className="py-2.5 font-mono font-bold text-right text-slate-700">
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

        {/* TAB 3: SUPPLIERS */}
        {activeTab === 'suppliers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {suppliers.map(sup => (
              <div
                key={sup.id}
                className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#0E4D82]">{sup.name}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#5D8AA8]/20 text-[#0E4D82] border border-[#5D8AA8]/30 uppercase">
                    {sup.category || 'General'}
                  </span>
                </div>
                <div className="text-xs text-slate-600 space-y-1 font-mono">
                  <p>NIT: {sup.nit}</p>
                  <p>Contacto: {sup.contactName}</p>
                  <p>Tel: {sup.phone}</p>
                  <p className="text-[11px] text-slate-500">
                    Días Entrega:{' '}
                    {Array.isArray(sup.deliveryDays) && sup.deliveryDays.length > 0
                      ? sup.deliveryDays.join(', ')
                      : `${sup.leadTimeDays || 1} día(s)`}
                  </p>
                  <p className="text-[11px] text-[#D9784D] font-bold">
                    Plazo: {sup.paymentTerms || `${sup.paymentTermsDays || 0} días`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Restock Modal */}
        {restockModalItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-3xl shadow-2xl border border-[#5D8AA8] w-full max-w-md overflow-hidden">
              <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Boxes className="w-5 h-5 text-[#D9784D]" />
                  <span>Reabastecer Insumo</span>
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
                    className="px-5 py-2.5 rounded-xl bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs shadow-md transition-all"
                  >
                    Confirmar Entrada de Stock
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
