import React, { useState, useEffect } from 'react';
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
  Building,
  Users,
  Search,
  Receipt,
  FileText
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
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || '');
  const [selectedAddressId, setSelectedAddressId] = useState<string>(customers[0]?.addresses[0]?.id || '');
  const [cartItems, setCartItems] = useState<{ item: MenuItem; quantity: number; notes: string }[]>([]);
  const [bifurcation, setBifurcation] = useState<'electronic_invoice' | 'local_receipt'>('electronic_invoice');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('efectivo');
  const [deliveryFee, setDeliveryFee] = useState<number>(6000);
  const [tip, setTip] = useState<number>(3000);

  // Filtered customers by name or phone
  const filteredCustomers = customers.filter(c => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.fullName.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.documentNumber.toLowerCase().includes(q) ||
      (c.email && c.email.toLowerCase().includes(q))
    );
  });

  const handleSelectCustomer = (customerId: string) => {
    setSelectedCustomerId(customerId);
    const c = customers.find(cust => cust.id === customerId);
    if (c && c.addresses.length > 0) {
      setSelectedAddressId(c.addresses[0].id);
    }
  };

  // Sync selection when filtering results change
  useEffect(() => {
    if (customerSearch.trim() && filteredCustomers.length > 0) {
      const exists = filteredCustomers.some(c => c.id === selectedCustomerId);
      if (!exists) {
        handleSelectCustomer(filteredCustomers[0].id);
      }
    }
  }, [customerSearch]);

  // Mandatory Fiscal Form Fields for DIAN Electronic Invoice
  const [fiscalName, setFiscalName] = useState('');
  const [fiscalDocType, setFiscalDocType] = useState('CC');
  const [fiscalDocNum, setFiscalDocNum] = useState('');
  const [fiscalEmail, setFiscalEmail] = useState('');
  const [fiscalPhone, setFiscalPhone] = useState('');

  // Dish Catalog Filter and Search
  const [menuSearch, setMenuSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // New customer quick modal
  const [showNewCustModal, setShowNewCustModal] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newCustDocType, setNewCustDocType] = useState('CC');
  const [newCustDocNum, setNewCustDocNum] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');
  const [newCustCity, setNewCustCity] = useState('Villeta');
  const [newCustNeighborhood, setNewCustNeighborhood] = useState('Centro');

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId) || customers[0];

  // Sync fiscal fields with selected customer
  useEffect(() => {
    if (selectedCustomer) {
      setFiscalName(selectedCustomer.fullName || '');
      setFiscalDocType(selectedCustomer.documentType || 'CC');
      setFiscalDocNum(selectedCustomer.documentNumber || '');
      setFiscalEmail(selectedCustomer.email || '');
      setFiscalPhone(selectedCustomer.phone || '');
    }
  }, [selectedCustomerId, selectedCustomer]);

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

  // Cart calculations: if cart is empty, fees and total are $0 COP
  const isCartEmpty = cartItems.length === 0;
  const cartItemsSubtotal = cartItems.reduce((acc, it) => acc + it.item.price * it.quantity, 0);
  const effectiveDeliveryFee = isCartEmpty ? 0 : deliveryFee;
  const effectiveTip = isCartEmpty ? 0 : tip;
  const effectiveTotal = isCartEmpty ? 0 : cartItemsSubtotal + effectiveDeliveryFee + effectiveTip;

  // Validation for DIAN mode
  const isFiscalIncomplete =
    bifurcation === 'electronic_invoice' && (
      !fiscalName.trim() ||
      !fiscalDocNum.trim() ||
      !fiscalEmail.trim() ||
      !fiscalPhone.trim()
    );

  const isSubmitDisabled = isCartEmpty || isFiscalIncomplete;

  const handleCreateOrder = async () => {
    if (!selectedCustomer || isCartEmpty || isFiscalIncomplete) return;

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

    const customerForOrder: Customer = {
      ...selectedCustomer,
      fullName: bifurcation === 'electronic_invoice' && fiscalName.trim() ? fiscalName.trim() : selectedCustomer.fullName,
      documentType: bifurcation === 'electronic_invoice' ? fiscalDocType : selectedCustomer.documentType,
      documentNumber: bifurcation === 'electronic_invoice' && fiscalDocNum.trim() ? fiscalDocNum.trim() : selectedCustomer.documentNumber,
      email: bifurcation === 'electronic_invoice' && fiscalEmail.trim() ? fiscalEmail.trim() : selectedCustomer.email,
      phone: bifurcation === 'electronic_invoice' && fiscalPhone.trim() ? fiscalPhone.trim() : selectedCustomer.phone
    };

    await createDeliveryOrder(
      customerForOrder,
      selectedAddressId || selectedCustomer.addresses[0]?.id || 'addr-1',
      orderItems,
      bifurcation,
      paymentMethod,
      effectiveDeliveryFee,
      effectiveTip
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
      documentNumber: newCustDocNum || '1020304050',
      addresses: [
        {
          id: `addr-${Date.now()}`,
          alias: 'Principal',
          label: 'Principal',
          address: newCustAddress || 'Calle 6 # 3-132',
          streetAddress: newCustAddress || 'Calle 6 # 3-132',
          neighborhood: newCustNeighborhood || 'Centro',
          city: newCustCity || 'Villeta',
          referenceNotes: 'Villeta',
          deliveryZone: 'Zona 1 (Cobertura Directa)'
        } as any
      ]
    });

    setSelectedCustomerId(created.id);
    setSelectedAddressId(created.addresses[0].id);
    setShowNewCustModal(false);
    setNewCustName('');
    setNewCustPhone('');
    setNewCustEmail('');
    setNewCustDocNum('');
    setNewCustAddress('');
    setNewCustCity('Villeta');
    setNewCustNeighborhood('Centro');
  };

  const filteredDeliveries = deliveries.filter(d => {
    return selectedStatusFilter === 'all' || d.status === selectedStatusFilter;
  });

  const activeDeliveriesCount = deliveries.filter(d => d.status !== 'delivered' && d.status !== 'cancelled').length;

  // Simplified top metrics without secondary subtexts
  const stats = [
    {
      label: 'Domicilios Activos',
      value: `${activeDeliveriesCount} Domicilios Activos`,
      icon: Bike,
      highlight: activeDeliveriesCount > 0
    },
    {
      label: 'Clientes Registrados',
      value: `${customers.length} Clientes Registrados`,
      icon: Users
    },
    {
      label: 'Modo Facturación',
      value: bifurcation === 'electronic_invoice' ? 'Factura DIAN' : 'Ticket Térmico',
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
      title="Toma de Domicilios"
      subtitle="Despacho ágil, gestión de pedidos y ruteo a POS"
      icon={Bike}
      badgeText="Domicilios"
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
                          {del.deliveryAddress?.neighborhood} ({del.deliveryAddress?.city || 'Villeta'})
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

        {/* TAB 2: NEW DELIVERY ORDER WITH BIFURCATION & POS ROUTING */}
        {activeTab === 'new_order' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Panel 1: Customer, Address & Fiscal Flow */}
            <div className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-3.5 flex flex-col">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#5D8AA8]/20">
                <h3 className="font-bold text-sm text-[#0E4D82] flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#D9784D]" />
                  <span>1. Cliente, Dirección y Régimen</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowNewCustModal(true)}
                  className="text-xs font-bold text-[#D9784D] hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nuevo Cliente</span>
                </button>
              </div>

              {/* Customer Search & Direct Selection (without collapsible select) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#0E4D82]">Buscar Cliente</label>
                  {customerSearch.trim() && (
                    <span className="text-[10px] text-slate-500 font-semibold bg-slate-100 px-1.5 py-0.5 rounded">
                      {filteredCustomers.length} {filteredCustomers.length === 1 ? 'coincidencia' : 'coincidencias'}
                    </span>
                  )}
                </div>

                {/* Barra de búsqueda por nombre o número telefónico */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={e => setCustomerSearch(e.target.value)}
                    placeholder="Escribe nombre o número telefónico..."
                    className="w-full pl-8 pr-8 py-2 border border-[#5D8AA8]/40 rounded-xl text-xs bg-white text-slate-800 placeholder-slate-400 outline-none focus:border-[#0E4D82]"
                  />
                  {customerSearch && (
                    <button
                      type="button"
                      onClick={() => setCustomerSearch('')}
                      className="absolute right-2.5 top-2.5 w-4 h-4 rounded-full text-xs text-slate-400 hover:text-slate-600 flex items-center justify-center font-bold"
                      title="Limpiar búsqueda"
                    >
                      ×
                    </button>
                  )}
                </div>

                {/* Coincidencias interactivas al buscar */}
                {customerSearch.trim() && (
                  <div className="space-y-1 max-h-44 overflow-y-auto custom-scrollbar border border-slate-200 rounded-xl p-1.5 bg-slate-50">
                    {filteredCustomers.length > 0 ? (
                      filteredCustomers.map(c => {
                        const isSelected = c.id === selectedCustomerId;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              handleSelectCustomer(c.id);
                              setCustomerSearch('');
                            }}
                            className={`w-full p-2.5 rounded-lg text-left text-xs transition-all flex items-center justify-between ${
                              isSelected
                                ? 'bg-[#0E4D82] text-white font-bold shadow-xs'
                                : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/70'
                            }`}
                          >
                            <div className="min-w-0 flex-1 pr-2">
                              <p className={`font-bold truncate ${isSelected ? 'text-white' : 'text-[#0E4D82]'}`}>
                                {c.fullName}
                              </p>
                              <p className={`text-[10px] font-mono ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                                📞 {c.phone} • {c.documentType} {c.documentNumber} ({c.addresses.length} dir)
                              </p>
                            </div>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                              isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {isSelected ? 'Seleccionado' : 'Elegir'}
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-center">
                        <p className="text-xs text-amber-900 font-medium mb-1.5">
                          No se encontró ningún cliente con "{customerSearch}"
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            if (/^\+?\d+$/.test(customerSearch.trim())) {
                              setNewCustPhone(customerSearch.trim());
                              setNewCustName('');
                            } else {
                              setNewCustName(customerSearch.trim());
                              setNewCustPhone('');
                            }
                            setShowNewCustModal(true);
                          }}
                          className="text-xs font-bold text-[#D9784D] hover:underline inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Registrar "{customerSearch}" como nuevo cliente</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Tarjeta del cliente actualmente seleccionado (sin select colapsable) */}
                {selectedCustomer && !customerSearch.trim() && (
                  <div className="p-2.5 bg-[#0E4D82]/5 border border-[#0E4D82]/25 rounded-xl flex items-center justify-between">
                    <div className="min-w-0 flex-1 pr-2">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="font-bold text-xs text-[#0E4D82] truncate">
                          {selectedCustomer.fullName}
                        </span>
                        <span className="text-[10px] font-bold font-mono bg-white px-1.5 py-0.5 rounded border border-[#5D8AA8]/30 text-slate-700">
                          {selectedCustomer.phone}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-mono truncate">
                        {selectedCustomer.documentType} {selectedCustomer.documentNumber} • {selectedCustomer.addresses.length} {selectedCustomer.addresses.length === 1 ? 'dirección registrada' : 'direcciones registradas'}
                      </p>
                    </div>
                    <span className="shrink-0 text-[10px] font-bold bg-[#0E4D82] text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Activo</span>
                    </span>
                  </div>
                )}
              </div>

              {/* Address Selector */}
              {selectedCustomer && (
                <div>
                  <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                    Dirección de Entrega
                  </label>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar pr-0.5">
                    {selectedCustomer.addresses.map(addr => {
                      const isSelected = selectedAddressId === addr.id;
                      const cleanAddress = addr.address || (addr as any).streetAddress || 'Calle 6 # 3-132';
                      const cleanNeighborhood = addr.neighborhood || 'Centro';
                      const cleanCity = addr.city || 'Villeta';
                      const cleanAlias = addr.alias || (addr as any).label || 'Dirección Principal';
                      const cleanNotes = addr.referenceNotes || (addr as any).instructions;

                      return (
                        <label
                          key={addr.id}
                          className={`p-2.5 rounded-xl border flex items-start gap-2.5 cursor-pointer text-xs transition-all ${
                            isSelected
                              ? 'bg-[#0E4D82]/5 border-[#0E4D82] text-[#0E4D82] font-semibold ring-1 ring-[#0E4D82]/30'
                              : 'border-[#5D8AA8]/25 hover:bg-[#5D8AA8]/10 text-slate-700'
                          }`}
                        >
                          <input
                            type="radio"
                            name="address_select"
                            checked={isSelected}
                            onChange={() => setSelectedAddressId(addr.id)}
                            className="mt-0.5 accent-[#D9784D]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <MapPin className="w-3.5 h-3.5 text-[#D9784D] shrink-0" />
                              <span className="font-bold text-[#0E4D82] truncate">{cleanAlias}</span>
                            </div>
                            <p className="text-slate-800 font-medium text-[11px] leading-tight">
                              {cleanAddress}, {cleanNeighborhood} ({cleanCity})
                            </p>
                            {cleanNotes && (
                              <p className="text-[10px] text-slate-500 italic mt-0.5">
                                {cleanNotes}
                              </p>
                            )}
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* BIFURCATION / SEGMENTED CONTROL */}
              <div className="pt-2.5 border-t border-[#5D8AA8]/20 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#0E4D82]">
                    Régimen de Facturación
                  </label>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    bifurcation === 'electronic_invoice'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-blue-100 text-blue-900 border border-blue-300'
                  }`}>
                    {bifurcation === 'electronic_invoice' ? 'DIAN UBL 2.1' : 'Ticket Térmico'}
                  </span>
                </div>

                {/* Segmented Control */}
                <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl border border-slate-200 gap-1">
                  <button
                    type="button"
                    onClick={() => setBifurcation('electronic_invoice')}
                    className={`py-2 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      bifurcation === 'electronic_invoice'
                        ? 'bg-[#0E4D82] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#0E4D82] hover:bg-white'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Factura Electrónica DIAN</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBifurcation('local_receipt')}
                    className={`py-2 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      bifurcation === 'local_receipt'
                        ? 'bg-[#D9784D] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#0E4D82] hover:bg-white'
                    }`}
                  >
                    <Printer className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Ticket Térmico Local</span>
                  </button>
                </div>

                {/* Compact Fiscal Verification Form for DIAN */}
                {bifurcation === 'electronic_invoice' && (
                  <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between border-b border-amber-200/80 pb-1">
                      <span className="font-bold text-[#0E4D82] text-[11px] flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#0E4D82]" />
                        Datos Fiscales Obligatorios (DIAN)
                      </span>
                      <span className="text-[10px] text-amber-800 font-semibold bg-amber-200/60 px-1.5 py-0.5 rounded">
                        UBL 2.1
                      </span>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Nombre / Razón Social *</label>
                      <input
                        type="text"
                        required
                        value={fiscalName}
                        onChange={e => setFiscalName(e.target.value)}
                        placeholder="Ej: Inversiones Los Andes SAS"
                        className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-800 font-bold outline-none focus:border-[#0E4D82]"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Tipo Doc *</label>
                        <select
                          value={fiscalDocType}
                          onChange={e => setFiscalDocType(e.target.value)}
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-800 font-bold outline-none"
                        >
                          <option value="NIT">NIT</option>
                          <option value="CC">Cédula (CC)</option>
                          <option value="CE">Cédula Ext. (CE)</option>
                          <option value="PP">Pasaporte</option>
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] font-bold text-slate-600 block mb-0.5">NIT / Cédula *</label>
                        <input
                          type="text"
                          required
                          value={fiscalDocNum}
                          onChange={e => setFiscalDocNum(e.target.value)}
                          placeholder="Ej: 900541220-4"
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-800 font-mono font-bold outline-none focus:border-[#0E4D82]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Email Facturación *</label>
                        <input
                          type="email"
                          required
                          value={fiscalEmail}
                          onChange={e => setFiscalEmail(e.target.value)}
                          placeholder="facturas@empresa.com"
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-800 outline-none focus:border-[#0E4D82]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Teléfono *</label>
                        <input
                          type="tel"
                          required
                          value={fiscalPhone}
                          onChange={e => setFiscalPhone(e.target.value)}
                          placeholder="310 123 4567"
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-800 font-mono outline-none focus:border-[#0E4D82]"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Panel 2: Catalog picker with Search & Filter */}
            <div className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-3 flex flex-col">
              <div className="flex items-center justify-between pb-1 border-b border-[#5D8AA8]/20">
                <h3 className="font-bold text-sm text-[#0E4D82]">
                  2. Catálogo de Platos
                </h3>
                <span className="text-[11px] font-mono text-slate-500">
                  {menu.length} platos disponibles
                </span>
              </div>

              {/* Search input */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={menuSearch}
                  onChange={e => setMenuSearch(e.target.value)}
                  placeholder="Buscar plato o código..."
                  className="w-full pl-8 pr-3 py-2 border border-[#5D8AA8]/40 rounded-xl text-xs bg-white text-slate-800 placeholder-slate-400 outline-none focus:border-[#0E4D82]"
                />
                {menuSearch && (
                  <button
                    type="button"
                    onClick={() => setMenuSearch('')}
                    className="absolute right-2.5 top-2.5 text-xs text-slate-400 hover:text-slate-600"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 custom-scrollbar">
                {[
                  { id: 'all', label: 'Todos' },
                  { id: 'cocina_caliente', label: 'Calientes' },
                  { id: 'parrilla', label: 'Parrilla' },
                  { id: 'entradas', label: 'Entradas' },
                  { id: 'bebidas', label: 'Bebidas' },
                  { id: 'postres', label: 'Postres' }
                ].map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all ${
                      selectedCategory === cat.id
                        ? 'bg-[#0E4D82] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Catalog Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto max-h-[440px] pr-1 custom-scrollbar">
                {menu
                  .filter(item => {
                    const matchesCategory = selectedCategory === 'all' || item.station === selectedCategory;
                    const q = menuSearch.trim().toLowerCase();
                    if (!q) return matchesCategory;
                    return (
                      matchesCategory &&
                      (item.name.toLowerCase().includes(q) ||
                        (item.code && item.code.toLowerCase().includes(q)) ||
                        item.station.toLowerCase().includes(q))
                    );
                  })
                  .map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleAddItemToDelivery(item)}
                      className="p-3 rounded-xl border border-[#5D8AA8]/30 bg-white hover:border-[#D9784D] hover:bg-[#D9784D]/5 text-left transition-all flex flex-col justify-between shadow-xs group active:scale-98"
                    >
                      <div className="min-w-0 w-full mb-2">
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="text-[10px] text-slate-500 font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded">
                            {item.code}
                          </span>
                          <span className="text-[10px] text-[#5D8AA8] font-bold uppercase truncate">
                            {item.station.replace('_', ' ')}
                          </span>
                        </div>
                        <h5 className="font-bold text-xs text-[#0E4D82] truncate group-hover:text-[#D9784D] transition-colors" title={item.name}>
                          {item.name}
                        </h5>
                      </div>
                      <div className="flex items-center justify-between w-full pt-1.5 border-t border-slate-100">
                        <span className="font-bold text-slate-900 font-mono text-xs">
                          ${(item.price ?? 0).toLocaleString('es-CO')} COP
                        </span>
                        <span className="w-5 h-5 rounded-full bg-[#0E4D82]/10 group-hover:bg-[#D9784D] group-hover:text-white flex items-center justify-center text-[#0E4D82] text-xs font-bold transition-all">
                          +
                        </span>
                      </div>
                    </button>
                  ))}
              </div>
            </div>

            {/* Panel 3: Order Summary & Dispatch Action */}
            <div className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/35 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <h3 className="font-bold text-sm text-[#0E4D82] pb-2.5 border-b border-[#5D8AA8]/20 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Receipt className="w-4 h-4 text-[#D9784D]" />
                    <span>3. Resumen & Despacho</span>
                  </span>
                  <span className="text-[10px] bg-slate-100 text-[#0E4D82] font-bold px-2 py-0.5 rounded-full">
                    {cartItems.reduce((acc, it) => acc + it.quantity, 0)} platos
                  </span>
                </h3>

                {/* Cart items list */}
                <div className="space-y-1.5 max-h-44 overflow-y-auto py-2 custom-scrollbar">
                  {isCartEmpty ? (
                    <div className="text-center py-8 text-slate-400">
                      <p className="text-xs font-semibold">El carrito está vacío</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Selecciona platos del catálogo central</p>
                    </div>
                  ) : (
                    cartItems.map((it, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs text-slate-700 bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <div className="min-w-0 flex-1 pr-2">
                          <span className="font-bold text-slate-800 block truncate">
                            {it.quantity}x {it.item.name}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            ${(it.item?.price || 0).toLocaleString('es-CO')} c/u
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <strong className="font-mono text-[#0E4D82] font-bold">
                            ${((it.item?.price || 0) * (it.quantity || 1)).toLocaleString('es-CO')}
                          </strong>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(it.item.id)}
                            className="w-5 h-5 rounded-full hover:bg-red-100 text-red-500 font-bold flex items-center justify-center transition-colors"
                            title="Eliminar plato"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Financial breakdown */}
                <div className="space-y-2 pt-3 border-t border-[#5D8AA8]/20 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal Platos:</span>
                    <span className="font-mono font-bold text-[#0E4D82]">
                      ${(isCartEmpty ? 0 : cartItemsSubtotal).toLocaleString('es-CO')} COP
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-600 items-center">
                    <span>Recargo Domicilio:</span>
                    {isCartEmpty ? (
                      <span className="font-mono font-bold text-slate-400">$0 COP</span>
                    ) : (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          step="500"
                          value={deliveryFee}
                          onChange={e => setDeliveryFee(Math.max(0, Number(e.target.value)))}
                          className="w-20 p-1 border border-[#5D8AA8]/40 rounded-lg text-right font-mono text-xs text-[#0E4D82] font-bold"
                        />
                        <span className="text-[10px] text-slate-500 font-bold">COP</span>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between text-slate-600 items-center">
                    <span>Propina Repartidor:</span>
                    {isCartEmpty ? (
                      <span className="font-mono font-bold text-slate-400">$0 COP</span>
                    ) : (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          step="500"
                          value={tip}
                          onChange={e => setTip(Math.max(0, Number(e.target.value)))}
                          className="w-20 p-1 border border-[#5D8AA8]/40 rounded-lg text-right font-mono text-xs text-[#0E4D82] font-bold"
                        />
                        <span className="text-[10px] text-slate-500 font-bold">COP</span>
                      </div>
                    )}
                  </div>

                  {/* Payment method selection */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Método Pago:</span>
                    <select
                      value={paymentMethod}
                      onChange={e => setPaymentMethod(e.target.value as PaymentMethod)}
                      disabled={isCartEmpty}
                      className="p-1.5 border border-[#5D8AA8]/40 rounded-lg text-xs bg-white text-[#0E4D82] font-bold outline-none disabled:opacity-50 cursor-pointer"
                    >
                      <option value="efectivo">Efectivo contra entrega</option>
                      <option value="nequi">Nequi</option>
                      <option value="daviplata">Daviplata</option>
                      <option value="transferencia_bancolombia">Bancolombia</option>
                      <option value="datafono">Datáfono inalámbrico</option>
                    </select>
                  </div>

                  <div className="flex justify-between font-bold text-base text-[#0E4D82] pt-2.5 border-t border-[#5D8AA8]/30">
                    <span>TOTAL:</span>
                    <span className="font-mono text-[#D9784D] font-black text-lg">
                      ${effectiveTotal.toLocaleString('es-CO')} COP
                    </span>
                  </div>
                </div>
              </div>

              {/* Submit Action Button */}
              <div className="space-y-2 pt-2">
                {isCartEmpty ? (
                  <p className="text-[11px] text-slate-400 text-center font-medium">
                    Agrega platos al pedido para habilitar el despacho
                  </p>
                ) : isFiscalIncomplete ? (
                  <p className="text-[11px] text-amber-700 text-center font-bold flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>Faltan datos fiscales obligatorios (Nombre, NIT/CC, Email, Teléfono)</span>
                  </p>
                ) : null}

                <button
                  id="btn-confirm-delivery-order"
                  type="button"
                  onClick={handleCreateOrder}
                  disabled={isSubmitDisabled}
                  className={`w-full py-3.5 rounded-xl font-bold text-xs shadow-md transition-all active:scale-98 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
                    bifurcation === 'electronic_invoice'
                      ? 'bg-[#0E4D82] hover:bg-[#09355c] text-white ring-2 ring-[#0E4D82]/20'
                      : 'bg-[#D9784D] hover:bg-[#C26338] text-white'
                  }`}
                >
                  {bifurcation === 'electronic_invoice' ? (
                    <>
                      <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                      <span>Enviar a Cuentas en Espera POS (DIAN)</span>
                    </>
                  ) : (
                    <>
                      <Bike className="w-4 h-4 shrink-0" />
                      <span>Confirmar y Despachar Domicilio</span>
                    </>
                  )}
                </button>
              </div>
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
                      placeholder="301 555 0199"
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

                <div>
                  <label className="text-xs font-bold text-[#0E4D82] block mb-1">Dirección de Entrega *</label>
                  <input
                    type="text"
                    required
                    value={newCustAddress}
                    onChange={e => setNewCustAddress(e.target.value)}
                    placeholder="Ej: Calle 6 # 3-132"
                    className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#0E4D82] block mb-1">Ciudad / Municipio *</label>
                    <select
                      value={newCustCity}
                      onChange={e => setNewCustCity(e.target.value)}
                      className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] bg-white focus:border-[#D9784D] outline-none font-semibold cursor-pointer"
                    >
                      <option value="Villeta">Villeta (Cundinamarca)</option>
                      <option value="Guaduas">Guaduas</option>
                      <option value="Sasaima">Sasaima</option>
                      <option value="La Vega">La Vega</option>
                      <option value="Bogotá">Bogotá D.C.</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#0E4D82] block mb-1">Barrio / Sector</label>
                    <input
                      type="text"
                      value={newCustNeighborhood}
                      onChange={e => setNewCustNeighborhood(e.target.value)}
                      placeholder="Ej: Centro / Barrio San Cayetano"
                      className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#5D8AA8]/20">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewCustModal(false);
                      setNewCustCity('Villeta');
                      setNewCustNeighborhood('Centro');
                    }}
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
