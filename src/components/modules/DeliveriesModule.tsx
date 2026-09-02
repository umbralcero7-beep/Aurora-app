import React, { useState } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { Customer, MenuItem, OrderItem, PaymentMethod, DeliveryOrder } from '../../types';
import { ModuleWrapper } from '../common/ModuleWrapper';
import {
  Bike,
  Plus,
  MapPin,
  Phone,
  ShieldCheck,
  Printer,
  CheckCircle2,
  X,
  Building
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/audio';

export const DeliveriesModule: React.FC = () => {
  const {
    deliveries,
    customers,
    addCustomer,
    menu,
    createDeliveryOrder,
    updateDeliveryStatus,
    drivers,
    activeBranch
  } = useAurora();

  const [activeTab, setActiveTab] = useState<'active' | 'new_order' | 'history'>('active');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');

  // New Delivery Order Form State
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || '');
  const [selectedAddressId, setSelectedAddressId] = useState<string>(customers[0]?.addresses[0]?.id || '');
  const [cartItems, setCartItems] = useState<{ item: MenuItem; quantity: number; notes: string }[]>([]);
  const [bifurcation, setBifurcation] = useState<'electronic_invoice' | 'local_receipt'>('electronic_invoice');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('efectivo');
  const [deliveryFee, setDeliveryFee] = useState<number>(6000);
  const [tip, setTip] = useState<number>(3000);

  // New customer quick modal
  const [showNewCustModal, setShowNewCustModal] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newCustDocType, setNewCustDocType] = useState('CC');
  const [newCustDocNum, setNewCustDocNum] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');
  const [newCustCity, setNewCustCity] = useState('Medellín');
  const [newCustNeighborhood, setNewCustNeighborhood] = useState('El Poblado');

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId) || customers[0];

  const handleAddItemToDelivery = (item: MenuItem) => {
    setCartItems(prev => {
      const existing = prev.find(p => p.item.id === item.id);
      if (existing) {
        return prev.map(p => (p.item.id === item.id ? { ...p, quantity: p.quantity + 1 } : p));
      }
      return [...prev, { item, quantity: 1, notes: '' }];
    });
  };

  const handleRemoveItem = (itemId: string) => {
    setCartItems(prev => prev.filter(p => p.item.id !== itemId));
  };

  const handleCreateOrder = async () => {
    if (!selectedCustomer || cartItems.length === 0) return;

    const orderItems: OrderItem[] = cartItems.map(c => ({
      id: `it-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      menuItemId: c.item.id,
      name: c.item.name,
      unitPrice: c.item.price,
      quantity: c.quantity,
      taxRate: c.item.taxRate,
      notes: c.notes,
      station: c.item.station,
      status: 'pending'
    }));

    await createDeliveryOrder(
      selectedCustomer,
      selectedAddressId || selectedCustomer.addresses[0]?.id || 'addr-1',
      orderItems,
      bifurcation,
      paymentMethod,
      deliveryFee,
      tip
    );

    setCartItems([]);
    setActiveTab('active');
    sounds.playKitchenChime();
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.6 }
    });
  };

  const handleAddNewCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName || !newCustPhone) return;

    const created = addCustomer({
      fullName: newCustName,
      phone: newCustPhone,
      email: newCustEmail || 'cliente@auroraos.com',
      documentType: newCustDocType,
      documentNumber: newCustDocNum || '123456789',
      addresses: [
        {
          id: `addr-${Date.now()}`,
          label: 'Principal',
          streetAddress: newCustAddress || 'Calle 10 # 35-12',
          neighborhood: newCustNeighborhood,
          city: newCustCity,
          deliveryZone: 'Zona 1 (Cobertura Directa)'
        }
      ]
    });

    setSelectedCustomerId(created.id);
    setSelectedAddressId(created.addresses[0].id);
    setShowNewCustModal(false);
  };

  const filteredDeliveries = deliveries.filter(d => {
    return selectedStatusFilter === 'all' || d.status === selectedStatusFilter;
  });

  const cartItemsSubtotal = cartItems.reduce((acc, it) => acc + it.item.price * it.quantity, 0);
  const cartOrderTotal = cartItemsSubtotal + deliveryFee + tip;

  const activeDeliveriesCount = deliveries.filter(d => d.status !== 'delivered' && d.status !== 'cancelled').length;

  const stats = [
    {
      label: 'Domicilios Activos',
      value: `${activeDeliveriesCount} En Curso`,
      subValue: 'Cocina y en ruta',
      icon: Bike,
      highlight: activeDeliveriesCount > 0
    },
    {
      label: 'Clientes Frecuentes',
      value: `${customers.length} Registrados`,
      subValue: 'Directorio multi-dirección',
      icon: Building
    },
    {
      label: 'Bifurcación Fiscal',
      value: 'DIAN / Térmico',
      subValue: 'Ruteo dinámico POS',
      icon: ShieldCheck
    }
  ];

  const filterTabs = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-[#5D8AA8]/30">
        <button
          onClick={() => setActiveTab('active')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'active'
              ? 'bg-[#0E4D82] text-white shadow-xs'
              : 'text-[#0E4D82] hover:bg-[#5D8AA8]/15'
          }`}
        >
          En Curso ({activeDeliveriesCount})
        </button>
        <button
          id="tab-new-delivery-order"
          onClick={() => setActiveTab('new_order')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'new_order'
              ? 'bg-[#D9784D] text-white shadow-xs'
              : 'text-[#0E4D82] hover:bg-[#5D8AA8]/15'
          }`}
        >
          + Tomar Pedido
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'history'
              ? 'bg-[#0E4D82] text-white shadow-xs'
              : 'text-[#0E4D82] hover:bg-[#5D8AA8]/15'
          }`}
        >
          Historial ({deliveries.length})
        </button>
      </div>

      {activeTab === 'active' && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {[
            { id: 'all', label: 'Todos' },
            { id: 'in_kitchen', label: 'En Cocina' },
            { id: 'ready_for_pickup', label: 'Listos para Despacho' },
            { id: 'in_transit', label: 'En Ruta' },
            { id: 'delivered', label: 'Entregados' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setSelectedStatusFilter(f.id)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedStatusFilter === f.id
                  ? 'bg-[#0E4D82] text-white font-bold'
                  : 'bg-white text-[#0E4D82] border border-[#5D8AA8]/30 hover:bg-[#5D8AA8]/15'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <ModuleWrapper
      moduleId="deliveries"
      title="Toma de Domicilios & Bifurcación Fiscal"
      subtitle="Despacho inteligente, gestión multi-dirección y ruteo a Cuentas en Espera POS / DIAN"
      icon={Bike}
      badgeText="Domicilios & Fiscal"
      badgeVariant="terracotta"
      stats={stats}
      filters={filterTabs}
    >
      <div className="space-y-6 select-none">
        {/* TAB 1: ACTIVE DELIVERIES */}
        {activeTab === 'active' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDeliveries.map(del => {
              const isFE = del.bifurcation === 'electronic_invoice';
              return (
                <div
                  key={del.id}
                  className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/35 shadow-xs flex flex-col justify-between hover:border-[#D9784D] transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs bg-[#0E4D82] text-white px-2.5 py-0.5 rounded">
                        {del.orderNumber}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          del.status === 'delivered'
                            ? 'bg-emerald-100 text-emerald-800'
                            : del.status === 'in_transit'
                            ? 'bg-[#D9784D] text-white animate-pulse'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {del.status.replace('_', ' ')}
                      </span>
                    </div>

                    {/* Bifurcation Badge */}
                    <div className="flex items-center gap-1.5 text-[11px] font-bold">
                      {isFE ? (
                        <span className="px-2 py-0.5 rounded-md bg-[#0E4D82]/10 text-[#0E4D82] border border-[#0E4D82]/20 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#0E4D82]" />
                          <span>Factura Electrónica (DIAN 01)</span>
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-[#5D8AA8]/15 text-[#0E4D82] border border-[#5D8AA8]/30 flex items-center gap-1">
                          <Printer className="w-3.5 h-3.5 text-[#5D8AA8]" />
                          <span>Ticket Térmico Local</span>
                        </span>
                      )}
                    </div>

                    {/* Customer & Address */}
                    <div className="bg-[#EBE6D8]/40 p-3 rounded-xl border border-[#5D8AA8]/30 text-xs space-y-1">
                      <p className="font-bold text-[#0E4D82]">
                        {del.customerName} • {del.customerPhone}
                      </p>
                      <p className="text-slate-600 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#D9784D] shrink-0" />
                        <span className="truncate">
                          {del.deliveryAddress?.address || (del.deliveryAddress as any)?.streetAddress},{' '}
                          {del.deliveryAddress?.neighborhood}
                        </span>
                      </p>
                    </div>

                    {/* Items */}
                    <div className="space-y-1">
                      {del.items?.map((it, i) => (
                        <div key={i} className="flex justify-between text-xs text-slate-700">
                          <span>
                            {it.quantity}x {it.name}
                          </span>
                          <span className="font-semibold font-mono">
                            ${((it.unitPrice || 0) * (it.quantity || 1)).toLocaleString('es-CO')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Footer dispatch & reconciliation */}
                  <div className="pt-3 mt-3 border-t border-[#5D8AA8]/20 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#0E4D82]/70 font-bold">Total a Cobrar:</span>
                      <strong className="text-base font-black text-[#D9784D]">
                        ${(del.total ?? 0).toLocaleString('es-CO')} COP
                      </strong>
                    </div>

                    {/* Driver Assignment & Action */}
                    <div className="flex items-center gap-2">
                      {del.status === 'in_kitchen' || del.status === 'ready_for_pickup' ? (
                        <select
                          onChange={e => updateDeliveryStatus(del.id, 'in_transit', e.target.value)}
                          className="flex-1 p-2 bg-[#0E4D82] text-white rounded-xl text-xs font-bold outline-none"
                          defaultValue=""
                        >
                          <option value="" disabled>
                            Despachar con Repartidor...
                          </option>
                          {drivers
                            .filter(d => d.status === 'available')
                            .map(drv => (
                              <option key={drv.id} value={drv.id}>
                                {drv.name} ({drv.vehicleType})
                              </option>
                            ))}
                        </select>
                      ) : del.status === 'in_transit' ? (
                        <button
                          onClick={() => {
                            updateDeliveryStatus(del.id, 'delivered');
                            sounds.playSuccess();
                          }}
                          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-98"
                        >
                          Confirmar Entrega y Recaudo
                        </button>
                      ) : (
                        <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Entregado por {del.driverName || 'Domiciliario'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: NEW DELIVERY ORDER WITH BIFURCATION */}
        {activeTab === 'new_order' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Customer & Address Selection */}
            <div className="bg-white p-6 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#5D8AA8]/20">
                <h3 className="font-bold text-sm text-[#0E4D82]">
                  1. Datos del Cliente & Dirección
                </h3>
                <button
                  onClick={() => setShowNewCustModal(true)}
                  className="text-xs font-bold text-[#D9784D] hover:underline"
                >
                  + Nuevo Cliente
                </button>
              </div>

              <div>
                <label className="text-xs font-bold text-[#0E4D82] block mb-1">Cliente Registrado</label>
                <select
                  value={selectedCustomerId}
                  onChange={e => {
                    setSelectedCustomerId(e.target.value);
                    const c = customers.find(cust => cust.id === e.target.value);
                    if (c && c.addresses.length > 0) setSelectedAddressId(c.addresses[0].id);
                  }}
                  className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs bg-white text-[#0E4D82] font-semibold outline-none"
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.fullName} - {c.phone} ({c.addresses.length} dir guardadas)
                    </option>
                  ))}
                </select>
              </div>

              {/* Address Selector */}
              {selectedCustomer && (
                <div>
                  <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                    Dirección de Entrega ({selectedCustomer.addresses.length} disponibles)
                  </label>
                  <div className="space-y-2">
                    {selectedCustomer.addresses.map(addr => (
                      <label
                        key={addr.id}
                        className={`p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer text-xs transition-colors ${
                          selectedAddressId === addr.id
                            ? 'bg-[#0E4D82]/5 border-[#0E4D82] text-[#0E4D82] font-bold'
                            : 'border-[#5D8AA8]/25 hover:bg-[#5D8AA8]/10 text-slate-700'
                        }`}
                      >
                        <input
                          type="radio"
                          name="address_select"
                          checked={selectedAddressId === addr.id}
                          onChange={() => setSelectedAddressId(addr.id)}
                          className="mt-0.5 accent-[#D9784D]"
                        />
                        <div>
                          <span className="font-bold">{addr.label}: </span>
                          <span>
                            {addr.streetAddress}, {addr.neighborhood} ({addr.city})
                          </span>
                          {addr.instructions && (
                            <p className="text-[10px] text-slate-600 italic">{addr.instructions}</p>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* BIFURCATION SELECTOR */}
              <div className="pt-3 border-t border-[#5D8AA8]/20 space-y-2">
                <label className="text-xs font-bold text-[#0E4D82] block">
                  BIFURCACIÓN DE PEDIDO (Fiscal DIAN)
                </label>

                <div className="space-y-2">
                  <label
                    className={`p-3 rounded-xl border-2 flex items-start gap-3 cursor-pointer transition-all ${
                      bifurcation === 'electronic_invoice'
                        ? 'bg-[#0E4D82]/5 border-[#0E4D82] text-[#0E4D82]'
                        : 'border-[#5D8AA8]/25 hover:bg-[#5D8AA8]/10 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="bifurcation"
                      checked={bifurcation === 'electronic_invoice'}
                      onChange={() => setBifurcation('electronic_invoice')}
                      className="mt-1 accent-[#D9784D]"
                    />
                    <div>
                      <strong className="block text-xs">Con Factura Electrónica (DIAN 01)</strong>
                      <span className="text-[11px] text-slate-500 block leading-snug">
                        Despacha a <strong>"Cuentas en Espera"</strong> en el POS para emisión UBL 2.1.
                      </span>
                    </div>
                  </label>

                  <label
                    className={`p-3 rounded-xl border-2 flex items-start gap-3 cursor-pointer transition-all ${
                      bifurcation === 'local_receipt'
                        ? 'bg-[#D9784D]/10 border-[#D9784D] text-[#0E4D82]'
                        : 'border-[#5D8AA8]/25 hover:bg-[#5D8AA8]/10 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="bifurcation"
                      checked={bifurcation === 'local_receipt'}
                      onChange={() => setBifurcation('local_receipt')}
                      className="mt-1 accent-[#D9784D]"
                    />
                    <div>
                      <strong className="block text-xs">Ticket Térmico Local (Sin Factura Elec.)</strong>
                      <span className="text-[11px] text-slate-500 block leading-snug">
                        Registra el cobro local directo e imprime comanda/recibo térmico ESC/POS.
                      </span>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Center: Catalog picker */}
            <div className="bg-white p-6 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-4 flex flex-col">
              <h3 className="font-bold text-sm text-[#0E4D82]">
                2. Seleccionar Platos para Domicilio
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto max-h-[450px] pr-1 custom-scrollbar">
                {menu.map(item => (
                  <button
                    key={item.id}
                    onClick={() => handleAddItemToDelivery(item)}
                    className="p-3 rounded-xl border border-[#5D8AA8]/25 bg-white hover:bg-[#5D8AA8]/10 text-left transition-all flex flex-col justify-between shadow-xs"
                  >
                    <div>
                      <h5 className="font-bold text-xs text-[#0E4D82] line-clamp-1">{item.name}</h5>
                      <span className="text-[10px] text-slate-600 font-mono font-semibold">{item.code}</span>
                    </div>
                    <span className="font-extrabold text-xs text-[#D9784D] mt-2 font-mono">
                      ${(item.price ?? 0).toLocaleString('es-CO')} COP
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Summary & Dispatch */}
            <div className="bg-white p-6 rounded-2xl border border-[#5D8AA8]/35 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <h3 className="font-bold text-sm text-[#0E4D82] pb-3 border-b border-[#5D8AA8]/20">
                  3. Resumen & Despacho
                </h3>

                <div className="space-y-2 max-h-48 overflow-y-auto py-2 custom-scrollbar">
                  {cartItems.length === 0 ? (
                    <p className="text-xs text-slate-600 text-center py-6 font-medium">No hay platos seleccionados</p>
                  ) : (
                    cartItems.map((it, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs text-slate-700">
                        <span>
                          {it.quantity}x {it.item.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <strong className="font-mono text-[#0E4D82]">
                            ${((it.item?.price || 0) * (it.quantity || 1)).toLocaleString('es-CO')}
                          </strong>
                          <button
                            onClick={() => handleRemoveItem(it.item.id)}
                            className="text-[#D9784D] font-bold text-base hover:text-red-700"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="space-y-2 pt-3 border-t border-[#5D8AA8]/20 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal Platos:</span>
                    <span className="font-mono font-bold text-[#0E4D82]">${cartItemsSubtotal.toLocaleString('es-CO')}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 items-center">
                    <span>Recargo Domicilio:</span>
                    <input
                      type="number"
                      value={deliveryFee}
                      onChange={e => setDeliveryFee(Number(e.target.value))}
                      className="w-20 p-1 border border-[#5D8AA8]/40 rounded text-right font-mono text-xs"
                    />
                  </div>
                  <div className="flex justify-between text-slate-600 items-center">
                    <span>Propina Repartidor:</span>
                    <input
                      type="number"
                      value={tip}
                      onChange={e => setTip(Number(e.target.value))}
                      className="w-20 p-1 border border-[#5D8AA8]/40 rounded text-right font-mono text-xs"
                    />
                  </div>
                  <div className="flex justify-between font-bold text-base text-[#0E4D82] pt-2 border-t border-[#5D8AA8]/30">
                    <span>TOTAL:</span>
                    <span className="font-mono text-[#D9784D]">${cartOrderTotal.toLocaleString('es-CO')} COP</span>
                  </div>
                </div>
              </div>

              <button
                id="btn-confirm-delivery-order"
                onClick={handleCreateOrder}
                disabled={cartItems.length === 0}
                className="w-full py-3.5 rounded-xl bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs shadow-md transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2"
              >
                <Bike className="w-4 h-4" />
                <span>Confirmar y Despachar Domicilio</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: HISTORY */}
        {activeTab === 'history' && (
          <div className="bg-white rounded-2xl border border-[#5D8AA8]/35 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#0E4D82] text-white font-bold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">Pedido</th>
                    <th className="py-3 px-3">Cliente</th>
                    <th className="py-3 px-3">Dirección</th>
                    <th className="py-3 px-3">Tipo Fiscal</th>
                    <th className="py-3 px-3">Estado</th>
                    <th className="py-3 px-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5D8AA8]/15">
                  {deliveries.map(del => (
                    <tr key={del.id} className="hover:bg-[#5D8AA8]/5 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#0E4D82]">{del.orderNumber}</td>
                      <td className="py-3.5 px-3 font-semibold text-slate-800">{del.customerName}</td>
                      <td className="py-3.5 px-3 text-slate-600">
                        {del.deliveryAddress?.address || (del.deliveryAddress as any)?.streetAddress}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#5D8AA8]/15 text-[#0E4D82]">
                          {del.bifurcation === 'electronic_invoice' ? 'DIAN 01' : 'Térmico Local'}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {del.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-black text-[#D9784D]">
                        ${(del.total ?? 0).toLocaleString('es-CO')} COP
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* New Customer Modal */}
        {showNewCustModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-3xl shadow-2xl border border-[#5D8AA8] w-full max-w-lg overflow-hidden">
              <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Bike className="w-5 h-5 text-[#D9784D]" />
                  <span>Registrar Nuevo Cliente</span>
                </h3>
                <button
                  onClick={() => setShowNewCustModal(false)}
                  className="p-1 rounded-lg text-white/70 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddNewCustomerSubmit} className="p-6 space-y-3">
                <div>
                  <label className="text-xs font-bold text-[#0E4D82] block mb-1">Nombre Completo *</label>
                  <input
                    type="text"
                    required
                    value={newCustName}
                    onChange={e => setNewCustName(e.target.value)}
                    placeholder="Ej: Laura Morales Duque"
                    className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#0E4D82] block mb-1">Celular / WhatsApp *</label>
                    <input
                      type="text"
                      required
                      value={newCustPhone}
                      onChange={e => setNewCustPhone(e.target.value)}
                      placeholder="301 555 1234"
                      className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#0E4D82] block mb-1">Email</label>
                    <input
                      type="email"
                      value={newCustEmail}
                      onChange={e => setNewCustEmail(e.target.value)}
                      placeholder="cliente@email.com"
                      className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#0E4D82] block mb-1">Dirección de Entrega *</label>
                    <input
                      type="text"
                      required
                      value={newCustAddress}
                      onChange={e => setNewCustAddress(e.target.value)}
                      placeholder="Cra 43A # 1-50 Apto 802"
                      className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#0E4D82] block mb-1">Barrio / Sector</label>
                    <input
                      type="text"
                      value={newCustNeighborhood}
                      onChange={e => setNewCustNeighborhood(e.target.value)}
                      placeholder="El Poblado / Manila"
                      className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#5D8AA8]/20">
                  <button
                    type="button"
                    onClick={() => setShowNewCustModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs shadow-md transition-all"
                  >
                    Guardar y Seleccionar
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
