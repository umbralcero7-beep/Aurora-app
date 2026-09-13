import React, { useState, useMemo } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { PurchaseInvoiceItem, BaseUnitMeasure } from '../../types';
import {
  FileSpreadsheet,
  X,
  Plus,
  Trash2,
  Printer,
  Building,
  Calendar,
  DollarSign,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/audio';

interface PurchaseInvoiceModalProps {
  onClose: () => void;
  onInvoiceCreated: (invoice: any) => void;
}

interface ItemRow {
  supplyId: string;
  name: string;
  quantity: number;
  unit: BaseUnitMeasure;
  unitCost: number;
  supplyType: 'insumo_cocina' | 'material_operativo';
}

export const PurchaseInvoiceModal: React.FC<PurchaseInvoiceModalProps> = ({
  onClose,
  onInvoiceCreated
}) => {
  const {
    suppliers,
    inventory,
    operationalSupplies,
    recordPurchaseInvoice,
    currentUser
  } = useAurora();

  const [supplierId, setSupplierId] = useState(suppliers[0]?.id || '');
  const [invoiceNumber, setInvoiceNumber] = useState(
    `FE-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<
    'efectivo' | 'transferencia' | 'credito_proveedor'
  >('credito_proveedor');
  const [receivedBy, setReceivedBy] = useState(currentUser?.name || 'Administración Bodega');
  const [notes, setNotes] = useState('');

  // Items table state
  const [items, setItems] = useState<ItemRow[]>([
    {
      supplyId: inventory[0]?.id || '',
      name: inventory[0]?.name || 'Lomo Fino',
      quantity: 5,
      unit: (inventory[0]?.unit as BaseUnitMeasure) || 'kg',
      unitCost: inventory[0]?.unitCost || 35000,
      supplyType: 'insumo_cocina'
    }
  ]);

  const selectedSupplier = suppliers.find(s => s.id === supplierId);

  // Totals
  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);
  }, [items]);

  const taxTotal = Math.round(subtotal * 0.05); // Average 5% tax or selectable
  const totalAmount = subtotal + taxTotal;

  // Add Item Row
  const handleAddItemRow = () => {
    const firstInv = inventory[0];
    setItems(prev => [
      ...prev,
      {
        supplyId: firstInv ? firstInv.id : '',
        name: firstInv ? firstInv.name : 'Insumo nuevo',
        quantity: 1,
        unit: (firstInv?.unit as BaseUnitMeasure) || 'kg',
        unitCost: firstInv ? firstInv.unitCost : 10000,
        supplyType: 'insumo_cocina'
      }
    ]);
  };

  // Remove Item Row
  const handleRemoveItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  // Update item field
  const handleItemChange = (index: number, field: keyof ItemRow, value: any) => {
    setItems(prev => {
      const next = [...prev];
      const item = { ...next[index], [field]: value };

      // If supplyId changed, prefill unit & unitCost
      if (field === 'supplyId') {
        const inv = inventory.find(i => i.id === value);
        if (inv) {
          item.name = inv.name;
          item.unit = inv.unit as BaseUnitMeasure;
          item.unitCost = inv.unitCost;
        }
      }

      next[index] = item;
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplier || items.length === 0 || totalAmount <= 0) return;

    const invoiceItems: PurchaseInvoiceItem[] = items.map((it, idx) => ({
      id: `item-${Date.now()}-${idx}`,
      supplyId: it.supplyId,
      name: it.name,
      quantity: Number(it.quantity),
      unit: it.unit,
      unitCost: Number(it.unitCost),
      total: Number(it.quantity) * Number(it.unitCost),
      supplyType: it.supplyType
    }));

    const newInvoice = recordPurchaseInvoice({
      supplierId: selectedSupplier.id,
      supplierName: selectedSupplier.name,
      supplierNit: selectedSupplier.nit,
      invoiceNumber: invoiceNumber.trim(),
      date,
      subtotal,
      taxTotal,
      totalAmount,
      paymentStatus: paymentMethod === 'credito_proveedor' ? 'pending' : 'paid',
      paymentMethod,
      receivedBy,
      notes: notes.trim() || undefined,
      items: invoiceItems
    });

    sounds.playCashRegister();
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.6 }
    });

    onInvoiceCreated(newInvoice);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-[#5D8AA8] w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#D9784D] text-white">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white font-['Outfit'] leading-tight">
                Registrar Entrada de Factura de Compra
              </h3>
              <p className="text-xs text-[#EBE6D8]/80">
                Ingreso de insumos a bodega con recálculo automático de costos y actualización contable
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Supplier & Fiscal Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Proveedor *
              </label>
              <select
                value={supplierId}
                onChange={e => setSupplierId(e.target.value)}
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs bg-white text-[#0E4D82] font-semibold outline-none"
              >
                {suppliers.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.category || 'General'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Nº Factura / Remisión *
              </label>
              <input
                type="text"
                required
                value={invoiceNumber}
                onChange={e => setInvoiceNumber(e.target.value)}
                placeholder="FE-1029"
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl font-mono text-xs text-[#0E4D82] font-bold outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Fecha de Emisión / Entrada *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] outline-none"
              />
            </div>
          </div>

          {/* Supplier Terms Pill */}
          {selectedSupplier && (
            <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs text-slate-600">
              <span className="font-semibold">
                NIT: <span className="font-mono font-bold text-slate-800">{selectedSupplier.nit}</span>
              </span>
              <span>
                Categoría: <span className="font-bold text-[#0E4D82]">{selectedSupplier.category || 'Insumos'}</span>
              </span>
              <span>
                Condición:{' '}
                <span className="font-bold text-[#D9784D]">
                  {selectedSupplier.paymentTerms || 'Contado'}
                </span>
              </span>
            </div>
          )}

          {/* Items Purchased Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-[#0E4D82] uppercase tracking-wider">
                Ítems & Insumos a Ingresar a Bodega ({items.length})
              </label>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="px-2.5 py-1 text-xs font-bold text-[#0E4D82] hover:bg-[#0E4D82]/10 border border-[#0E4D82]/30 rounded-lg flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Ítem</span>
              </button>
            </div>

            <div className="border border-[#5D8AA8]/30 rounded-2xl overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0E4D82]/5 text-[#0E4D82] font-bold border-b border-[#5D8AA8]/20">
                  <tr>
                    <th className="py-2.5 px-3">Insumo en Catálogo</th>
                    <th className="py-2.5 px-2 w-24">Cant.</th>
                    <th className="py-2.5 px-2 w-28">Unidad</th>
                    <th className="py-2.5 px-2 w-32">Costo Unit.</th>
                    <th className="py-2.5 px-3 text-right">Subtotal</th>
                    <th className="py-2.5 px-2 w-10 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5D8AA8]/15 bg-white">
                  {items.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-2 px-3">
                        <select
                          value={row.supplyId}
                          onChange={e => handleItemChange(idx, 'supplyId', e.target.value)}
                          className="w-full p-1.5 text-xs bg-white border border-slate-300 rounded-lg outline-none font-semibold text-slate-800"
                        >
                          {inventory.map(inv => (
                            <option key={inv.id} value={inv.id}>
                              {inv.name} ({inv.unit})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          step="0.1"
                          min="0.1"
                          required
                          value={row.quantity}
                          onChange={e => handleItemChange(idx, 'quantity', Number(e.target.value))}
                          className="w-full p-1.5 text-xs font-mono font-bold border border-slate-300 rounded-lg outline-none"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <select
                          value={row.unit}
                          onChange={e => handleItemChange(idx, 'unit', e.target.value as any)}
                          className="w-full p-1.5 text-xs border border-slate-300 rounded-lg outline-none"
                        >
                          <option value="kg">kg</option>
                          <option value="g">g</option>
                          <option value="L">L</option>
                          <option value="ml">ml</option>
                          <option value="un">un</option>
                          <option value="paquete">paquete</option>
                        </select>
                      </td>
                      <td className="py-2 px-2">
                        <div className="relative">
                          <span className="absolute left-1.5 top-1.5 text-slate-400 text-[10px]">$</span>
                          <input
                            type="number"
                            min="1"
                            step="any"
                            required
                            value={row.unitCost}
                            onChange={e => handleItemChange(idx, 'unitCost', Number(e.target.value))}
                            className="w-full pl-4 p-1.5 text-xs font-mono border border-slate-300 rounded-lg outline-none"
                          />
                        </div>
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-slate-800">
                        ${(row.quantity * row.unitCost).toLocaleString('es-CO')}
                      </td>
                      <td className="py-2 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItemRow(idx)}
                          disabled={items.length <= 1}
                          className="p-1 text-slate-400 hover:text-red-500 disabled:opacity-30 rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment & Receiver Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Forma de Liquidación / Pago
              </label>
              <select
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as any)}
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs bg-white text-[#0E4D82] font-semibold outline-none"
              >
                <option value="credito_proveedor">Crédito Proveedor (Cuenta por Pagar)</option>
                <option value="efectivo">Contado Efectivo (Caja Menor)</option>
                <option value="transferencia">Transferencia Bancolombia / Nequi</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Recibido en Bodega Por
              </label>
              <input
                type="text"
                required
                value={receivedBy}
                onChange={e => setReceivedBy(e.target.value)}
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] outline-none"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">
              Observaciones de Entrada / Novedades de Empaque
            </label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Ej: Lote #894, recibido con cadena de frío adecuada a 4°C"
              className="w-full p-2 border border-slate-200 rounded-xl text-xs text-slate-600 outline-none"
            />
          </div>

          {/* Total Display */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-300 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-600 block">TOTAL FACTURA DE COMPRA:</span>
              <span className="text-[11px] text-slate-500">
                Subtotal: ${subtotal.toLocaleString('es-CO')} • IVA Estimado: ${taxTotal.toLocaleString('es-CO')}
              </span>
            </div>
            <div className="text-right">
              <span className="text-xl font-black text-[#0E4D82] font-mono">
                $ {totalAmount.toLocaleString('es-CO')} COP
              </span>
            </div>
          </div>

          {/* Footer Controls */}
          <div className="pt-3 flex items-center justify-between border-t border-slate-200">
            <span className="text-[11px] text-slate-500">
              Actualizará el stock y recalculará el costo por gramo de los insumos.
            </span>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Registrar Entrada & Tirilla</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
