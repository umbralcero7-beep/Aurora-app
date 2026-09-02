import React, { useState } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { MenuItem, RestaurantTable } from '../../types';
import {
  TabletSmartphone,
  Radio,
  Plus,
  Minus,
  Send,
  CheckCircle2,
  Clock,
  Utensils,
  User,
  Users,
  Layers,
  Sparkles,
  Tag,
  AlertCircle,
  Flame,
  Coffee,
  Check,
  LayoutGrid,
  Search,
  UserPlus,
  AlertTriangle,
  Receipt
} from 'lucide-react';
import { sounds } from '../../utils/audio';
import confetti from 'canvas-confetti';

const COMMON_MODIFIERS = [
  'Término 1/2',
  'Término 3/4',
  'Bien asado',
  'Sin cebolla',
  'Sin sal',
  'Salsa aparte',
  'Hielo aparte',
  'Sin azúcar',
  'Para llevar'
];

const QUICK_GUEST_PRESETS = [1, 2, 3, 4, 5, 6, 8, 10];

export const WaiterOrdersModule: React.FC = () => {
  const {
    tables,
    menu,
    updateTableStatus,
    updateTableGuestsCount,
    activeShift,
    triggerLiveEvent,
    sendComandaToKitchen,
    parkedOrders
  } = useAurora();

  const [selectedTableId, setSelectedTableId] = useState<string>(tables[0]?.id || 't1');
  const [waiterCart, setWaiterCart] = useState<{ item: MenuItem; quantity: number; notes: string }[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [isSending, setIsSending] = useState(false);
  const [activeItemForNotes, setActiveItemForNotes] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'menu' | 'floor_plan'>('menu');
  const [selectedZoneFilter, setSelectedZoneFilter] = useState<string>('all');
  const [menuSearch, setMenuSearch] = useState<string>('');

  // Selected table reference synced from global state
  const selectedTable = tables.find(t => t.id === selectedTableId) || tables[0];
  const currentGuests = selectedTable.guestsCount || (selectedTable.status === 'occupied' ? 2 : 1);

  // Find if current table already has an active comanda
  const activeTableOrder = parkedOrders.find(o => o.tableId === selectedTable.id);

  const handleUpdateGuests = (newCount: number) => {
    const validCount = Math.max(1, Math.min(30, newCount));
    sounds.playBeep(700, 0.03);
    updateTableGuestsCount(selectedTable.id, validCount);
  };

  const handleAddItem = (item: MenuItem) => {
    sounds.playBeep(880, 0.04);
    setWaiterCart(prev => {
      const existing = prev.find(p => p.item.id === item.id);
      if (existing) {
        return prev.map(p => p.item.id === item.id ? { ...p, quantity: p.quantity + 1 } : p);
      }
      return [...prev, { item, quantity: 1, notes: '' }];
    });
  };

  const handleUpdateQty = (itemId: string, delta: number) => {
    setWaiterCart(prev => {
      return prev.map(p => {
        if (p.item.id === itemId) {
          const next = p.quantity + delta;
          return next > 0 ? { ...p, quantity: next } : null;
        }
        return p;
      }).filter(Boolean) as typeof prev;
    });
  };

  const handleAddModifier = (itemId: string, modifier: string) => {
    sounds.playBeep(660, 0.03);
    setWaiterCart(prev => prev.map(p => {
      if (p.item.id === itemId) {
        const currentNotes = p.notes.trim();
        const nextNotes = currentNotes.includes(modifier)
          ? currentNotes.replace(modifier, '').replace(/,\s*,/g, ',').trim()
          : currentNotes ? `${currentNotes}, ${modifier}` : modifier;
        return { ...p, notes: nextNotes };
      }
      return p;
    }));
  };

  const handleSendComanda = () => {
    if (waiterCart.length === 0) return;
    setIsSending(true);

    setTimeout(() => {
      const waiterName = activeShift?.waiterName || 'Mateo Gómez';
      sendComandaToKitchen(selectedTable, waiterCart, waiterName, currentGuests);
      setWaiterCart([]);
      setIsSending(false);
      setActiveItemForNotes(null);
      confetti({
        particleCount: 35,
        spread: 60,
        origin: { y: 0.65 }
      });
    }, 450);
  };

  const cartTotal = waiterCart.reduce((acc, it) => acc + (it.item.price || 0) * (it.quantity || 1), 0);
  const averagePerGuest = Math.round(cartTotal / Math.max(1, currentGuests));

  // Filtered tables for floor plan view
  const filteredTables = tables.filter(t => selectedZoneFilter === 'all' || t.zone === selectedZoneFilter);

  // Filtered menu items
  const filteredMenu = menu.filter(m => {
    const matchesCat = activeCategory === 'all' || m.category === activeCategory;
    const matchesSearch = menuSearch.trim() === '' || 
      m.name.toLowerCase().includes(menuSearch.toLowerCase()) || 
      m.code.toLowerCase().includes(menuSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const isCapacityExceeded = currentGuests > selectedTable.capacity;

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 p-3 md:p-5 overflow-hidden select-none bg-[#EBE6D8]">
      {/* Left Column: Table Info, Comensales Counter & Menu / Floor Plan */}
      <div className="flex-1 flex flex-col gap-3.5 min-w-0">
        {/* Waiter Terminal Header */}
        <div className="bg-white p-3.5 md:p-4 rounded-2xl shadow-sm border border-[#5D8AA8]/40 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#0E4D82] text-white shadow-sm">
              <TabletSmartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-['Outfit'] font-bold text-base text-[#0E4D82]">
                  Terminal Móvil de Comandas
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-[#0E4D82]/10 text-[#0E4D82] rounded-full border border-[#0E4D82]/20">
                  Meseros
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-500 mt-0.5">
                <span>Mesero: <strong className="text-[#0E4D82]">{activeShift?.waiterName || 'Mateo Gómez'}</strong></span>
                <span className="inline-flex items-center gap-1 text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 text-[10px]">
                  <Radio className="w-3 h-3 animate-pulse text-emerald-500" />
                  <span>Tokio WS (3ms)</span>
                </span>
              </div>
            </div>
          </div>

          {/* Mode Switcher & Table Quick Select */}
          <div className="flex items-center gap-2 max-w-full min-w-0 flex-wrap sm:flex-nowrap">
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
              <button
                id="btn-view-menu"
                onClick={() => setViewMode('menu')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  viewMode === 'menu'
                    ? 'bg-white text-[#0E4D82] shadow-xs'
                    : 'text-slate-600 hover:text-[#0E4D82]'
                }`}
              >
                <Utensils className="w-3.5 h-3.5" />
                <span>Tomar Pedido</span>
              </button>
              <button
                id="btn-view-floor-plan"
                onClick={() => setViewMode('floor_plan')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  viewMode === 'floor_plan'
                    ? 'bg-[#0E4D82] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0E4D82]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Salón & Comensales</span>
              </button>
            </div>

            {/* Quick Table Selector with robust flex & truncate */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-[#5D8AA8]/40 rounded-xl px-2.5 py-1 min-w-0 max-w-[180px] sm:max-w-xs shrink">
              <span className="text-[11px] font-bold text-slate-500 shrink-0">Mesa:</span>
              <select
                value={selectedTable.id}
                onChange={(e) => setSelectedTableId(e.target.value)}
                className="bg-transparent font-extrabold text-xs text-[#0E4D82] focus:outline-hidden cursor-pointer max-w-[140px] sm:max-w-[200px] truncate block min-w-0"
                title={`${selectedTable.name} (${selectedTable.zone.replace('_', ' ')})`}
              >
                {tables.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.zone.replace('_', ' ')}) • 👥 {t.guestsCount || (t.status === 'occupied' ? 2 : 0)} pax
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* CONTADOR DE COMENSALES (Guest Counter Widget) */}
        <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-[#5D8AA8]/40 flex flex-col md:flex-row md:items-center justify-between gap-3 min-w-0">
          {/* Table info & Capacity indicator */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className={`p-2.5 rounded-xl flex items-center justify-center shrink-0 ${
              isCapacityExceeded 
                ? 'bg-amber-500 text-white shadow-sm animate-pulse' 
                : 'bg-[#0E4D82] text-white'
            }`}>
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 min-w-0 flex-wrap sm:flex-nowrap">
                <span 
                  className="font-['Outfit'] font-black text-sm text-[#0E4D82] max-w-[140px] sm:max-w-[200px] truncate block"
                  title={`${selectedTable.name} (${selectedTable.zone.replace('_', ' ').toUpperCase()})`}
                >
                  {selectedTable.name} ({selectedTable.zone.replace('_', ' ').toUpperCase()})
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                  selectedTable.status === 'available'
                    ? 'bg-emerald-100 text-emerald-800'
                    : selectedTable.status === 'occupied'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {selectedTable.status === 'available' ? '🟢 Libre' : selectedTable.status === 'occupied' ? '🟠 Ocupada' : '🔵 Cuenta'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5 min-w-0">
                <span className="shrink-0">Capacidad: <strong>{selectedTable.capacity} Pax</strong></span>
                {isCapacityExceeded ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.2 rounded border border-amber-200 truncate">
                    <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                    Excede capacidad
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.2 rounded border border-emerald-200 truncate">
                    {currentGuests} / {selectedTable.capacity} personas
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Stepper controls & Presets */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center bg-slate-50 border-2 border-[#0E4D82]/20 rounded-xl p-1 shadow-inner">
              <span className="text-[10px] uppercase font-bold text-slate-500 px-2">Comensales:</span>
              <button
                id="btn-decrement-guests"
                onClick={() => handleUpdateGuests(currentGuests - 1)}
                disabled={currentGuests <= 1}
                className="w-8 h-8 rounded-lg bg-white border border-slate-300 text-[#0E4D82] font-black text-sm flex items-center justify-center hover:bg-slate-100 active:scale-95 disabled:opacity-40 shadow-xs transition-transform"
                title="Disminuir comensal"
              >
                <Minus className="w-4 h-4" />
              </button>

              <div className="w-14 text-center font-mono font-black text-base text-[#0E4D82] flex flex-col items-center justify-center">
                <span>{currentGuests}</span>
                <span className="text-[9px] font-semibold -mt-1 text-slate-400">pax</span>
              </div>

              <button
                id="btn-increment-guests"
                onClick={() => handleUpdateGuests(currentGuests + 1)}
                className="w-8 h-8 rounded-lg bg-[#0E4D82] text-white font-black text-sm flex items-center justify-center hover:bg-[#0E4D82]/90 active:scale-95 shadow-xs transition-transform"
                title="Aumentar comensal"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Pax Preset Buttons */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <span className="text-[9px] uppercase font-bold text-slate-400 px-1">Rápido:</span>
              {QUICK_GUEST_PRESETS.map(preset => {
                const isSelected = currentGuests === preset;
                return (
                  <button
                    key={preset}
                    onClick={() => handleUpdateGuests(preset)}
                    className={`w-6 h-7 rounded text-[11px] font-extrabold font-mono transition-all ${
                      isSelected
                        ? 'bg-[#D9784D] text-white shadow-xs scale-105'
                        : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Existing Open Items banner if occupied */}
        {activeTableOrder && (
          <div className="bg-amber-50 border border-amber-300 p-3 rounded-2xl flex items-center justify-between text-xs text-amber-900 shadow-xs">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>
                <strong>{selectedTable.name}</strong> tiene cuenta abierta (<strong>{activeTableOrder.orderNumber}</strong>) con {activeTableOrder.items.length} items anteriores por <strong>${(activeTableOrder.total ?? 0).toLocaleString()} COP</strong>.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#0E4D82] bg-white px-2 py-0.5 rounded-md border border-amber-200">
                👥 {currentGuests} comensales
              </span>
              <span className="text-[11px] font-bold text-amber-700 bg-amber-200/60 px-2 py-0.5 rounded-md">
                Ronda Adicional
              </span>
            </div>
          </div>
        )}

        {/* VIEW 1: FLOOR PLAN / SALÓN & COMENSALES OVERVIEW */}
        {viewMode === 'floor_plan' && (
          <div className="flex-1 bg-white p-4 rounded-2xl border border-[#5D8AA8]/40 shadow-sm flex flex-col gap-3.5 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-['Outfit'] font-bold text-sm text-[#0E4D82] flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-[#D9784D]" />
                  <span>Distribución de Salón & Comensales por Mesa</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Visualiza y modifica en tiempo real el conteo de comensales en cada mesa
                </p>
              </div>

              {/* Zone Filter */}
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {[
                  { id: 'all', label: 'Todas las Zonas' },
                  { id: 'salon_principal', label: 'Salón Principal' },
                  { id: 'terraza', label: 'Terraza' },
                  { id: 'vip_lounge', label: 'VIP Lounge' },
                  { id: 'barra', label: 'Barra' }
                ].map(z => (
                  <button
                    key={z.id}
                    onClick={() => setSelectedZoneFilter(z.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                      selectedZoneFilter === z.id
                        ? 'bg-[#0E4D82] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {z.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tables Grid */}
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 min-h-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {filteredTables.map(t => {
                  const isCurrent = t.id === selectedTable.id;
                  const tGuests = t.guestsCount || (t.status === 'occupied' ? 2 : 0);
                  const isExceeded = tGuests > t.capacity;

                  return (
                    <div
                      key={t.id}
                      className={`p-3.5 rounded-2xl border-2 transition-all flex flex-col justify-between gap-3 ${
                        isCurrent
                          ? 'border-[#D9784D] bg-[#D9784D]/5 ring-2 ring-[#D9784D]/20 shadow-md'
                          : t.status === 'occupied'
                          ? 'border-amber-300 bg-amber-50/40 hover:border-amber-400'
                          : 'border-slate-200 bg-slate-50/80 hover:border-slate-300'
                      }`}
                    >
                      {/* Top row */}
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="font-['Outfit'] font-black text-sm text-[#0E4D82]">
                            {t.name}
                          </span>
                          <p className="text-[10px] text-slate-400 uppercase font-semibold">
                            {t.zone.replace('_', ' ')}
                          </p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          t.status === 'available'
                            ? 'bg-emerald-100 text-emerald-800'
                            : t.status === 'occupied'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {t.status === 'available' ? 'Libre' : t.status === 'occupied' ? 'Ocupada' : 'Cuenta'}
                        </span>
                      </div>

                      {/* Guest Counter Section on Card */}
                      <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-2xs space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-slate-500 flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-[#0E4D82]" /> Comensales:
                          </span>
                          <span className={`font-mono font-black ${isExceeded ? 'text-amber-600' : 'text-[#0E4D82]'}`}>
                            {tGuests} / {t.capacity} Pax
                          </span>
                        </div>

                        {/* Direct +/- buttons on floor plan card */}
                        <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-100">
                          <button
                            onClick={() => updateTableGuestsCount(t.id, Math.max(1, tGuests - 1))}
                            className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 active:scale-95"
                            title="Menos comensales"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono text-xs font-black text-[#0E4D82]">
                            {tGuests} {tGuests === 1 ? 'persona' : 'personas'}
                          </span>
                          <button
                            onClick={() => updateTableGuestsCount(t.id, Math.min(30, tGuests + 1))}
                            className="p-1 rounded bg-[#0E4D82] text-white hover:bg-[#0E4D82]/90 active:scale-95"
                            title="Más comensales"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="flex items-center justify-between pt-1 border-t border-slate-200/80 text-xs">
                        {t.waiterName ? (
                          <span className="text-[10px] text-slate-500 truncate max-w-[100px]">
                            Mesero: <strong className="text-[#0E4D82]">{t.waiterName}</strong>
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">Sin mesero</span>
                        )}

                        <button
                          onClick={() => {
                            setSelectedTableId(t.id);
                            setViewMode('menu');
                            sounds.playBeep(800, 0.04);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-transform active:scale-95 ${
                            isCurrent
                              ? 'bg-[#D9784D] text-white shadow-xs'
                              : 'bg-[#0E4D82] text-white hover:bg-[#0E4D82]/90'
                          }`}
                        >
                          {isCurrent ? 'Mesa Activa' : 'Seleccionar'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: TACTILE CATALOG / MENU VIEW */}
        {viewMode === 'menu' && (
          <div className="flex-1 flex flex-col gap-3 min-h-0">
            {/* Category Tabs & Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
                {['all', 'entradas', 'asados', 'fuertes', 'bebidas', 'cocteles', 'postres'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize whitespace-nowrap transition-all ${
                      activeCategory === cat
                        ? 'bg-[#D9784D] text-white shadow-md'
                        : 'bg-white text-[#0E4D82] border border-[#5D8AA8]/30 hover:bg-[#5D8AA8]/15'
                    }`}
                  >
                    {cat === 'all' ? 'Todos los Platos' : cat}
                  </button>
                ))}
              </div>

              <div className="relative shrink-0">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Buscar plato..."
                  className="pl-8 pr-3 py-1.5 bg-white border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:ring-2 focus:ring-[#D9784D] w-full sm:w-44"
                />
              </div>
            </div>

            {/* Items Grid for Quick Touch */}
            <div className="flex-1 bg-white p-3.5 rounded-2xl border border-[#5D8AA8]/40 shadow-sm overflow-y-auto custom-scrollbar min-h-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {filteredMenu.map(item => (
                  <button
                    key={item.id}
                    onClick={() => handleAddItem(item)}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#5D8AA8]/15 hover:border-[#5D8AA8] text-left transition-all flex flex-col justify-between active:scale-95 group"
                    style={{ minHeight: '84px' }}
                  >
                    <div className="flex items-start justify-between w-full">
                      <span className="font-bold text-xs text-[#0E4D82] group-hover:text-[#D9784D] transition-colors line-clamp-1">
                        {item.name}
                      </span>
                      <span className="text-[9px] font-mono bg-slate-200 px-1.5 py-0.5 rounded text-slate-700 uppercase shrink-0">
                        {item.station}
                      </span>
                    </div>
                    <div className="flex items-center justify-between w-full mt-2">
                      <span className="font-extrabold text-xs text-[#D9784D] font-mono">
                        ${(item.price ?? 0).toLocaleString()} COP
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        ~{item.preparationMinutes} min
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Active Waiter Ticket / Comanda & Diners Summary */}
      <div className="w-full lg:w-96 bg-white rounded-2xl shadow-lg border border-[#5D8AA8]/40 flex flex-col overflow-hidden shrink-0">
        {/* Ticket Header */}
        <div className="p-4 bg-[#0E4D82] text-white flex items-center justify-between min-w-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1 mr-2">
            <Utensils className="w-5 h-5 text-[#D9784D] shrink-0" />
            <div className="min-w-0 flex-1">
              <h3 
                className="font-['Outfit'] font-bold text-sm max-w-[140px] sm:max-w-[200px] truncate block" 
                title={`Comanda: ${selectedTable.name}`}
              >
                Comanda: {selectedTable.name}
              </h3>
              <p className="text-[10px] text-[#EBE6D8]/80 max-w-[140px] sm:max-w-[200px] truncate block">{selectedTable.zone.replace('_', ' ')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 font-mono text-xs font-bold bg-[#D9784D] px-2 py-0.5 rounded text-white shadow-xs">
              <Users className="w-3 h-3" />
              <span>{currentGuests} Pax</span>
            </span>
            <span className="font-mono text-xs font-bold bg-white/20 px-2 py-0.5 rounded">
              {waiterCart.reduce((a, b) => a + (b.quantity || 1), 0)} Items
            </span>
          </div>
        </div>

        {/* Diner Counter Banner in Ticket */}
        <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#0E4D82]" />
            <span className="font-bold text-slate-700">Comensales en Mesa:</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleUpdateGuests(currentGuests - 1)}
              disabled={currentGuests <= 1}
              className="p-1 rounded bg-white border border-slate-300 text-slate-700 hover:bg-slate-200 disabled:opacity-40 active:scale-95"
              title="Disminuir comensales"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="font-mono font-black text-[#0E4D82] px-1 text-sm">
              {currentGuests}
            </span>
            <button
              onClick={() => handleUpdateGuests(currentGuests + 1)}
              className="p-1 rounded bg-[#0E4D82] text-white hover:bg-[#0E4D82]/90 active:scale-95"
              title="Aumentar comensales"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 custom-scrollbar min-h-0">
          {waiterCart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-10">
              <TabletSmartphone className="w-12 h-12 mb-2 opacity-30 text-[#0E4D82]" />
              <p className="text-xs font-bold text-slate-600">Sin platos en comanda</p>
              <p className="text-[10px] text-slate-400 text-center max-w-[200px] mt-0.5">
                Toca platos en el catálogo táctil para armar la orden del salón para <strong>{currentGuests} comensales</strong>
              </p>
            </div>
          ) : (
            waiterCart.map((it, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-xs text-[#0E4D82]">{it.item.name}</h5>
                    <span className="text-[10px] font-mono text-[#D9784D] font-bold">
                      ${((it.item.price || 0) * (it.quantity || 1)).toLocaleString()} COP
                    </span>
                  </div>
                  <div className="flex items-center gap-1 bg-white border border-slate-300 rounded-lg p-0.5 shadow-sm">
                    <button
                      onClick={() => handleUpdateQty(it.item.id, -1)}
                      className="p-1 text-slate-600 hover:bg-slate-100 rounded"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-5 text-center text-xs font-extrabold text-[#0E4D82] font-mono">
                      {it.quantity}
                    </span>
                    <button
                      onClick={() => handleUpdateQty(it.item.id, 1)}
                      className="p-1 text-slate-600 hover:bg-slate-100 rounded"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Modifiers Quick Pills */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-bold uppercase text-slate-400 flex items-center gap-1">
                      <Tag className="w-2.5 h-2.5" /> Modificadores:
                    </span>
                    <button
                      onClick={() => setActiveItemForNotes(activeItemForNotes === it.item.id ? null : it.item.id)}
                      className="text-[10px] text-[#0E4D82] font-bold hover:underline"
                    >
                      {activeItemForNotes === it.item.id ? 'Ocultar notas' : 'Editar nota'}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {COMMON_MODIFIERS.map(mod => {
                      const isSelected = it.notes.includes(mod);
                      return (
                        <button
                          key={mod}
                          type="button"
                          onClick={() => handleAddModifier(it.item.id, mod)}
                          className={`text-[9px] px-1.5 py-0.5 rounded-md font-semibold transition-all ${
                            isSelected
                              ? 'bg-[#0E4D82] text-white shadow-xs'
                              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {mod}
                        </button>
                      );
                    })}
                  </div>

                  {/* Manual notes input */}
                  {activeItemForNotes === it.item.id && (
                    <input
                      type="text"
                      value={it.notes}
                      onChange={(e) => {
                        const val = e.target.value;
                        setWaiterCart(prev => prev.map(p => p.item.id === it.item.id ? { ...p, notes: val } : p));
                      }}
                      placeholder="Instrucción especial para cocina..."
                      className="w-full p-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800 focus:ring-2 focus:ring-[#D9784D]"
                    />
                  )}
                  {it.notes && activeItemForNotes !== it.item.id && (
                    <p className="text-[10px] text-[#D9784D] font-semibold italic bg-amber-50/80 p-1.5 rounded border border-amber-200">
                      📝 {it.notes}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer actions with Average per guest */}
        <div className="p-3.5 bg-slate-50 border-t border-slate-200 space-y-2.5">
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-bold">Subtotal Comanda:</span>
              <span className="font-mono font-extrabold text-base text-[#0E4D82]">
                ${(cartTotal ?? 0).toLocaleString()} COP
              </span>
            </div>
            {cartTotal > 0 && (
              <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                <span className="flex items-center gap-1 text-slate-600">
                  <Users className="w-3 h-3 text-[#D9784D]" /> Promedio ({currentGuests} {currentGuests === 1 ? 'comensal' : 'comensales'}):
                </span>
                <span className="font-mono font-bold text-[#D9784D]">
                  ${averagePerGuest.toLocaleString()} COP / pax
                </span>
              </div>
            )}
          </div>

          <button
            id="btn-send-waiter-comanda"
            onClick={handleSendComanda}
            disabled={waiterCart.length === 0 || isSending}
            className="w-full py-3 rounded-xl bg-[#D9784D] hover:bg-[#D9784D]/90 text-white font-bold text-xs shadow-lg shadow-[#D9784D]/30 transition-transform active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>
              {isSending
                ? 'Transmitiendo vía WebSocket...'
                : `Enviar Comanda (${currentGuests} Pax) a KDS`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
