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
  Receipt,
  Trash2,
  X,
  ChevronRight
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

export const WaiterOrdersModule: React.FC = () => {
  const {
    tables,
    menu,
    updateTableGuestsCount,
    activeShift,
    sendComandaToKitchen,
    parkedOrders
  } = useAurora();

  const [selectedTableId, setSelectedTableId] = useState<string>(tables[0]?.id || 't1');
  const [waiterCart, setWaiterCart] = useState<{ item: MenuItem; quantity: number; notes: string }[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [isSending, setIsSending] = useState(false);
  const [activeItemForNotes, setActiveItemForNotes] = useState<string | null>(null);
  const [menuSearch, setMenuSearch] = useState<string>('');

  // Compact Popovers & Drawer States
  const [isEditingGuests, setIsEditingGuests] = useState<boolean>(false);
  const [isTableSelectorOpen, setIsTableSelectorOpen] = useState<boolean>(false);
  const [isComandaDrawerOpen, setIsComandaDrawerOpen] = useState<boolean>(false);
  const [selectedZoneFilter, setSelectedZoneFilter] = useState<string>('all');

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
      setIsComandaDrawerOpen(false);
      confetti({
        particleCount: 40,
        spread: 70,
        origin: { y: 0.65 }
      });
    }, 450);
  };

  const cartTotal = waiterCart.reduce((acc, it) => acc + (it.item.price || 0) * (it.quantity || 1), 0);
  const totalItemsCount = waiterCart.reduce((acc, it) => acc + (it.quantity || 1), 0);
  const averagePerGuest = Math.round(cartTotal / Math.max(1, currentGuests));

  // Filtered menu items
  const filteredMenu = menu.filter(m => {
    const matchesCat = activeCategory === 'all' || m.category === activeCategory;
    const matchesSearch = menuSearch.trim() === '' || 
      m.name.toLowerCase().includes(menuSearch.toLowerCase()) || 
      m.code.toLowerCase().includes(menuSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // Filtered tables for the switcher modal
  const filteredTables = tables.filter(t => selectedZoneFilter === 'all' || t.zone === selectedZoneFilter);

  return (
    <div className="h-full w-full flex flex-col bg-[#EBE6D8] overflow-y-auto overscroll-contain select-none relative custom-scrollbar touch-manipulation">
      {/* 1. STICKY TOP CONTROLS: Compact Mesa Context, Horizontal Categories & Sticky Search */}
      <div className="sticky top-0 z-20 bg-[#EBE6D8]/95 backdrop-blur-md border-b border-[#5D8AA8]/30 shadow-xs">
        {/* Compact Table Header Bar (Mesa 01 · 3/4 pax | Cambiar mesa) */}
        <div className="order-context px-3.5 py-2 flex items-center justify-between border-b border-[#5D8AA8]/20 bg-white/80">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-['Outfit'] font-black text-sm text-[#0E4D82] truncate">
                {selectedTable.name}
              </span>
              <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase shrink-0 ${
                selectedTable.status === 'available'
                  ? 'bg-emerald-100 text-emerald-800'
                  : selectedTable.status === 'occupied'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-blue-100 text-blue-800'
              }`}>
                {selectedTable.status === 'available' ? 'Libre' : selectedTable.status === 'occupied' ? 'Ocupada' : 'Cuenta'}
              </span>
            </div>

            <span className="text-slate-300 text-xs">·</span>

            {/* Quick Guest Count Pill / Toggle */}
            <button
              type="button"
              id="btn-toggle-guests"
              onClick={() => setIsEditingGuests(!isEditingGuests)}
              className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#0E4D82]/10 hover:bg-[#0E4D82]/20 text-[#0E4D82] text-xs font-bold transition-colors shrink-0"
              title="Tocar para editar comensales"
            >
              <Users className="w-3.5 h-3.5 text-[#0E4D82]" />
              <span>{currentGuests}/{selectedTable.capacity} pax</span>
            </button>
          </div>

          {/* Cambiar Mesa Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              id="btn-change-table"
              onClick={() => setIsTableSelectorOpen(true)}
              className="px-2.5 py-1 rounded-lg bg-[#0E4D82] hover:bg-[#0E4D82]/90 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1 active:scale-95"
            >
              <span>Cambiar mesa</span>
            </button>
          </div>
        </div>

        {/* Inline Guest Stepper (Opens when tapping pax pill) */}
        {isEditingGuests && (
          <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 animate-in slide-in-from-top-2 duration-150">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-600">Comensales:</span>
              <div className="flex items-center bg-white border border-slate-300 rounded-lg p-0.5 shadow-xs">
                <button
                  type="button"
                  onClick={() => handleUpdateGuests(currentGuests - 1)}
                  disabled={currentGuests <= 1}
                  className="w-7 h-7 rounded bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 disabled:opacity-30"
                  title="Disminuir comensal"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center font-mono font-bold text-xs text-[#0E4D82]">
                  {currentGuests}
                </span>
                <button
                  type="button"
                  onClick={() => handleUpdateGuests(currentGuests + 1)}
                  className="w-7 h-7 rounded bg-[#0E4D82] text-white flex items-center justify-center hover:bg-[#0E4D82]/90"
                  title="Aumentar comensal"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Quick Pax Presets */}
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 6, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleUpdateGuests(n)}
                  className={`w-6 h-6 rounded text-[10px] font-bold font-mono transition-colors ${
                    currentGuests === n
                      ? 'bg-[#D9784D] text-white'
                      : 'bg-white border text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setIsEditingGuests(false)}
                className="ml-2 px-2.5 py-1 rounded-md bg-[#0E4D82] text-white text-[11px] font-bold"
              >
                Listo
              </button>
            </div>
          </div>
        )}

        {/* 2. Categorías Horizontales (One-Line Carousel con Desplazamiento Horizontal) */}
        <div className="category-tabs flex items-center gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap px-3.5 py-2 touch-pan-x">
          {[
            { id: 'all', label: 'Todos' },
            { id: 'entradas', label: 'Entradas' },
            { id: 'asados', label: 'Asados' },
            { id: 'fuertes', label: 'Fuertes' },
            { id: 'bebidas', label: 'Bebidas' },
            { id: 'cocteles', label: 'Cócteles' },
            { id: 'postres', label: 'Postres' }
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`category-tab flex-none px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeCategory === cat.id
                  ? 'bg-[#D9784D] text-white shadow-xs'
                  : 'bg-white text-[#0E4D82] border border-[#5D8AA8]/30 hover:bg-[#5D8AA8]/15'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* 3. Buscador Sticky de Platos */}
        <div className="search-container px-3.5 pb-2 pt-0.5">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#5D8AA8]" />
            <input
              id="input-waiter-search"
              type="text"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Buscar plato o código..."
              className="w-full pl-8.5 pr-8 py-2 text-xs bg-white border border-[#5D8AA8]/40 rounded-xl text-[#0E4D82] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#D9784D] shadow-2xs"
            />
            {menuSearch && (
              <button
                type="button"
                onClick={() => setMenuSearch('')}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 text-xs font-bold px-1"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. LISTA DE PRODUCTOS: ÚNICO CONTENIDO CON SCROLL VERTICAL CONTROLADO */}
      <div className="products px-3.5 py-3 pb-36 max-w-6xl mx-auto w-full">
        {/* Existing Open Items banner if occupied */}
        {activeTableOrder && (
          <div className="mb-3 bg-amber-50 border border-amber-300 p-2.5 rounded-xl flex items-center justify-between text-xs text-amber-900 shadow-2xs">
            <div className="flex items-center gap-2 truncate">
              <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span className="truncate">
                <strong>{selectedTable.name}</strong> tiene cuenta activa (<strong>{activeTableOrder.orderNumber}</strong>)
              </span>
            </div>
            <span className="text-[10px] font-bold text-amber-800 bg-amber-200/70 px-2 py-0.5 rounded shrink-0">
              Ronda Adicional
            </span>
          </div>
        )}

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filteredMenu.map((item) => {
            const cartEntry = waiterCart.find((p) => p.item.id === item.id);
            const qtyInCart = cartEntry ? cartEntry.quantity : 0;

            return (
              <div
                key={item.id}
                className={`p-3 rounded-2xl bg-white border text-left transition-all flex flex-col justify-between select-none relative shadow-2xs group ${
                  qtyInCart > 0
                    ? 'border-[#D9784D] ring-2 ring-[#D9784D]/25 bg-gradient-to-r from-white to-[#D9784D]/5'
                    : 'border-[#5D8AA8]/30 hover:border-[#D9784D]'
                }`}
              >
                {/* Touch Area: Tapping body adds item quickly */}
                <div
                  onClick={() => handleAddItem(item)}
                  className="cursor-pointer flex-1"
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="font-bold text-xs text-[#0E4D82] group-hover:text-[#D9784D] transition-colors leading-snug">
                      {item.name}
                    </span>
                    <span className="text-[9px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded uppercase shrink-0">
                      {item.station}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 line-clamp-1 mb-2 leading-relaxed">
                    {item.description}
                  </p>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-extrabold text-[#D9784D]">
                      ${(item.price ?? 0).toLocaleString()} COP
                    </span>
                    <span className="text-[10px] text-slate-400">
                      · ~{item.preparationMinutes} min
                    </span>
                  </div>
                </div>

                {/* Card Action Controls: Stepper [−] X [+] or explicit [+] button */}
                <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveItemForNotes(activeItemForNotes === item.id ? null : item.id);
                    }}
                    className="px-2 py-1 rounded-md text-[10px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                  >
                    {cartEntry?.notes ? '📝 Nota lista' : '+ Nota'}
                  </button>

                  {qtyInCart > 0 ? (
                    <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-300">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUpdateQty(item.id, -1);
                        }}
                        className="w-7 h-7 rounded bg-white text-slate-700 flex items-center justify-center hover:bg-slate-200 active:scale-95 shadow-2xs font-bold text-xs"
                        title="Restar 1"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center font-mono font-black text-xs text-[#0E4D82]">
                        {qtyInCart}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddItem(item);
                        }}
                        className="w-7 h-7 rounded bg-[#D9784D] text-white flex items-center justify-center hover:bg-[#D9784D]/90 active:scale-95 shadow-2xs font-bold text-xs"
                        title="Sumar 1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAddItem(item)}
                      className="w-8 h-8 rounded-xl bg-[#0E4D82] hover:bg-[#D9784D] text-white flex items-center justify-center shadow-xs transition-all active:scale-95"
                      title="Agregar a la comanda"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Modifiers & Quick Notes Input */}
                {activeItemForNotes === item.id && (
                  <div className="mt-2 pt-2 border-t border-slate-200 animate-in fade-in duration-150">
                    <span className="text-[9px] font-bold text-slate-400 uppercase mb-1 block">
                      Modificadores para cocina:
                    </span>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {COMMON_MODIFIERS.map((mod) => {
                        const isSelected = cartEntry?.notes.includes(mod);
                        return (
                          <button
                            key={mod}
                            type="button"
                            onClick={() => {
                              if (!cartEntry) {
                                handleAddItem(item);
                              }
                              handleAddModifier(item.id, mod);
                            }}
                            className={`text-[9px] px-1.5 py-0.5 rounded-md font-semibold transition-all ${
                              isSelected
                                ? 'bg-[#0E4D82] text-white shadow-2xs'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {mod}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      placeholder="Instrucción especial para cocina..."
                      value={cartEntry?.notes || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!cartEntry) {
                          handleAddItem(item);
                        }
                        setWaiterCart(prev => prev.map(p => p.item.id === item.id ? { ...p, notes: val } : p));
                      }}
                      className="w-full px-2 py-1 text-[11px] bg-slate-50 border border-slate-300 rounded-md focus:ring-1 focus:ring-[#D9784D]"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. BARRA INFERIOR FIJA: 3 productos · $42.000 | Ver comanda */}
      <div className="order-footer fixed bottom-14 md:bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#5D8AA8]/30 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] px-4 py-2.5">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-extrabold text-xs text-[#0E4D82]">
                {totalItemsCount} {totalItemsCount === 1 ? 'producto' : 'productos'}
              </span>
              <span className="text-slate-300">·</span>
              <span className="font-mono font-extrabold text-sm text-[#D9784D]">
                ${cartTotal.toLocaleString()} COP
              </span>
            </div>
            <p className="text-[10px] text-slate-500">
              {selectedTable.name} · {currentGuests} {currentGuests === 1 ? 'comensal' : 'comensales'}
            </p>
          </div>

          <button
            type="button"
            id="btn-open-comanda"
            onClick={() => setIsComandaDrawerOpen(true)}
            disabled={waiterCart.length === 0}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-md active:scale-95 ${
              waiterCart.length > 0
                ? 'bg-[#D9784D] hover:bg-[#D9784D]/90 text-white shadow-[#D9784D]/25'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>Ver comanda</span>
            {totalItemsCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-white text-[#D9784D] font-mono text-[10px] font-black flex items-center justify-center">
                {totalItemsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 6. MODAL BOTTOM SHEET: Resumen de Comanda & Transmisión a Cocina KDS */}
      {isComandaDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#5D8AA8]/40 w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-200">
            {/* Drawer Header */}
            <div className="p-4 bg-[#0E4D82] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Utensils className="w-5 h-5 text-[#D9784D]" />
                <div>
                  <h3 className="font-['Outfit'] font-bold text-sm text-white">
                    Comanda {selectedTable.name}
                  </h3>
                  <p className="text-[10px] text-[#EBE6D8]/80">
                    Mesero: {activeShift?.waiterName || 'Mateo Gómez'} · 👥 {currentGuests} Pax
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsComandaDrawerOpen(false)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Cerrar comanda"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Comanda Items List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 custom-scrollbar min-h-0">
              {waiterCart.length === 0 ? (
                <div className="text-center py-10 text-slate-400">
                  <p className="text-xs">No hay productos en la comanda</p>
                </div>
              ) : (
                waiterCart.map((it) => (
                  <div
                    key={it.item.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0 pr-2">
                        <h5 className="font-bold text-xs text-[#0E4D82] truncate">{it.item.name}</h5>
                        <span className="text-[10px] font-mono text-[#D9784D] font-bold">
                          ${((it.item.price || 0) * (it.quantity || 1)).toLocaleString()} COP
                        </span>
                      </div>

                      <div className="flex items-center gap-1 bg-white border border-slate-300 rounded-lg p-0.5 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(it.item.id, -1)}
                          className="p-1 text-slate-600 hover:bg-slate-100 rounded"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-5 text-center text-xs font-extrabold text-[#0E4D82] font-mono">
                          {it.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(it.item.id, 1)}
                          className="p-1 text-slate-600 hover:bg-slate-100 rounded"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Modifiers Pill Display */}
                    {it.notes && (
                      <p className="text-[10px] text-[#D9784D] font-semibold italic bg-amber-50 p-1.5 rounded border border-amber-200">
                        📝 {it.notes}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Drawer Summary & Action Buttons */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-bold">Total Comanda:</span>
                <span className="font-mono font-black text-base text-[#0E4D82]">
                  ${cartTotal.toLocaleString()} COP
                </span>
              </div>
              {cartTotal > 0 && (
                <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3 text-[#D9784D]" /> Promedio ({currentGuests} pax):
                  </span>
                  <span className="font-mono font-bold text-[#D9784D]">
                    ${averagePerGuest.toLocaleString()} COP / pax
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsComandaDrawerOpen(false)}
                  className="px-3.5 py-3 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-colors"
                >
                  Seguir pidiendo
                </button>
                <button
                  type="button"
                  id="btn-send-kds"
                  onClick={handleSendComanda}
                  disabled={waiterCart.length === 0 || isSending}
                  className="flex-1 py-3 rounded-xl bg-[#D9784D] hover:bg-[#D9784D]/90 text-white font-bold text-xs shadow-lg shadow-[#D9784D]/25 transition-transform active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {isSending
                      ? 'Transmitiendo a Cocina...'
                      : `Enviar Comanda (${currentGuests} Pax) a KDS`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. MODAL SELECTOR DE MESA ("Cambiar mesa") */}
      {isTableSelectorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl shadow-2xl border border-[#5D8AA8]/40 w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 bg-[#0E4D82] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-5 h-5 text-[#D9784D]" />
                <div>
                  <h3 className="font-['Outfit'] font-bold text-sm text-white">
                    Seleccionar Mesa de Atención
                  </h3>
                  <p className="text-[10px] text-[#EBE6D8]/80">
                    Toca la mesa para cambiar la comanda activa
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsTableSelectorOpen(false)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Zone filter tabs */}
            <div className="p-3 border-b border-slate-200 bg-slate-50 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {[
                { id: 'all', label: 'Todas las Zonas' },
                { id: 'salon_principal', label: 'Salón Principal' },
                { id: 'terraza', label: 'Terraza' },
                { id: 'vip_lounge', label: 'VIP Lounge' },
                { id: 'barra', label: 'Barra' }
              ].map(z => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedZoneFilter(z.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    selectedZoneFilter === z.id
                      ? 'bg-[#0E4D82] text-white shadow-xs'
                      : 'bg-white border text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>

            {/* Tables Grid */}
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar min-h-0">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {filteredTables.map(t => {
                  const isCurrent = t.id === selectedTable.id;
                  const tGuests = t.guestsCount || (t.status === 'occupied' ? 2 : 0);

                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        sounds.playBeep(800, 0.04);
                        setSelectedTableId(t.id);
                        setIsTableSelectorOpen(false);
                      }}
                      className={`p-3 rounded-2xl border-2 text-left transition-all flex flex-col justify-between gap-2 active:scale-95 ${
                        isCurrent
                          ? 'border-[#D9784D] bg-[#D9784D]/10 ring-2 ring-[#D9784D]/25'
                          : t.status === 'occupied'
                          ? 'border-amber-300 bg-amber-50/50 hover:border-amber-400'
                          : 'border-slate-200 bg-slate-50 hover:border-[#5D8AA8]'
                      }`}
                    >
                      <div className="flex items-start justify-between w-full">
                        <div>
                          <span className="font-['Outfit'] font-black text-sm text-[#0E4D82] block">
                            {t.name}
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase font-semibold">
                            {t.zone.replace('_', ' ')}
                          </span>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                          t.status === 'available'
                            ? 'bg-emerald-100 text-emerald-800'
                            : t.status === 'occupied'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {t.status === 'available' ? 'Libre' : t.status === 'occupied' ? 'Ocupada' : 'Cuenta'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/70 text-slate-500">
                        <span className="flex items-center gap-1 font-mono font-bold">
                          <Users className="w-3 h-3 text-[#0E4D82]" />
                          {tGuests}/{t.capacity} pax
                        </span>
                        {isCurrent && (
                          <span className="text-[10px] font-bold text-[#D9784D]">
                            Seleccionada
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
