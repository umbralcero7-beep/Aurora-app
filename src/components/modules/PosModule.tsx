import React, { useState } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { MenuItem, RestaurantTable, PaymentMethod, PosOrder } from '../../types';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Clock,
  CreditCard,
  Banknote,
  Smartphone,
  Receipt,
  UserCheck,
  CheckCircle2,
  Percent,
  Sparkles,
  Printer,
  FileCode,
  Layers,
  Utensils,
  ChevronRight,
  Flame,
  Wine,
  Cake,
  Beef,
  Coffee,
  AlertTriangle
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const PosModule: React.FC = () => {
  const {
    menu,
    tables,
    activeTable,
    setActiveTable,
    cartItems,
    addToCart,
    updateCartItemQuantity,
    removeFromCart,
    clearCart,
    includeTip,
    setIncludeTip,
    discountPercent,
    setDiscountPercent,
    cartSubtotal,
    cartTaxImpoconsumo,
    cartTipAmount,
    cartDiscountAmount,
    cartTotal,
    checkoutOrder,
    parkCurrentOrder,
    parkedOrders,
    resumeParkedOrder,
    setViewingReceiptOrder,
    setViewingXmlOrder,
    activeBranch,
    updateTableStatus
  } = useAurora();

  // Mode switcher: 'quick' | 'tables' | 'parked'
  const [posMode, setPosMode] = useState<'quick' | 'tables' | 'parked'>('quick');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedZone, setSelectedZone] = useState<string>('all');

  // Checkout modal
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('efectivo');
  const [cashGiven, setCashGiven] = useState<number>(0);
  const [requiresFE, setRequiresFE] = useState<boolean>(false);
  const [customerDocType, setCustomerDocType] = useState<string>('NIT');
  const [customerDocNum, setCustomerDocNum] = useState<string>('900881920-3');
  const [customerName, setCustomerName] = useState<string>('INVERSIONES GÓMEZ & ASOCIADOS SAS');
  const [customerEmail, setCustomerEmail] = useState<string>('facturacion@gomezcorp.com.co');
  const [customerPhone, setCustomerPhone] = useState<string>('300 771 9922');
  const [itemNoteModal, setItemNoteModal] = useState<{ item: MenuItem; note: string } | null>(null);

  const filteredMenu = menu.filter((item) => {
    const matchesCat = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const filteredTables = tables.filter((t) => {
    return selectedZone === 'all' || t.zone === selectedZone;
  });

  const handleQuickCash = (amount: number) => {
    setCashGiven(amount);
  };

  const handleExactCash = () => {
    setCashGiven(Math.round(cartTotal));
  };

  const changeDue = Math.max(0, cashGiven - Math.round(cartTotal));

  const handleCompleteCheckout = async () => {
    if (cartItems.length === 0) return;
    const customerData = requiresFE || customerDocNum.trim() !== ''
      ? {
          documentType: customerDocType,
          documentNumber: customerDocNum,
          fullName: customerName,
          email: customerEmail,
          phone: customerPhone
        }
      : undefined;

    const completed = await checkoutOrder(
      paymentMethod,
      paymentMethod === 'efectivo' ? (cashGiven || Math.round(cartTotal)) : Math.round(cartTotal),
      requiresFE,
      customerData
    );

    setShowCheckoutModal(false);
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.6 }
    });
    // Open thermal receipt modal automatically
    setViewingReceiptOrder(completed);
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 p-4 md:p-6 overflow-hidden select-none bg-[#EBE6D8]">
      {/* Left / Center Area: Mode Toggle + Catalog / Table Map */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {/* Mode Selector & Search bar */}
        <div className="bg-white p-3 md:p-4 rounded-2xl shadow-sm border border-[#5D8AA8]/40 flex flex-wrap items-center justify-between gap-3">
          {/* Pos Sub-modes */}
          <div className="flex items-center gap-1.5 bg-[#EBE6D8]/60 p-1 rounded-xl border border-[#5D8AA8]/30">
            <button
              id="tab-pos-quick"
              onClick={() => {
                setPosMode('quick');
                setActiveTable(null);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                posMode === 'quick' && !activeTable
                  ? 'bg-[#0E4D82] text-white shadow-sm'
                  : 'text-[#0E4D82] hover:bg-white/60'
              }`}
            >
              Venta Rápida
            </button>
            <button
              id="tab-pos-tables"
              onClick={() => setPosMode('tables')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                posMode === 'tables' || activeTable
                  ? 'bg-[#0E4D82] text-white shadow-sm'
                  : 'text-[#0E4D82] hover:bg-white/60'
              }`}
            >
              <span>Mapa de Mesas</span>
              {activeTable && (
                <span className="px-1.5 py-0.5 rounded bg-[#D9784D] text-white text-[10px]">
                  {activeTable.name}
                </span>
              )}
            </button>
            <button
              id="tab-pos-parked"
              onClick={() => setPosMode('parked')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                posMode === 'parked'
                  ? 'bg-[#0E4D82] text-white shadow-sm'
                  : 'text-[#0E4D82] hover:bg-white/60'
              }`}
            >
              <span>Cuentas en Espera</span>
              {parkedOrders.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#D9784D] text-white text-[10px] font-extrabold">
                  {parkedOrders.length}
                </span>
              )}
            </button>
          </div>

          {/* Search box */}
          {posMode === 'quick' && (
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#5D8AA8]" />
              <input
                id="input-pos-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar plato, bebida o código..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#EBE6D8]/40 border border-[#5D8AA8]/40 rounded-xl text-[#0E4D82] placeholder:text-[#5D8AA8] focus:outline-none focus:ring-2 focus:ring-[#D9784D]"
              />
            </div>
          )}
        </div>

        {/* MAIN DISPLAY: Table Map View */}
        {posMode === 'tables' && (
          <div className="flex-1 bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-[#5D8AA8]/40 flex flex-col gap-4 overflow-y-auto">
            {/* Zone Filter & Status Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#5D8AA8]/20">
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'all', label: 'Todos los Salones' },
                  { id: 'salon_principal', label: 'Salón Principal' },
                  { id: 'terraza', label: 'Terraza' },
                  { id: 'vip_lounge', label: 'VIP Lounge' },
                  { id: 'barra', label: 'Barra' }
                ].map((z) => (
                  <button
                    key={z.id}
                    onClick={() => setSelectedZone(z.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      selectedZone === z.id
                        ? 'bg-[#0E4D82] text-white font-bold'
                        : 'bg-[#EBE6D8]/60 text-[#0E4D82] hover:bg-[#5D8AA8]/20'
                    }`}
                  >
                    {z.label}
                  </button>
                ))}
              </div>

              {/* Status Legend */}
              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#5D8AA8]" />
                  <span className="text-slate-600 font-medium">Libre (Adriatic Teal)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#D9784D]" />
                  <span className="text-slate-600 font-medium">Ocupada (Terracotta)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-amber-500" />
                  <span className="text-slate-600 font-medium">Facturando</span>
                </div>
              </div>
            </div>

            {/* Tables Grid (Touch-friendly minimum 48px targets) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-4 gap-4">
              {filteredTables.map((tbl) => {
                const isOccupied = tbl.status === 'occupied';
                const isBilling = tbl.status === 'billing';
                const isSelected = activeTable?.id === tbl.id;

                let cardBg = 'bg-white border-[#5D8AA8] text-[#0E4D82]';
                let badgeColor = 'bg-[#5D8AA8] text-white';

                if (isOccupied) {
                  cardBg = 'bg-gradient-to-br from-[#D9784D]/10 to-white border-[#D9784D] text-[#0E4D82]';
                  badgeColor = 'bg-[#D9784D] text-white shadow-sm';
                } else if (isBilling) {
                  cardBg = 'bg-amber-50 border-amber-400 text-amber-900';
                  badgeColor = 'bg-amber-500 text-white';
                }

                return (
                  <button
                    key={tbl.id}
                    id={`table-card-${tbl.id}`}
                    onClick={() => {
                      setActiveTable(tbl);
                      const existingParked = parkedOrders.find(o => o.tableId === tbl.id);
                      if (existingParked && cartItems.length === 0) {
                        resumeParkedOrder(existingParked.id);
                      }
                      setPosMode('quick');
                    }}
                    className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 hover:shadow-lg relative group ${cardBg} ${
                      isSelected ? 'ring-4 ring-[#D9784D] scale-[1.02]' : ''
                    }`}
                    style={{ minHeight: '120px' }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-['Outfit'] font-bold text-base text-[#0E4D82]">
                        {tbl.name}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${badgeColor}`}>
                        {tbl.status === 'available' ? 'Libre' : tbl.status === 'occupied' ? 'Ocupada' : 'Cuenta'}
                      </span>
                    </div>

                    <div className="text-xs text-slate-500 space-y-1">
                      <p className="flex items-center justify-between">
                        <span>Capacidad:</span>
                        <strong className="text-slate-700">{tbl.capacity} Pax</strong>
                      </p>
                      {tbl.guestsCount ? (
                        <p className="flex items-center justify-between text-[11px]">
                          <span>Comensales:</span>
                          <strong className="text-[#0E4D82] font-mono">👥 {tbl.guestsCount} pax</strong>
                        </p>
                      ) : null}
                      {tbl.waiterName && (
                        <p className="flex items-center justify-between text-[11px]">
                          <span>Mesero:</span>
                          <strong className="text-[#0E4D82]">{tbl.waiterName}</strong>
                        </p>
                      )}
                      {tbl.totalAmount != null && tbl.totalAmount > 0 && (
                        <p className="text-sm font-extrabold text-[#D9784D] pt-1 border-t border-slate-200">
                          ${(tbl.totalAmount ?? 0).toLocaleString()} COP
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* MAIN DISPLAY: Catalog / Quick Sale */}
        {posMode === 'quick' && (
          <div className="flex-1 bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-[#5D8AA8]/40 flex flex-col gap-4 overflow-hidden">
            {/* Category tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
              {[
                { id: 'all', label: 'Todos', icon: Utensils },
                { id: 'entradas', label: 'Entradas', icon: Utensils },
                { id: 'asados', label: 'Asados al Carbón', icon: Flame },
                { id: 'fuertes', label: 'Platos Fuertes', icon: Beef },
                { id: 'bebidas', label: 'Bebidas Naturales', icon: Coffee },
                { id: 'cocteles', label: 'Cócteles & Bar', icon: Wine },
                { id: 'postres', label: 'Postres', icon: Cake }
              ].map((cat) => {
                const Icon = cat.icon;
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-[#D9784D] text-white shadow-md shadow-[#D9784D]/25'
                        : 'bg-[#EBE6D8]/60 text-[#0E4D82] hover:bg-[#5D8AA8]/20'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Catalog Grid */}
            <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar min-h-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-3.5">
                {filteredMenu.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-white border border-[#5D8AA8]/40 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group hover:border-[#D9784D]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className="font-mono text-[10px] font-bold text-[#5D8AA8] bg-[#5D8AA8]/10 px-1.5 py-0.5 rounded">
                          {item.code}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-slate-400">
                          {item.station.replace('_', ' ')}
                        </span>
                      </div>
                      <h4 className="font-['Outfit'] font-bold text-sm text-[#0E4D82] line-clamp-1 group-hover:text-[#D9784D] transition-colors">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-snug">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-sm font-extrabold text-[#0E4D82]">
                        ${(item.price ?? 0).toLocaleString()}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setItemNoteModal({ item, note: '' })}
                          className="px-2 py-2 rounded-lg bg-[#EBE6D8]/60 hover:bg-[#5D8AA8]/20 text-[#0E4D82] text-[11px] font-semibold"
                          title="Agregar nota para cocina"
                        >
                          Nota
                        </button>
                        <button
                          id={`btn-add-item-${item.id}`}
                          onClick={() => addToCart(item)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0E4D82] hover:bg-[#D9784D] text-white text-xs font-bold shadow-sm transition-all active:scale-95"
                          style={{ minHeight: '44px', minWidth: '44px' }}
                        >
                          <Plus className="w-4 h-4" />
                          <span>Agregar</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MAIN DISPLAY: Parked Orders View */}
        {posMode === 'parked' && (
          <div className="flex-1 bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-[#5D8AA8]/40 flex flex-col gap-4 overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#5D8AA8]/30">
              <div>
                <h3 className="font-['Outfit'] font-bold text-base text-[#0E4D82]">
                  Cuentas en Espera (Parked Orders & DIAN Hold)
                </h3>
                <p className="text-xs text-slate-500">
                  Órdenes abiertas o en espera de validación de Factura Electrónica ante la DIAN
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#D9784D]/15 text-[#D9784D] font-extrabold text-xs">
                {parkedOrders.length} Pendientes
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {parkedOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-2xl border-2 border-[#5D8AA8]/40 bg-slate-50 flex flex-col justify-between hover:border-[#D9784D] transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono font-bold text-xs bg-[#0E4D82] text-white px-2 py-0.5 rounded">
                        {ord.orderNumber}
                      </span>
                      <span className="text-xs font-bold text-[#0E4D82]">
                        {ord.tableName || 'Mostrador'}
                      </span>
                    </div>

                    {ord.customer && (
                      <div className="text-xs bg-white p-2 rounded-lg border border-slate-200 mb-2">
                        <span className="font-bold text-[#0E4D82]">{ord.customer.fullName}</span>
                        <p className="text-[11px] text-slate-500">{ord.customer.documentType}: {ord.customer.documentNumber}</p>
                      </div>
                    )}

                    <p className="text-xs text-slate-600 italic bg-amber-50 p-2 rounded border border-amber-200 mb-3">
                      Motivo: {ord.parkedReason || 'En espera de pago/facturación'}
                    </p>

                    <div className="space-y-1 mb-3">
                      {ord.items?.map((it, idx) => (
                        <div key={idx} className="flex justify-between text-xs text-slate-700">
                          <span>{it.quantity}x {it.name}</span>
                          <span className="font-semibold">${((it.unitPrice || 0) * (it.quantity || 1)).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Total Cuenta</span>
                      <p className="text-base font-extrabold text-[#D9784D]">${(ord.total ?? 0).toLocaleString()} COP</p>
                    </div>

                    <button
                      onClick={() => {
                        resumeParkedOrder(ord.id);
                        setPosMode('quick');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#D9784D] hover:bg-[#D9784D]/90 text-white font-bold text-xs shadow-md transition-transform active:scale-95"
                    >
                      Reanudar y Cobrar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* RIGHT AREA: Touch POS Cart & Real-time Bill Engine */}
      <div className="w-full lg:w-96 bg-white rounded-2xl shadow-lg border border-[#5D8AA8]/40 flex flex-col overflow-hidden shrink-0">
        {/* Cart Header */}
        <div className="p-4 bg-[#0E4D82] text-white flex items-center justify-between border-b border-[#5D8AA8]">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-[#D9784D]" />
            <div>
              <h3 className="font-['Outfit'] font-bold text-sm text-white">
                {activeTable ? activeTable.name : 'Venta Rápida POS'}
              </h3>
              <p className="text-[10px] text-[#EBE6D8]/80">
                {activeTable?.waiterName ? `Mesero: ${activeTable.waiterName}` : 'Caja Principal'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {cartItems.length > 0 && (
              <button
                onClick={clearCart}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-red-500/20 text-white transition-colors"
                title="Vaciar Carrito"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 custom-scrollbar min-h-0">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-12">
              <Utensils className="w-10 h-10 mb-2 opacity-30 text-[#0E4D82]" />
              <p className="text-xs font-semibold">El carrito está vacío</p>
              <p className="text-[10px] text-slate-400">Selecciona platos del catálogo para facturar</p>
            </div>
          ) : (
            cartItems.map((it) => (
              <div
                key={it.id}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 hover:bg-[#5D8AA8]/10 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <h5 className="font-bold text-xs text-[#0E4D82] truncate">{it.name}</h5>
                  {it.notes && (
                    <p className="text-[10px] text-[#D9784D] italic">* {it.notes}</p>
                  )}
                  <span className="text-[11px] font-semibold text-slate-600">
                    ${((it.unitPrice || 0) * (it.quantity || 1)).toLocaleString()} COP
                  </span>
                </div>

                {/* Quantity adjustments */}
                <div className="flex items-center gap-1 bg-white border border-slate-300 rounded-lg p-0.5">
                  <button
                    onClick={() => updateCartItemQuantity(it.id, -1)}
                    className="p-1 text-slate-600 hover:bg-slate-100 rounded"
                    aria-label="Disminuir cantidad"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center text-xs font-bold text-[#0E4D82]">
                    {it.quantity}
                  </span>
                  <button
                    onClick={() => updateCartItemQuantity(it.id, 1)}
                    className="p-1 text-slate-600 hover:bg-slate-100 rounded"
                    aria-label="Aumentar cantidad"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Adjustments & Totals */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-2 text-xs">
          {/* Tip & Discount toggles */}
          <div className="flex items-center justify-between text-[11px] pb-1 border-b border-slate-200">
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 font-medium">
              <input
                type="checkbox"
                checked={includeTip}
                onChange={(e) => setIncludeTip(e.target.checked)}
                className="rounded text-[#D9784D] focus:ring-[#D9784D]"
              />
              <span>Propina Voluntaria (10%)</span>
            </label>

            <div className="flex items-center gap-1">
              <span className="text-slate-500">Desc:</span>
              <select
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Number(e.target.value))}
                className="bg-white border border-slate-300 rounded px-1.5 py-0.5 text-[11px] font-bold text-[#0E4D82]"
              >
                <option value={0}>0%</option>
                <option value={5}>5%</option>
                <option value={10}>10%</option>
                <option value={15}>15%</option>
                <option value={20}>20% Cort</option>
              </select>
            </div>
          </div>

          <div className="flex justify-between text-slate-600">
            <span>Subtotal:</span>
            <span className="font-semibold">${Math.round(cartSubtotal ?? 0).toLocaleString()}</span>
          </div>

          <div className="flex justify-between text-slate-600">
            <span>Impoconsumo (8%):</span>
            <span className="font-semibold">${Math.round(cartTaxImpoconsumo ?? 0).toLocaleString()}</span>
          </div>

          {(cartDiscountAmount ?? 0) > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Descuento ({discountPercent}%):</span>
              <span className="font-semibold">-${Math.round(cartDiscountAmount ?? 0).toLocaleString()}</span>
            </div>
          )}

          {(cartTipAmount ?? 0) > 0 && (
            <div className="flex justify-between text-slate-600">
              <span>Propina (10%):</span>
              <span className="font-semibold">${Math.round(cartTipAmount ?? 0).toLocaleString()}</span>
            </div>
          )}

          <div className="flex justify-between items-center pt-2 border-t-2 border-[#0E4D82] text-[#0E4D82]">
            <span className="font-['Outfit'] font-bold text-sm">TOTAL A PAGAR:</span>
            <span className="font-['Outfit'] font-extrabold text-lg text-[#D9784D]">
              ${Math.round(cartTotal ?? 0).toLocaleString()} COP
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-white border-t border-slate-200 grid grid-cols-2 gap-2">
          <button
            id="btn-park-order"
            onClick={() => parkCurrentOrder('Cliente solicitó cuenta / Espera')}
            disabled={cartItems.length === 0}
            className="py-3 px-3 rounded-xl border-2 border-[#5D8AA8] hover:bg-[#5D8AA8]/10 text-[#0E4D82] font-bold text-xs transition-colors disabled:opacity-40 flex items-center justify-center gap-1.5"
            style={{ minHeight: '48px' }}
          >
            <Clock className="w-4 h-4 text-[#5D8AA8]" />
            <span>En Espera</span>
          </button>

          <button
            id="btn-pos-checkout"
            onClick={() => {
              setCashGiven(Math.round(cartTotal));
              setShowCheckoutModal(true);
            }}
            disabled={cartItems.length === 0}
            className="py-3 px-3 rounded-xl bg-[#D9784D] hover:bg-[#D9784D]/90 text-white font-bold text-xs shadow-lg shadow-[#D9784D]/30 transition-transform active:scale-95 disabled:opacity-40 flex items-center justify-center gap-1.5"
            style={{ minHeight: '48px' }}
          >
            <Banknote className="w-4 h-4" />
            <span>Cobrar POS</span>
          </button>
        </div>
      </div>

      {/* Item Note Modal */}
      {itemNoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-5 w-full max-w-sm border border-[#5D8AA8]">
            <h4 className="font-bold text-sm text-[#0E4D82] mb-1">Nota para Cocina</h4>
            <p className="text-xs text-slate-500 mb-3">{itemNoteModal.item.name}</p>
            <input
              type="text"
              value={itemNoteModal.note}
              onChange={(e) => setItemNoteModal({ ...itemNoteModal, note: e.target.value })}
              placeholder="Ej: Término 3/4, sin cebolla, salsa aparte..."
              className="w-full p-2.5 border border-slate-300 rounded-xl text-xs text-[#0E4D82] focus:ring-2 focus:ring-[#D9784D] mb-4"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setItemNoteModal(null)}
                className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  addToCart(itemNoteModal.item, itemNoteModal.note);
                  setItemNoteModal(null);
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-[#0E4D82] text-white hover:bg-[#D9784D]"
              >
                Guardar y Agregar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Cobro Táctil con Vueltos $10k, $20k, $50k, $100k */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-[#5D8AA8] w-full max-w-xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
              <div>
                <h3 className="font-['Outfit'] font-bold text-base text-white">
                  Modal de Cobro Táctil
                </h3>
                <p className="text-xs text-[#EBE6D8]/80">
                  Total a Cobrar: <strong>${Math.round(cartTotal ?? 0).toLocaleString()} COP</strong>
                </p>
              </div>
              <button
                onClick={() => setShowCheckoutModal(false)}
                className="text-white/70 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {/* Payment Method Selector */}
              <div>
                <label className="text-xs font-bold uppercase text-[#0E4D82] block mb-2">
                  Medio de Pago
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'efectivo', label: 'Efectivo', icon: Banknote },
                    { id: 'datafono', label: 'Datáfono (Tarjeta)', icon: CreditCard },
                    { id: 'transferencia_bancolombia', label: 'Transferencia (QR)', icon: Smartphone }
                  ].map((m) => {
                    const Icon = m.icon;
                    const isSelected = paymentMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => setPaymentMethod(m.id as PaymentMethod)}
                        className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 text-xs font-bold transition-all ${
                          isSelected
                            ? 'bg-[#0E4D82] border-[#0E4D82] text-white shadow-md'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                        style={{ minHeight: '64px' }}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cash Denominations ($10k, $20k, $50k, $100k, Exacto) */}
              {paymentMethod === 'efectivo' && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0E4D82]">Dinero Recibido</span>
                    <button
                      onClick={handleExactCash}
                      className="text-xs font-bold text-[#D9784D] hover:underline"
                    >
                      Paga Exacto (${Math.round(cartTotal ?? 0).toLocaleString()})
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {[10000, 20000, 50000, 100000].map((denom) => (
                      <button
                        key={denom}
                        onClick={() => handleQuickCash(denom)}
                        className="py-2.5 px-2 rounded-xl bg-white border border-slate-300 font-mono font-bold text-xs text-[#0E4D82] hover:bg-[#5D8AA8]/15 hover:border-[#5D8AA8] shadow-sm transition-all active:scale-95"
                        style={{ minHeight: '48px' }}
                      >
                        ${(denom / 1000)}k COP
                      </button>
                    ))}
                  </div>

                  {/* Manual input */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500">$</span>
                    <input
                      id="input-cash-given"
                      type="number"
                      value={cashGiven || ''}
                      onChange={(e) => setCashGiven(Number(e.target.value))}
                      placeholder="Monto entregado..."
                      className="flex-1 p-2 bg-white border border-slate-300 rounded-xl font-mono text-sm font-bold text-[#0E4D82] focus:ring-2 focus:ring-[#D9784D]"
                    />
                  </div>

                  {/* Real-time Change calculation */}
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-800">Cambio / Vuelto:</span>
                    <span className="font-['Outfit'] font-extrabold text-base text-emerald-700">
                      ${(changeDue ?? 0).toLocaleString()} COP
                    </span>
                  </div>
                </div>
              )}

              {/* DIAN Electronic Invoice vs POS Toggle */}
              <div className="bg-[#EBE6D8]/50 p-4 rounded-2xl border border-[#5D8AA8]/40 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#0E4D82] block">
                      ¿Requiere Factura Electrónica (DIAN 01)?
                    </span>
                    <span className="text-[10px] text-slate-500">
                      Genera CUFE SHA-384 y transmisión UBL 2.1
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={requiresFE}
                      onChange={(e) => setRequiresFE(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#D9784D]"></div>
                  </label>
                </div>

                {requiresFE && (
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#5D8AA8]/20 animate-in fade-in">
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block">Tipo Documento</label>
                      <select
                        value={customerDocType}
                        onChange={(e) => setCustomerDocType(e.target.value)}
                        className="w-full p-2 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="NIT">NIT (Empresa)</option>
                        <option value="CC">Cédula de Ciudadanía</option>
                        <option value="CE">Cédula de Extranjería</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block">No. Documento</label>
                      <input
                        type="text"
                        value={customerDocNum}
                        onChange={(e) => setCustomerDocNum(e.target.value)}
                        className="w-full p-2 text-xs border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[10px] font-bold text-slate-600 block">Razón Social / Nombre</label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full p-2 text-xs border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[10px] font-bold text-slate-600 block">Email para Factura Electrónica</label>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="w-full p-2 text-xs border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => setShowCheckoutModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors"
              >
                Volver
              </button>

              <button
                id="btn-confirm-checkout-final"
                onClick={handleCompleteCheckout}
                className="px-6 py-3 rounded-xl bg-[#D9784D] hover:bg-[#D9784D]/90 text-white font-bold text-xs shadow-lg shadow-[#D9784D]/30 transition-transform active:scale-95 flex items-center gap-2"
                style={{ minHeight: '48px' }}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmar Pago e Imprimir</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
