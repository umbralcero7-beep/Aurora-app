import React, { useState } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { ModuleWrapper } from '../common/ModuleWrapper';
import {
  Navigation,
  Phone,
  Bike,
  CheckCircle2,
  DollarSign,
  MapPin,
  CheckCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/audio';

export const DriversModule: React.FC = () => {
  const { drivers, deliveries, updateDeliveryStatus } = useAurora();
  const [selectedDriverId, setSelectedDriverId] = useState<string>(drivers[0]?.id || '');

  const activeDriver = drivers.find(d => d.id === selectedDriverId) || drivers[0];
  const driverDeliveries = deliveries.filter(d => d.driverId === activeDriver?.id);

  const activeDeliveries = driverDeliveries.filter(d => d.status === 'in_transit');
  const completedDeliveries = driverDeliveries.filter(d => d.status === 'delivered');

  const totalCollectedToday = completedDeliveries.reduce(
    (acc, d) => acc + (d.paymentMethod === 'efectivo' ? d.total : 0),
    0
  );
  const totalTipsToday = completedDeliveries.reduce((acc, d) => acc + (d.tipAmount || 0), 0);

  const handleDeliver = (deliveryId: string) => {
    updateDeliveryStatus(deliveryId, 'delivered');
    sounds.playSuccess();
    confetti({
      particleCount: 30,
      spread: 50,
      origin: { y: 0.6 }
    });
  };

  const stats = [
    {
      label: 'Efectivo por Liquidar',
      value: `$${totalCollectedToday.toLocaleString('es-CO')} COP`,
      subValue: 'Recaudo en efectivo',
      icon: DollarSign,
      highlight: totalCollectedToday > 0
    },
    {
      label: 'Propinas Repartidor',
      value: `$${totalTipsToday.toLocaleString('es-CO')} COP`,
      subValue: 'Ganancia acumulada hoy',
      icon: Bike
    },
    {
      label: 'Entregas Completadas',
      value: `${completedDeliveries.length} Pedidos`,
      subValue: `${activeDeliveries.length} en curso ahora`,
      icon: CheckCircle2
    }
  ];

  const headerActions = (
    <div className="flex items-center gap-2">
      <span className="text-xs font-bold text-[#EBE6D8]">Domiciliario:</span>
      <select
        value={selectedDriverId}
        onChange={e => setSelectedDriverId(e.target.value)}
        className="p-2 bg-white border border-[#5D8AA8]/40 rounded-xl text-xs font-bold text-[#0E4D82] outline-none shadow-xs"
      >
        {drivers.map(d => (
          <option key={d.id} value={d.id}>
            {d.name} ({d.vehicleType}) - {d.status === 'available' ? 'Disponible' : 'En Ruta'}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <ModuleWrapper
      moduleId="drivers"
      title="Panel de Domiciliarios & Liquidación de Rutas"
      subtitle="Terminal móvil PWA para despacho, georreferenciación y recaudo de efectivo"
      icon={Navigation}
      badgeText="Rutas PWA"
      badgeVariant="terracotta"
      actions={headerActions}
      stats={stats}
    >
      <div className="space-y-6 select-none">
        {/* Active Runs / Orders to Deliver */}
        <div className="space-y-4">
          <h3 className="font-bold text-base text-[#0E4D82] flex items-center gap-2">
            <Bike className="w-5 h-5 text-[#D9784D]" />
            <span>Pedidos Asignados en Ruta ({activeDeliveries.length})</span>
          </h3>

          {activeDeliveries.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-[#5D8AA8]/35 text-center text-slate-400">
              <CheckCheck className="w-12 h-12 mx-auto mb-2 opacity-30 text-[#0E4D82]" />
              <p className="text-xs font-semibold">No tienes pedidos pendientes de entrega en este momento.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeDeliveries.map(del => (
                <div
                  key={del.id}
                  className="bg-white p-5 rounded-2xl border-2 border-[#D9784D] shadow-md space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-sm bg-[#0E4D82] text-white px-2.5 py-0.5 rounded">
                      {del.orderNumber}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#D9784D] text-white animate-pulse">
                      En Ruta
                    </span>
                  </div>

                  <div className="bg-[#EBE6D8]/40 p-3.5 rounded-xl border border-[#5D8AA8]/30 space-y-1 text-xs">
                    <div className="flex items-center justify-between font-bold text-[#0E4D82]">
                      <span>{del.customerName}</span>
                      <a
                        href={`tel:${del.customerPhone}`}
                        className="text-[#D9784D] hover:underline flex items-center gap-1"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{del.customerPhone}</span>
                      </a>
                    </div>
                    <p className="text-[#0E4D82] flex items-start gap-1 pt-1 font-medium">
                      <MapPin className="w-4 h-4 text-[#D9784D] shrink-0 mt-0.5" />
                      <span>
                        {del.deliveryAddress?.address || (del.deliveryAddress as any)?.streetAddress},{' '}
                        {del.deliveryAddress?.neighborhood} ({del.deliveryAddress?.city})
                      </span>
                    </p>
                    {(del.deliveryAddress?.referenceNotes || (del.deliveryAddress as any)?.instructions) && (
                      <p className="text-[11px] text-slate-500 italic">
                        * {del.deliveryAddress?.referenceNotes || (del.deliveryAddress as any)?.instructions}
                      </p>
                    )}
                  </div>

                  {/* Items preview */}
                  <div className="space-y-1 text-xs text-slate-600">
                    {del.items?.map((it, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>
                          {it.quantity}x {it.name}
                        </span>
                        <span className="font-mono">
                          ${((it.unitPrice || 0) * (it.quantity || 1)).toLocaleString('es-CO')}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Cobro */}
                  <div className="pt-3 border-t border-[#5D8AA8]/20 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-[#0E4D82]/70 uppercase font-bold block">
                        Cobrar al Cliente:
                      </span>
                      <strong className="text-base font-black text-[#D9784D]">
                        ${(del.total ?? 0).toLocaleString('es-CO')} COP
                      </strong>
                      <span className="text-[10px] text-slate-500 block">
                        Medio: {del.paymentMethod?.toUpperCase()}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDeliver(del.id)}
                      className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Marcar Entregado</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ModuleWrapper>
  );
};
