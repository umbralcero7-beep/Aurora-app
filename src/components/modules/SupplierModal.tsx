import React, { useState } from 'react';
import { Supplier } from '../../types';
import { useAurora } from '../../context/AuroraContext';
import { Truck, X, Building, Phone, Calendar, CreditCard, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/audio';

interface SupplierModalProps {
  supplier?: Supplier | null;
  onClose: () => void;
}

const SUPPLIER_CATEGORIES = [
  'Carnes y Proteínas',
  'Lácteos y Derivados',
  'Frutas, Verduras & Vegetales',
  'Panadería y Pastelería',
  'Abarrotes y Granos',
  'Bebidas y Gaseosas',
  'Licores y Vinos',
  'Aseo, Químicos y Limpieza',
  'Empaques y Desechables'
];

export const SupplierModal: React.FC<SupplierModalProps> = ({ supplier, onClose }) => {
  const { addSupplier, updateSupplier } = useAurora();

  const [name, setName] = useState(supplier?.name || '');
  const [nit, setNit] = useState(supplier?.nit || '');
  const [category, setCategory] = useState(supplier?.category || SUPPLIER_CATEGORIES[0]);
  const [contactName, setContactName] = useState(supplier?.contactName || '');
  const [phone, setPhone] = useState(supplier?.phone || '');
  const [email, setEmail] = useState(supplier?.email || '');
  const [address, setAddress] = useState(supplier?.address || '');
  const [paymentTerms, setPaymentTerms] = useState(supplier?.paymentTerms || 'Contado (Inmediato)');
  const [paymentTermsDays, setPaymentTermsDays] = useState<number>(supplier?.paymentTermsDays || 0);
  const [deliveryDays, setDeliveryDays] = useState<string>(
    Array.isArray(supplier?.deliveryDays) ? supplier.deliveryDays.join(', ') : 'Martes, Jueves'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !nit.trim() || !phone.trim()) return;

    const parsedDeliveryDays = deliveryDays
      .split(',')
      .map(d => d.trim())
      .filter(Boolean);

    if (supplier) {
      updateSupplier(supplier.id, {
        name: name.trim(),
        nit: nit.trim(),
        category,
        contactName: contactName.trim() || 'Asesor Comercial',
        phone: phone.trim(),
        email: email.trim() || undefined,
        address: address.trim() || undefined,
        paymentTerms,
        paymentTermsDays,
        deliveryDays: parsedDeliveryDays
      });
    } else {
      addSupplier({
        name: name.trim(),
        nit: nit.trim(),
        category,
        contactName: contactName.trim() || 'Asesor Comercial',
        phone: phone.trim(),
        email: email.trim() || undefined,
        address: address.trim() || undefined,
        paymentTerms,
        paymentTermsDays,
        deliveryDays: parsedDeliveryDays
      });
    }

    sounds.playKitchenChime();
    confetti({
      particleCount: 30,
      spread: 50,
      origin: { y: 0.6 }
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-[#5D8AA8] w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#D9784D] text-white">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white font-['Outfit'] leading-tight">
                {supplier ? 'Editar Proveedor Homologado' : 'Registrar Nuevo Proveedor'}
              </h3>
              <p className="text-xs text-[#EBE6D8]/80">
                Información fiscal, categoría de insumos y condiciones de pago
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Razón Social / Nombre *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ej: Cárnicos del Valle SAS"
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                NIT / Identificación Fiscal *
              </label>
              <input
                type="text"
                required
                value={nit}
                onChange={e => setNit(e.target.value)}
                placeholder="Ej: 900.584.214-8"
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl font-mono text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Categoría Principal de Insumos *
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs bg-white text-[#0E4D82] font-semibold outline-none"
              >
                {SUPPLIER_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Teléfono / WhatsApp de Pedidos *
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="Ej: +57 310 456 7890"
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Persona de Contacto / Asesor
              </label>
              <input
                type="text"
                value={contactName}
                onChange={e => setContactName(e.target.value)}
                placeholder="Ej: Carlos Gómez"
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Correo Electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="pedidos@proveedor.com"
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Plazo de Pago Pactado *
              </label>
              <select
                value={paymentTerms}
                onChange={e => {
                  const val = e.target.value;
                  setPaymentTerms(val);
                  if (val.includes('15')) setPaymentTermsDays(15);
                  else if (val.includes('30')) setPaymentTermsDays(30);
                  else if (val.includes('8')) setPaymentTermsDays(8);
                  else setPaymentTermsDays(0);
                }}
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs bg-white text-[#0E4D82] font-semibold outline-none"
              >
                <option value="Contado (Inmediato)">Contado (Inmediato)</option>
                <option value="Crédito 8 días">Crédito 8 días</option>
                <option value="Crédito 15 días">Crédito 15 días</option>
                <option value="Crédito 30 días">Crédito 30 días</option>
                <option value="Contra Entrega">Contra Entrega</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Días Habituales de Despacho
              </label>
              <input
                type="text"
                value={deliveryDays}
                onChange={e => setDeliveryDays(e.target.value)}
                placeholder="Ej: Lunes, Miércoles, Viernes"
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#0E4D82] block mb-1">
              Dirección de Despacho / Bodega Proveedor
            </label>
            <input
              type="text"
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="Ej: Carrera 43A # 18-90, Zona Industrial"
              className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] outline-none"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#5D8AA8]/20">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              {supplier ? 'Guardar Cambios' : 'Registrar Proveedor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
