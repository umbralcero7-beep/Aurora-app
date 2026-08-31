import React, { useState } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { ModuleWrapper } from '../common/ModuleWrapper';
import {
  Clock3,
  UserCheck,
  DollarSign,
  Plus,
  Users,
  Award,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/audio';

export const WaiterShiftsModule: React.FC = () => {
  const { waiterShifts, openWaiterShift, closeWaiterShift } = useAurora();
  const [newWaiterName, setNewWaiterName] = useState('');
  const [showOpenModal, setShowOpenModal] = useState(false);

  const activeShifts = waiterShifts.filter(s => s.status === 'active');
  const totalSales = waiterShifts.reduce((acc, s) => acc + (s.totalSalesGenerated || 0), 0);
  const totalTips = waiterShifts.reduce((acc, s) => acc + (s.tipsCollected || 0), 0);

  const handleOpenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWaiterName.trim()) return;
    openWaiterShift(newWaiterName.trim());
    setNewWaiterName('');
    setShowOpenModal(false);
    sounds.playSuccess();
    confetti({
      particleCount: 30,
      spread: 50,
      origin: { y: 0.6 }
    });
  };

  const stats = [
    {
      label: 'Meseros en Turno',
      value: `${activeShifts.length} Personal`,
      subValue: 'Operación en salón',
      icon: Users,
      highlight: activeShifts.length > 0
    },
    {
      label: 'Ventas en Salón',
      value: `$${totalSales.toLocaleString('es-CO')} COP`,
      subValue: 'Total comisionable',
      icon: DollarSign
    },
    {
      label: 'Propinas Recaudadas',
      value: `$${totalTips.toLocaleString('es-CO')} COP`,
      subValue: '10% voluntario por liquidar',
      icon: Award
    }
  ];

  const headerActions = (
    <button
      id="btn-open-waiter-shift"
      onClick={() => setShowOpenModal(true)}
      className="px-4 py-2 bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 active:scale-95"
    >
      <Plus className="w-4 h-4" />
      <span>Iniciar Turno de Mesero</span>
    </button>
  );

  return (
    <ModuleWrapper
      moduleId="waiter_shifts"
      title="Bitácora de Meseros & Arqueo de Turnos"
      subtitle="Control de asistencia, mesas atendidas, ventas generadas y liquidación de propinas"
      icon={Clock3}
      badgeText="Turnos & Salón"
      badgeVariant="teal"
      actions={headerActions}
      stats={stats}
    >
      <div className="space-y-6 select-none">
        {/* Active Shifts List */}
        <div className="space-y-4">
          <h3 className="font-bold text-base text-[#0E4D82] flex items-center justify-between">
            <span>Turnos Activos en Salón ({activeShifts.length})</span>
            <span className="text-xs font-mono text-[#5D8AA8]">Tiempo Real</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeShifts.map(shift => (
              <div
                key={shift.id}
                className="bg-white p-5 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-4 hover:border-[#5D8AA8] transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-base text-[#0E4D82]">
                    {shift.waiterName}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 uppercase">
                    Activo
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-[#EBE6D8]/40 p-3 rounded-xl border border-[#5D8AA8]/30">
                  <div>
                    <span className="text-[10px] text-[#0E4D82]/70 block font-semibold">Inicio de Turno:</span>
                    <strong className="text-[#0E4D82] font-mono">{shift.shiftStart}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#0E4D82]/70 block font-semibold">Mesas Atendidas:</span>
                    <strong className="text-[#0E4D82]">{shift.tablesServedCount} mesas</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#0E4D82]/70 block font-semibold">Venta Generada:</span>
                    <strong className="text-[#0E4D82] font-mono">${(shift.totalSalesGenerated ?? 0).toLocaleString('es-CO')}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#0E4D82]/70 block font-semibold">Propina Generada:</span>
                    <strong className="text-[#D9784D] font-mono">${(shift.tipsCollected ?? 0).toLocaleString('es-CO')}</strong>
                  </div>
                </div>

                <button
                  onClick={() => {
                    closeWaiterShift(shift.id);
                    sounds.playCashRegister();
                  }}
                  className="w-full py-2.5 bg-[#0E4D82] hover:bg-[#D9784D] text-white font-bold text-xs rounded-xl shadow-xs transition-colors active:scale-98"
                >
                  Cerrar Turno & Liquidar Propinas
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Open Shift Modal */}
        {showOpenModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-3xl shadow-2xl border border-[#5D8AA8] w-full max-w-md overflow-hidden">
              <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Clock3 className="w-5 h-5 text-[#D9784D]" />
                  <span>Iniciar Turno de Mesero</span>
                </h3>
                <button
                  onClick={() => setShowOpenModal(false)}
                  className="p-1 rounded-lg text-white/70 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleOpenSubmit} className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                    Nombre del Mesero / Capitán *
                  </label>
                  <input
                    type="text"
                    required
                    value={newWaiterName}
                    onChange={e => setNewWaiterName(e.target.value)}
                    placeholder="Ej: David Restrepo"
                    className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none"
                    autoFocus
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#5D8AA8]/20">
                  <button
                    type="button"
                    onClick={() => setShowOpenModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs shadow-md transition-all"
                  >
                    Abrir Turno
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
