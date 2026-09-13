import React, { useState, useMemo } from 'react';
import { useAurora } from '../../../context/AuroraContext';
import { InventoryItem, MenuItem } from '../../../types';
import {
  Boxes,
  UtensilsCrossed,
  Plus,
  Upload,
  Download,
  Calculator,
  Search,
  Filter,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Layers,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Receipt,
  RotateCcw
} from 'lucide-react';
import { sounds } from '../../../utils/audio';

// Helper for Colombian Peso formatting
const formatCop = (val: number): string => {
  return `$${Math.round(val).toLocaleString('es-CO')}`;
};

// Unit options for insumos
const UNIT_OPTIONS: { id: string; label: string; type: 'peso' | 'volumen' | 'unidades' }[] = [
  { id: 'g', label: 'Gramos (g)', type: 'peso' },
  { id: 'kg', label: 'Kilogramos (kg)', type: 'peso' },
  { id: 'ml', label: 'Mililitros (ml)', type: 'volumen' },
  { id: 'L', label: 'Litros (L)', type: 'volumen' },
  { id: 'unidad', label: 'Unidades (und)', type: 'unidades' },
  { id: 'botella', label: 'Botella (bot)', type: 'unidades' },
  { id: 'paquete', label: 'Paquete (paq)', type: 'unidades' },
  { id: 'caja', label: 'Caja (cja)', type: 'unidades' }
];

// Sample insumos for 1-click import testing
const SAMPLE_INSUMOS_CSV = `COD-101,Lomo Fino Angus,Carnes,kg,48000,12.5,4.0,Frigorífico Guadalupe
COD-102,Queso Parmesano Reggiano,Lácteos,g,85,1500,300,Distribuidora Italiana SAS
COD-103,Aceite de Oliva Extra Virgen,Abarrotes,ml,42,5000,1000,Importadora Mediterránea
COD-104,Tomate Chonto Maduro,Verduras,kg,4200,30,8.0,Plaza Mayorista Medellín
COD-105,Ginebra Hendricks 750ml,Licores,botella,165000,8,2,Dislicores Colombia
COD-106,Pan Hamburguesa Brioche,Panadería,unidad,1600,120,30,Panadería Francesa Artesanal
COD-107,Crema de Leche 35% Grasa,Lácteos,L,16000,15,5,Colanta Profesional
COD-108,Empaque Kraft Biodegradable,Empaques,unidad,450,400,100,Empaques Verdes SAS`;

export const InventoryAndMenuFiscalSection: React.FC = () => {
  const {
    inventory,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    bulkAddInventoryItems,
    menu,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    suppliers
  } = useAurora();

  // Primary tab: Insumos vs Carta / Menú
  const [activeTab, setActiveTab] = useState<'menu_fiscal' | 'inventory_supplies'>('menu_fiscal');

  // ----------------------------------------------------
  // MENU / CARTA FISCAL STATE
  // ----------------------------------------------------
  const [isMenuModalOpen, setIsMenuModalOpen] = useState<boolean>(false);
  const [editingMenuItemId, setEditingMenuItemId] = useState<string | null>(null);
  const [menuSearchQuery, setMenuSearchQuery] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  const [menuFormData, setMenuFormData] = useState<{
    name: string;
    code: string;
    category: 'entradas' | 'fuertes' | 'asados' | 'bebidas' | 'cocteles' | 'postres';
    pvpFinal: number; // User inputs Precio de Venta Final
    station: 'Cocina' | 'Parrilla' | 'Barra' | 'Postres';
    description: string;
    isAvailable: boolean;
  }>({
    name: '',
    code: '',
    category: 'fuertes',
    pvpFinal: 48000,
    station: 'Cocina',
    description: '',
    isAvailable: true
  });

  // Calculate Base Gravable & Impoconsumo 8% dynamically from PVP:
  // Base Gravable = PVP / 1.08
  // Impoconsumo 8% = PVP - Base Gravable
  const computedFiscal = useMemo(() => {
    const pvp = Number(menuFormData.pvpFinal) || 0;
    const baseGravable = Math.round(pvp / 1.08);
    const impoconsumo8 = Math.round(pvp - baseGravable);
    return {
      pvp,
      baseGravable,
      impoconsumo8
    };
  }, [menuFormData.pvpFinal]);

  // Open Create Menu Item Modal
  const handleOpenCreateMenuItem = () => {
    setEditingMenuItemId(null);
    setMenuFormData({
      name: '',
      code: `M-${Math.floor(100 + Math.random() * 900)}`,
      category: 'fuertes',
      pvpFinal: 35000,
      station: 'Cocina',
      description: '',
      isAvailable: true
    });
    setIsMenuModalOpen(true);
  };

  // Open Edit Menu Item Modal
  const handleOpenEditMenuItem = (item: MenuItem) => {
    setEditingMenuItemId(item.id);
    setMenuFormData({
      name: item.name,
      code: item.code || '',
      category: item.category,
      pvpFinal: item.price,
      station: (item.station as any) || 'Cocina',
      description: item.description || '',
      isAvailable: item.isAvailable ?? true
    });
    setIsMenuModalOpen(true);
  };

  // Submit Menu Item form
  const handleSaveMenuItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!menuFormData.name.trim() || menuFormData.pvpFinal <= 0) {
      alert('Por favor ingresa un nombre válido y un precio de venta final mayor a 0.');
      return;
    }

    const price = Math.round(menuFormData.pvpFinal);

    if (editingMenuItemId) {
      updateMenuItem(editingMenuItemId, {
        name: menuFormData.name.trim(),
        code: menuFormData.code.trim(),
        category: menuFormData.category,
        price,
        station: menuFormData.station,
        description: menuFormData.description.trim(),
        isAvailable: menuFormData.isAvailable
      });
    } else {
      addMenuItem({
        name: menuFormData.name.trim(),
        code: menuFormData.code.trim() || `M-${Date.now().toString().slice(-4)}`,
        category: menuFormData.category,
        price,
        station: menuFormData.station,
        description: menuFormData.description.trim(),
        image:
          'https://images.unsplash.com/photo-1544025162-d76694265947?w=300&auto=format&fit=crop&q=80',
        recipeIngredients: [],
        costPrice: Math.round(price * 0.32),
        marginPercent: 68,
        isAvailable: menuFormData.isAvailable
      });
    }

    setIsMenuModalOpen(false);
  };

  // ----------------------------------------------------
  // INVENTORY / INSUMOS STATE & BULK IMPORT
  // ----------------------------------------------------
  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState<boolean>(false);
  const [editingInventoryId, setEditingInventoryId] = useState<string | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);
  const [importCsvText, setImportCsvText] = useState<string>('');
  const [importPreviewItems, setImportPreviewItems] = useState<Omit<InventoryItem, 'id'>[]>([]);
  const [inventorySearchQuery, setInventorySearchQuery] = useState<string>('');

  const [inventoryFormData, setInventoryFormData] = useState<{
    name: string;
    code: string;
    category: string;
    unit: string;
    unitCost: number;
    currentStock: number;
    minStock: number;
    supplierName: string;
  }>({
    name: '',
    code: '',
    category: 'Carnes',
    unit: 'kg',
    unitCost: 35000,
    currentStock: 10,
    minStock: 3,
    supplierName: suppliers[0]?.name || 'Distribuidor Central'
  });

  // Open Create Insumo Modal
  const handleOpenCreateInsumo = () => {
    setEditingInventoryId(null);
    setInventoryFormData({
      name: '',
      code: `INS-${Math.floor(100 + Math.random() * 900)}`,
      category: 'Carnes',
      unit: 'kg',
      unitCost: 28000,
      currentStock: 10,
      minStock: 3,
      supplierName: suppliers[0]?.name || 'Proveedor Principal'
    });
    setIsInventoryModalOpen(true);
  };

  // Open Edit Insumo Modal
  const handleOpenEditInsumo = (item: InventoryItem) => {
    setEditingInventoryId(item.id);
    setInventoryFormData({
      name: item.name,
      code: item.code || '',
      category: item.category,
      unit: item.unit,
      unitCost: item.unitCost,
      currentStock: item.currentStock,
      minStock: item.minimumStock ?? (item as any).minStock ?? 3,
      supplierName: item.supplierName || suppliers[0]?.name || 'Proveedor Principal'
    });
    setIsInventoryModalOpen(true);
  };

  // Submit Insumo Form
  const handleSaveInsumoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inventoryFormData.name.trim() || inventoryFormData.unitCost < 0) {
      alert('Por favor indica un nombre de insumo y un costo válido.');
      return;
    }

    if (editingInventoryId) {
      updateInventoryItem(editingInventoryId, {
        name: inventoryFormData.name.trim(),
        code: inventoryFormData.code.trim(),
        category: inventoryFormData.category,
        unit: inventoryFormData.unit,
        unitCost: Number(inventoryFormData.unitCost),
        currentStock: Number(inventoryFormData.currentStock),
        minimumStock: Number(inventoryFormData.minStock),
        supplierName: inventoryFormData.supplierName
      });
    } else {
      addInventoryItem({
        name: inventoryFormData.name.trim(),
        code: inventoryFormData.code.trim() || `INS-${Date.now().toString().slice(-4)}`,
        category: inventoryFormData.category,
        unit: inventoryFormData.unit,
        unitCost: Number(inventoryFormData.unitCost),
        currentStock: Number(inventoryFormData.currentStock),
        minimumStock: Number(inventoryFormData.minStock),
        supplierId: 'sup-01',
        supplierName: inventoryFormData.supplierName,
        lastRestockedAt: new Date().toISOString().split('T')[0]
      });
    }

    setIsInventoryModalOpen(false);
  };

  // Parse CSV text for Import
  const handleParseImportText = (text: string) => {
    setImportCsvText(text);
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    const parsed: Omit<InventoryItem, 'id'>[] = [];

    lines.forEach(line => {
      // Split by comma or semicolon
      const parts = line.split(/[,;]/).map(p => p.trim());
      if (parts.length >= 5) {
        const [code, name, category, unit, unitCostStr, currentStockStr, minStockStr, supplier] = parts;
        const unitCost = parseFloat(unitCostStr) || 0;
        const currentStock = currentStockStr ? parseFloat(currentStockStr) : 10;
        const minStock = minStockStr ? parseFloat(minStockStr) : 3;

        parsed.push({
          code: code || `INS-${Math.floor(100 + Math.random() * 900)}`,
          name: name || 'Insumo sin nombre',
          category: category || 'Abarrotes',
          unit: unit || 'unidad',
          unitCost,
          currentStock,
          minimumStock: minStock,
          supplierId: 'sup-01',
          supplierName: supplier || 'Distribuidor Local',
          lastRestockedAt: new Date().toISOString().split('T')[0]
        });
      }
    });

    setImportPreviewItems(parsed);
  };

  // Confirm Import
  const handleConfirmImport = () => {
    if (importPreviewItems.length === 0) {
      alert('No hay insumos válidos detectados para importar.');
      return;
    }

    bulkAddInventoryItems(importPreviewItems);
    setIsImportModalOpen(false);
    setImportCsvText('');
    setImportPreviewItems([]);
  };

  // Filtered Menu Items
  const filteredMenuItems = useMemo(() => {
    return menu.filter(item => {
      const matchesCat = selectedCategoryFilter === 'all' || item.category === selectedCategoryFilter;
      const matchesQuery =
        item.name.toLowerCase().includes(menuSearchQuery.toLowerCase()) ||
        (item.code && item.code.toLowerCase().includes(menuSearchQuery.toLowerCase()));
      return matchesCat && matchesQuery;
    });
  }, [menu, selectedCategoryFilter, menuSearchQuery]);

  // Filtered Insumos
  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      return (
        item.name.toLowerCase().includes(inventorySearchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(inventorySearchQuery.toLowerCase()) ||
        (item.code && item.code.toLowerCase().includes(inventorySearchQuery.toLowerCase()))
      );
    });
  }, [inventory, inventorySearchQuery]);

  // Aggregate stats
  const totalMenuPvp = useMemo(() => menu.reduce((acc, m) => acc + m.price, 0), [menu]);
  const totalBaseGravable = useMemo(() => Math.round(totalMenuPvp / 1.08), [totalMenuPvp]);
  const totalImpoconsumo = useMemo(() => totalMenuPvp - totalBaseGravable, [totalMenuPvp, totalBaseGravable]);

  return (
    <div id="inventory-and-menu-fiscal-section" className="space-y-6">
      {/* Top Selector: Insumos vs Carta Fiscal */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-[#5D8AA8]/25 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            id="tab-btn-menu-fiscal"
            type="button"
            onClick={() => setActiveTab('menu_fiscal')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'menu_fiscal'
                ? 'bg-[#0E4D82] text-white shadow-xs'
                : 'text-[#0E4D82]/80 hover:bg-[#EBE6D8]/50 hover:text-[#0E4D82]'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Gestión de Carta & Cálculo Fiscal (8%)</span>
            <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 text-white font-bold">
              {menu.length} Platos
            </span>
          </button>

          <button
            id="tab-btn-inventory-supplies"
            type="button"
            onClick={() => setActiveTab('inventory_supplies')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'inventory_supplies'
                ? 'bg-[#0E4D82] text-white shadow-xs'
                : 'text-[#0E4D82]/80 hover:bg-[#EBE6D8]/50 hover:text-[#0E4D82]'
            }`}
          >
            <Boxes className="w-4 h-4" />
            <span>Insumos & Materia Prima (Kardex)</span>
            <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200 text-[#0E4D82] font-bold">
              {inventory.length}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'menu_fiscal' ? (
            <button
              id="btn-create-menu-item"
              type="button"
              onClick={handleOpenCreateMenuItem}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D9784D] hover:bg-[#c2653b] text-white text-xs font-bold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Plato en Carta</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                id="btn-import-insumos"
                type="button"
                onClick={() => {
                  setIsImportModalOpen(true);
                  if (!importCsvText) handleParseImportText(SAMPLE_INSUMOS_CSV);
                }}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#5D8AA8]/40 hover:bg-[#EBE6D8]/40 text-[#0E4D82] text-xs font-bold transition-colors"
              >
                <Upload className="w-4 h-4 text-[#5D8AA8]" />
                <span>Importar Insumos (CSV)</span>
              </button>
              <button
                id="btn-create-insumo"
                type="button"
                onClick={handleOpenCreateInsumo}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0E4D82] hover:bg-[#0b3c66] text-white text-xs font-bold shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Registrar Insumo</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* 1. GESTIÓN DE CARTA & DESGLOSE FISCAL (IMPOCONSUMO)  */}
      {/* ---------------------------------------------------- */}
      {activeTab === 'menu_fiscal' && (
        <div className="space-y-4">
          {/* Fiscal Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 bg-white rounded-2xl border border-[#5D8AA8]/30 shadow-xs">
              <div className="flex items-center justify-between text-xs text-[#0E4D82]/70 font-bold mb-1">
                <span>Total Carta (PVP Acumulado)</span>
                <Receipt className="w-4 h-4 text-[#5D8AA8]" />
              </div>
              <div className="text-xl font-black text-[#0E4D82]">{formatCop(totalMenuPvp)}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Suma de precios finales al público</div>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-[#5D8AA8]/30 shadow-xs">
              <div className="flex items-center justify-between text-xs text-emerald-700 font-bold mb-1">
                <span>Base Gravable Consolidada</span>
                <Calculator className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-xl font-black text-emerald-700">{formatCop(totalBaseGravable)}</div>
              <div className="text-[11px] text-emerald-600/80 mt-0.5">Calculada como PVP / 1.08</div>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-[#D9784D]/40 shadow-xs ring-1 ring-[#D9784D]/20">
              <div className="flex items-center justify-between text-xs text-[#D9784D] font-bold mb-1">
                <span>Impoconsumo (8% Colombia)</span>
                <TrendingUp className="w-4 h-4 text-[#D9784D]" />
              </div>
              <div className="text-xl font-black text-[#D9784D]">{formatCop(totalImpoconsumo)}</div>
              <div className="text-[11px] text-[#D9784D]/80 mt-0.5">PVP - Base Gravable (DIAN Art. 512-1)</div>
            </div>
          </div>

          {/* Filter Bar & Category Tabs */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#5D8AA8]/25 shadow-xs">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Search className="w-4 h-4 text-[#5D8AA8]" />
              <input
                id="search-menu-fiscal-input"
                type="text"
                value={menuSearchQuery}
                onChange={e => setMenuSearchQuery(e.target.value)}
                placeholder="Buscar plato o bebida en carta..."
                className="px-3.5 py-1.5 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] w-full sm:w-64 bg-[#EBE6D8]/20"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
              <span className="text-[11px] font-bold text-[#0E4D82]/70 mr-1">Categoría:</span>
              {[
                { id: 'all', label: 'Todos' },
                { id: 'entradas', label: 'Entradas' },
                { id: 'fuertes', label: 'Platos Fuertes' },
                { id: 'asados', label: 'Asados & Parrilla' },
                { id: 'bebidas', label: 'Bebidas' },
                { id: 'cocteles', label: 'Cocteles' },
                { id: 'postres', label: 'Postres' }
              ].map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategoryFilter === cat.id
                      ? 'bg-[#0E4D82] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Table: Desglose Visible Solicitado (Categoría, Nombre, Base, Impoconsumo 8%, Precio Final) */}
          <div className="bg-white rounded-2xl border border-[#5D8AA8]/25 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table id="table-menu-fiscal" className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0E4D82]/5 border-b border-[#5D8AA8]/20 text-[11px] uppercase tracking-wider text-[#0E4D82] font-black">
                    <th className="py-3.5 px-4">Categoría</th>
                    <th className="py-3.5 px-4">Nombre del Plato / Producto</th>
                    <th className="py-3.5 px-4 text-right">Base Gravable (PVP / 1.08)</th>
                    <th className="py-3.5 px-4 text-right">Impoconsumo (8%)</th>
                    <th className="py-3.5 px-4 text-right">Precio Final (PVP)</th>
                    <th className="py-3.5 px-4 text-center">Estación</th>
                    <th className="py-3.5 px-4 text-center">Estado</th>
                    <th className="py-3.5 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5D8AA8]/15 text-xs text-[#0E4D82]">
                  {filteredMenuItems.map(item => {
                    const pvp = item.price;
                    const baseGravable = Math.round(pvp / 1.08);
                    const impoconsumo8 = pvp - baseGravable;

                    const catColors: Record<string, string> = {
                      entradas: 'bg-amber-100 text-amber-800 border-amber-200',
                      fuertes: 'bg-indigo-100 text-indigo-800 border-indigo-200',
                      asados: 'bg-rose-100 text-rose-800 border-rose-200',
                      bebidas: 'bg-sky-100 text-sky-800 border-sky-200',
                      cocteles: 'bg-purple-100 text-purple-800 border-purple-200',
                      postres: 'bg-pink-100 text-pink-800 border-pink-200'
                    };

                    return (
                      <tr key={item.id} className="hover:bg-[#EBE6D8]/20 transition-colors">
                        {/* Categoría */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                              catColors[item.category] || 'bg-slate-100 text-slate-800 border-slate-200'
                            }`}
                          >
                            {item.category}
                          </span>
                        </td>

                        {/* Nombre del Producto */}
                        <td className="py-3 px-4">
                          <div className="font-bold text-[#0E4D82]">{item.name}</div>
                          <div className="text-[10px] text-[#0E4D82]/60 font-mono">
                            {item.code || 'SIN-COD'} {item.description && `• ${item.description}`}
                          </div>
                        </td>

                        {/* Base Gravable (PVP / 1.08) */}
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-700 whitespace-nowrap">
                          {formatCop(baseGravable)}
                        </td>

                        {/* Impoconsumo 8% (PVP - Base Gravable) */}
                        <td className="py-3 px-4 text-right font-mono font-bold text-[#D9784D] whitespace-nowrap">
                          {formatCop(impoconsumo8)}
                        </td>

                        {/* Precio Final (PVP) */}
                        <td className="py-3 px-4 text-right font-mono font-black text-[#0E4D82] text-sm whitespace-nowrap">
                          {formatCop(pvp)}
                        </td>

                        {/* Estación */}
                        <td className="py-3 px-4 text-center">
                          <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                            {item.station || 'Cocina'}
                          </span>
                        </td>

                        {/* Estado */}
                        <td className="py-3 px-4 text-center">
                          <button
                            id={`toggle-availability-${item.id}`}
                            type="button"
                            onClick={() => updateMenuItem(item.id, { isAvailable: !item.isAvailable })}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors ${
                              item.isAvailable !== false
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {item.isAvailable !== false ? 'Disponible' : 'Agotado'}
                          </button>
                        </td>

                        {/* Acciones */}
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              id={`btn-edit-menu-${item.id}`}
                              type="button"
                              onClick={() => handleOpenEditMenuItem(item)}
                              className="p-1.5 rounded-lg text-[#0E4D82] hover:bg-[#0E4D82]/10 transition-colors"
                              title="Editar plato"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              id={`btn-delete-menu-${item.id}`}
                              type="button"
                              onClick={() => {
                                if (confirm(`¿Eliminar "${item.name}" de la carta fiscal?`)) {
                                  deleteMenuItem(item.id);
                                }
                              }}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Eliminar plato"
                            >
                              <Trash2 className="w-4 h-4" />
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
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 2. INSUMOS Y MATERIA PRIMA (KARDEX & COSTOS)         */}
      {/* ---------------------------------------------------- */}
      {activeTab === 'inventory_supplies' && (
        <div className="space-y-4">
          {/* Insumos Search and Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#5D8AA8]/25 shadow-xs">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Search className="w-4 h-4 text-[#5D8AA8]" />
              <input
                id="search-insumos-input"
                type="text"
                value={inventorySearchQuery}
                onChange={e => setInventorySearchQuery(e.target.value)}
                placeholder="Buscar insumo por nombre o código..."
                className="px-3.5 py-1.5 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] w-full sm:w-72 bg-[#EBE6D8]/20"
              />
            </div>

            <div className="text-xs text-[#0E4D82]/70 font-semibold">
              Mostrando <strong>{filteredInventory.length}</strong> insumos en kardex
            </div>
          </div>

          {/* Insumos Table */}
          <div className="bg-white rounded-2xl border border-[#5D8AA8]/25 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table id="table-insumos" className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0E4D82]/5 border-b border-[#5D8AA8]/20 text-[11px] uppercase tracking-wider text-[#0E4D82] font-black">
                    <th className="py-3.5 px-4">Código / Insumo</th>
                    <th className="py-3.5 px-4">Categoría</th>
                    <th className="py-3.5 px-4">Unidad de Medida</th>
                    <th className="py-3.5 px-4 text-right">Costo Unitario ($)</th>
                    <th className="py-3.5 px-4 text-right">Stock Actual</th>
                    <th className="py-3.5 px-4 text-right">Stock Mínimo</th>
                    <th className="py-3.5 px-4">Proveedor Habitual</th>
                    <th className="py-3.5 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5D8AA8]/15 text-xs text-[#0E4D82]">
                  {filteredInventory.map(item => {
                    const minStockThreshold = item.minimumStock ?? item.minStock ?? 0;
                    const isLowStock = item.currentStock <= minStockThreshold;

                    return (
                      <tr key={item.id} className="hover:bg-[#EBE6D8]/20 transition-colors">
                        {/* Código / Insumo */}
                        <td className="py-3 px-4">
                          <div className="font-bold text-[#0E4D82] flex items-center gap-1.5">
                            <span>{item.name}</span>
                            {isLowStock && (
                              <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-1.5 py-0.2 rounded-md flex items-center gap-0.5">
                                <AlertTriangle className="w-3 h-3" /> Bajo Stock
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono">{item.code}</div>
                        </td>

                        {/* Categoría */}
                        <td className="py-3 px-4">
                          <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-md">
                            {item.category}
                          </span>
                        </td>

                        {/* Unidad */}
                        <td className="py-3 px-4 font-mono font-bold text-[#5D8AA8]">
                          {item.unit}
                        </td>

                        {/* Costo Unitario */}
                        <td className="py-3 px-4 text-right font-mono font-bold text-[#0E4D82]">
                          {formatCop(item.unitCost)} / {item.unit}
                        </td>

                        {/* Stock Actual */}
                        <td className="py-3 px-4 text-right font-mono font-bold">
                          <span className={isLowStock ? 'text-rose-600 font-black' : 'text-[#0E4D82]'}>
                            {item.currentStock} {item.unit}
                          </span>
                        </td>

                        {/* Stock Mínimo */}
                        <td className="py-3 px-4 text-right font-mono text-slate-500">
                          {minStockThreshold} {item.unit}
                        </td>

                        {/* Proveedor */}
                        <td className="py-3 px-4 text-xs text-slate-600 truncate max-w-xs">
                          {item.supplierName || 'Sin proveedor asignado'}
                        </td>

                        {/* Acciones */}
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              id={`btn-edit-insumo-${item.id}`}
                              type="button"
                              onClick={() => handleOpenEditInsumo(item)}
                              className="p-1.5 rounded-lg text-[#0E4D82] hover:bg-[#0E4D82]/10 transition-colors"
                              title="Editar insumo"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              id={`btn-delete-insumo-${item.id}`}
                              type="button"
                              onClick={() => {
                                if (confirm(`¿Eliminar insumo "${item.name}"?`)) {
                                  deleteInventoryItem(item.id);
                                }
                              }}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Eliminar insumo"
                            >
                              <Trash2 className="w-4 h-4" />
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
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL: REGISTRAR / EDITAR PLATO (CÁLCULO FISCAL PVP) */}
      {/* ---------------------------------------------------- */}
      {isMenuModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-[#5D8AA8]/30 shadow-2xl max-w-lg w-full overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-[#EBE6D8]" />
                <h3 className="text-sm font-black">
                  {editingMenuItemId ? 'Modificar Plato en Carta' : 'Crear Plato con Cálculo Fiscal (8%)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsMenuModalOpen(false)}
                className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveMenuItemSubmit} className="p-6 space-y-4">
              {/* Name & Code */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Nombre del Plato *</label>
                  <input
                    id="menu-form-name"
                    type="text"
                    required
                    value={menuFormData.name}
                    onChange={e => setMenuFormData({ ...menuFormData, name: e.target.value })}
                    placeholder="Ej. Bife de Chorizo 400g"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Código / Referencia</label>
                  <input
                    id="menu-form-code"
                    type="text"
                    value={menuFormData.code}
                    onChange={e => setMenuFormData({ ...menuFormData, code: e.target.value })}
                    placeholder="CAR-001"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] font-mono uppercase"
                  />
                </div>
              </div>

              {/* Category & Station */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Categoría *</label>
                  <select
                    id="menu-form-category"
                    value={menuFormData.category}
                    onChange={e => setMenuFormData({ ...menuFormData, category: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                  >
                    <option value="entradas">Entradas</option>
                    <option value="fuertes">Platos Fuertes</option>
                    <option value="asados">Asados & Parrilla</option>
                    <option value="bebidas">Bebidas Naturales / Gaseosas</option>
                    <option value="cocteles">Coctelería & Licores</option>
                    <option value="postres">Postres & Café</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Estación KDS</label>
                  <select
                    id="menu-form-station"
                    value={menuFormData.station}
                    onChange={e => setMenuFormData({ ...menuFormData, station: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                  >
                    <option value="Cocina">Cocina Caliente</option>
                    <option value="Parrilla">Parrilla / Asados</option>
                    <option value="Barra">Barra / Coctelería</option>
                    <option value="Postres">Postres / Repostería</option>
                  </select>
                </div>
              </div>

              {/* PVP INPUT WITH LIVE FISCAL ENGINE */}
              <div className="p-4 bg-[#EBE6D8]/35 rounded-2xl border border-[#5D8AA8]/30 space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-black text-[#0E4D82]">
                      Precio de Venta Final (PVP con Impuesto Incluido) *
                    </label>
                    <span className="text-[10px] font-bold text-[#D9784D] bg-[#D9784D]/10 px-2 py-0.5 rounded-full">
                      Impoconsumo 8% Colombia
                    </span>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2 text-sm font-black text-[#0E4D82]">$</span>
                    <input
                      id="menu-form-pvp"
                      type="number"
                      required
                      min={100}
                      step={100}
                      value={menuFormData.pvpFinal}
                      onChange={e => setMenuFormData({ ...menuFormData, pvpFinal: parseFloat(e.target.value) || 0 })}
                      placeholder="48000"
                      className="w-full pl-8 pr-4 py-2 text-base font-black rounded-xl border border-[#5D8AA8]/40 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] text-[#0E4D82] bg-white"
                    />
                  </div>
                </div>

                {/* Reactive Fiscal Breakdown Display */}
                <div className="p-3 bg-white rounded-xl border border-[#5D8AA8]/25 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[#0E4D82]/80">
                    <span>Base Gravable (PVP / 1.08):</span>
                    <strong className="font-mono text-slate-800">{formatCop(computedFiscal.baseGravable)}</strong>
                  </div>
                  <div className="flex items-center justify-between text-[#D9784D]">
                    <span>Impoconsumo (8% = PVP - Base):</span>
                    <strong className="font-mono">{formatCop(computedFiscal.impoconsumo8)}</strong>
                  </div>
                  <div className="pt-1.5 border-t border-[#5D8AA8]/20 flex items-center justify-between font-black text-sm text-[#0E4D82]">
                    <span>Precio Final de Venta al Público:</span>
                    <span className="font-mono text-[#0E4D82]">{formatCop(computedFiscal.pvp)}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-[#0E4D82] mb-1">Descripción del Plato</label>
                <textarea
                  id="menu-form-description"
                  rows={2}
                  value={menuFormData.description}
                  onChange={e => setMenuFormData({ ...menuFormData, description: e.target.value })}
                  placeholder="Corte grueso de lomo fino madurado a las brasas, papas rústicas..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                />
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#5D8AA8]/20">
                <button
                  type="button"
                  onClick={() => setIsMenuModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-[#0E4D82] hover:bg-[#EBE6D8]/50 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  id="btn-submit-menu-item"
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-[#D9784D] hover:bg-[#c2653b] text-white rounded-xl shadow-xs transition-colors"
                >
                  {editingMenuItemId ? 'Guardar Cambios' : 'Registrar en Carta Fiscal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL: REGISTRAR / EDITAR INSUMO INDIVIDUAL          */}
      {/* ---------------------------------------------------- */}
      {isInventoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-[#5D8AA8]/30 shadow-2xl max-w-lg w-full overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Boxes className="w-5 h-5 text-[#EBE6D8]" />
                <h3 className="text-sm font-black">
                  {editingInventoryId ? 'Editar Insumo de Kardex' : 'Registrar Nuevo Insumo'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsInventoryModalOpen(false)}
                className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveInsumoSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Nombre del Insumo *</label>
                  <input
                    id="insumo-form-name"
                    type="text"
                    required
                    value={inventoryFormData.name}
                    onChange={e => setFormData => setInventoryFormData({ ...inventoryFormData, name: e.target.value })}
                    placeholder="Ej. Lomo Angus, Tomate, etc."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Código Interno</label>
                  <input
                    id="insumo-form-code"
                    type="text"
                    value={inventoryFormData.code}
                    onChange={e => setInventoryFormData({ ...inventoryFormData, code: e.target.value })}
                    placeholder="INS-101"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Categoría de Materia Prima</label>
                  <select
                    id="insumo-form-category"
                    value={inventoryFormData.category}
                    onChange={e => setInventoryFormData({ ...inventoryFormData, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                  >
                    <option value="Carnes">Carnes & Aves</option>
                    <option value="Lácteos">Lácteos & Quesos</option>
                    <option value="Verduras">Frutas & Verduras</option>
                    <option value="Abarrotes">Secos & Granos</option>
                    <option value="Licores">Licores & Bebidas</option>
                    <option value="Empaques">Empaques & Desechables</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Unidad de Medida *</label>
                  <select
                    id="insumo-form-unit"
                    value={inventoryFormData.unit}
                    onChange={e => setInventoryFormData({ ...inventoryFormData, unit: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                  >
                    {UNIT_OPTIONS.map(u => (
                      <option key={u.id} value={u.id}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cost and Stocks */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Costo Unitario ($) *</label>
                  <input
                    id="insumo-form-cost"
                    type="number"
                    required
                    min={0}
                    value={inventoryFormData.unitCost}
                    onChange={e => setInventoryFormData({ ...inventoryFormData, unitCost: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Stock Actual</label>
                  <input
                    id="insumo-form-stock"
                    type="number"
                    min={0}
                    step={0.1}
                    value={inventoryFormData.currentStock}
                    onChange={e => setInventoryFormData({ ...inventoryFormData, currentStock: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0E4D82] mb-1">Stock Mínimo (Alerta)</label>
                  <input
                    id="insumo-form-min-stock"
                    type="number"
                    min={0}
                    step={0.1}
                    value={inventoryFormData.minStock}
                    onChange={e => setInventoryFormData({ ...inventoryFormData, minStock: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0E4D82] mb-1">Proveedor Asignado</label>
                <input
                  id="insumo-form-supplier"
                  type="text"
                  value={inventoryFormData.supplierName}
                  onChange={e => setInventoryFormData({ ...inventoryFormData, supplierName: e.target.value })}
                  placeholder="Distribuidora Central de Carnes"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#5D8AA8]/20">
                <button
                  type="button"
                  onClick={() => setIsInventoryModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-[#0E4D82] hover:bg-[#EBE6D8]/50 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  id="btn-submit-insumo"
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-[#0E4D82] hover:bg-[#0b3c66] text-white rounded-xl shadow-xs"
                >
                  Guardar Insumo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL: IMPORTACIÓN MASIVA DE INSUMOS (CSV / TEXT)    */}
      {/* ---------------------------------------------------- */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-[#5D8AA8]/30 shadow-2xl max-w-2xl w-full overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-[#EBE6D8]" />
                <h3 className="text-sm font-black">Importación Masiva de Insumos</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsImportModalOpen(false)}
                className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <p className="text-xs text-[#0E4D82]/80">
                  Pega las líneas delimitadas por comas en formato:
                  <code className="ml-1 bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px]">
                    Código, Nombre, Categoría, Unidad, Costo, Stock, StockMínimo, Proveedor
                  </code>
                </p>
                <button
                  type="button"
                  onClick={() => handleParseImportText(SAMPLE_INSUMOS_CSV)}
                  className="text-xs font-bold text-[#D9784D] hover:underline flex items-center gap-1 shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Cargar Insumos de Ejemplo</span>
                </button>
              </div>

              <textarea
                id="textarea-import-insumos"
                rows={5}
                value={importCsvText}
                onChange={e => handleParseImportText(e.target.value)}
                placeholder="COD-101,Lomo Fino,Carnes,kg,48000,12,4,Frigorífico..."
                className="w-full p-3 text-xs font-mono rounded-xl border border-[#5D8AA8]/30 focus:outline-none focus:ring-2 focus:ring-[#0E4D82] bg-slate-50"
              />

              {/* Preview Table */}
              {importPreviewItems.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#0E4D82]">
                    <span>Vista previa ({importPreviewItems.length} insumos detectados)</span>
                    <span className="text-emerald-700">Formato Válido</span>
                  </div>
                  <div className="max-h-48 overflow-y-auto border border-[#5D8AA8]/20 rounded-xl">
                    <table className="w-full text-left text-[11px] border-collapse">
                      <thead className="bg-[#0E4D82]/5 sticky top-0 font-bold text-[#0E4D82]">
                        <tr>
                          <th className="p-2">Código</th>
                          <th className="p-2">Insumo</th>
                          <th className="p-2">Unidad</th>
                          <th className="p-2 text-right">Costo ($)</th>
                          <th className="p-2 text-right">Stock</th>
                          <th className="p-2">Proveedor</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {importPreviewItems.map((it, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="p-2 font-mono">{it.code}</td>
                            <td className="p-2 font-semibold text-[#0E4D82]">{it.name}</td>
                            <td className="p-2 font-mono text-[#5D8AA8]">{it.unit}</td>
                            <td className="p-2 text-right font-mono">{formatCop(it.unitCost)}</td>
                            <td className="p-2 text-right font-mono">{it.currentStock}</td>
                            <td className="p-2 truncate max-w-xs">{it.supplierName}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#5D8AA8]/20">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-[#0E4D82] hover:bg-[#EBE6D8]/50 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  id="btn-confirm-import-insumos"
                  type="button"
                  onClick={handleConfirmImport}
                  disabled={importPreviewItems.length === 0}
                  className={`px-5 py-2 text-xs font-bold rounded-xl shadow-xs transition-colors ${
                    importPreviewItems.length > 0
                      ? 'bg-[#0E4D82] hover:bg-[#0b3c66] text-white'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Confirmar e Importar {importPreviewItems.length} Insumos
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
