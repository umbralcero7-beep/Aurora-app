import React from 'react';
import { useAurora } from '../../context/AuroraContext';
import { ModuleWrapper } from '../common/ModuleWrapper';
import {
  TrendingUp,
  DollarSign,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  CreditCard,
  Banknote,
  Smartphone
} from 'lucide-react';

export const FinanceModule: React.FC = () => {
  const { completedOrders, expenses, activeBranch } = useAurora();

  const totalSales = completedOrders.reduce((acc, o) => acc + (o.total || 0), 0);
  const totalExpenses = expenses.reduce((acc, e) => acc + (e.amount || 0), 0);
  const totalTax = completedOrders.reduce((acc, o) => acc + (o.taxImpoconsumo || 0), 0);
  const totalTips = completedOrders.reduce((acc, o) => acc + (o.tipAmount || 0), 0);
  const netRevenue = totalSales - totalTax - totalTips;

  // Estimated Cost of Goods Sold (CMV estimated at 32% of net revenue)
  const estimatedCmv = Math.round(netRevenue * 0.32);
  const grossProfit = netRevenue - estimatedCmv;
  const operatingProfit = grossProfit - totalExpenses;
  const profitMarginPercent = totalSales > 0 ? ((operatingProfit / totalSales) * 100).toFixed(1) : '0';

  // Breakdown by payment methods
  const cashSales = completedOrders
    .filter(o => o.paymentMethod === 'efectivo')
    .reduce((acc, o) => acc + (o.total || 0), 0);
  const cardSales = completedOrders
    .filter(o => o.paymentMethod === 'datafono')
    .reduce((acc, o) => acc + (o.total || 0), 0);
  const transferSales = completedOrders
    .filter(
      o =>
        o.paymentMethod === 'transferencia_bancolombia' ||
        o.paymentMethod === 'nequi' ||
        o.paymentMethod === 'daviplata'
    )
    .reduce((acc, o) => acc + (o.total || 0), 0);

  const stats = [
    {
      label: 'Ingresos Totales',
      value: `$${totalSales.toLocaleString('es-CO')} COP`,
      subValue: `${completedOrders.length} tickets facturados`,
      icon: ArrowUpRight
    },
    {
      label: 'Egresos Operativos',
      value: `$${totalExpenses.toLocaleString('es-CO')} COP`,
      subValue: `${expenses.length} egresos asentados`,
      icon: ArrowDownRight,
      highlight: totalExpenses > 0
    },
    {
      label: 'CMV Estimado (32%)',
      value: `$${estimatedCmv.toLocaleString('es-CO')} COP`,
      subValue: 'Costo materia prima',
      icon: PieChart
    },
    {
      label: 'Utilidad Neta (EBITDA)',
      value: `$${operatingProfit.toLocaleString('es-CO')} COP`,
      subValue: `Margen: ${profitMarginPercent}%`,
      icon: Wallet,
      highlight: operatingProfit > 0
    }
  ];

  return (
    <ModuleWrapper
      moduleId="finance"
      title="Finanzas, Flujo de Caja & Estado de Resultados"
      subtitle={`Métricas consolidadas y arqueo de fondos para ${activeBranch.commercialName}`}
      icon={TrendingUp}
      badgeText={`Margen ${profitMarginPercent}%`}
      badgeVariant="teal"
      stats={stats}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 select-none">
        {/* P&L Statement */}
        <div className="bg-white p-6 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-4">
          <h3 className="font-bold text-base text-[#0E4D82] flex items-center justify-between pb-3 border-b border-[#5D8AA8]/20">
            <span>Estado de Resultados (P&L Simplificado)</span>
            <span className="text-xs font-mono text-[#5D8AA8] font-bold">Cierre Diario</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-[#5D8AA8]/15 font-bold text-[#0E4D82]">
              <span>(+) Ventas Brutas Totales</span>
              <span className="font-mono">${totalSales.toLocaleString('es-CO')} COP</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-[#5D8AA8]/15 text-slate-600">
              <span>(-) Impoconsumo 8% (DIAN)</span>
              <span className="font-mono text-[#D9784D]">-${totalTax.toLocaleString('es-CO')} COP</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-[#5D8AA8]/15 text-slate-600">
              <span>(-) Propinas Voluntarias (Personal)</span>
              <span className="font-mono text-[#5D8AA8]">-${totalTips.toLocaleString('es-CO')} COP</span>
            </div>

            <div className="flex justify-between py-2 bg-[#EBE6D8]/50 px-3 rounded-xl font-bold text-[#0E4D82] border border-[#5D8AA8]/20">
              <span>(=) Ingresos Netos Operacionales</span>
              <span className="font-mono font-black">${netRevenue.toLocaleString('es-CO')} COP</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-[#5D8AA8]/15 text-slate-600">
              <span>(-) Costo de Mercancía Vendida (CMV Insumos)</span>
              <span className="font-mono text-[#D9784D]">-${estimatedCmv.toLocaleString('es-CO')} COP</span>
            </div>

            <div className="flex justify-between py-2 bg-[#EBE6D8]/50 px-3 rounded-xl font-bold text-[#0E4D82] border border-[#5D8AA8]/20">
              <span>(=) Margen Bruto</span>
              <span className="font-mono font-black">${grossProfit.toLocaleString('es-CO')} COP</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-[#5D8AA8]/15 text-slate-600">
              <span>(-) Gastos Operativos y Compras Menores</span>
              <span className="font-mono text-[#D9784D]">-${totalExpenses.toLocaleString('es-CO')} COP</span>
            </div>

            <div className="flex justify-between py-3 bg-emerald-50 px-4 rounded-xl font-extrabold text-sm text-emerald-800 border border-emerald-200 shadow-xs">
              <span>(=) Utilidad Neta del Ejercicio</span>
              <span className="font-mono text-base">${operatingProfit.toLocaleString('es-CO')} COP</span>
            </div>
          </div>
        </div>

        {/* Collection & Payment Channel Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-4">
          <h3 className="font-bold text-base text-[#0E4D82] pb-3 border-b border-[#5D8AA8]/20">
            Arqueo de Fondos por Canal de Recaudo
          </h3>

          <div className="space-y-3">
            <div className="p-4 rounded-xl border border-[#5D8AA8]/30 bg-[#EBE6D8]/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300">
                  <Banknote className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-bold text-xs text-[#0E4D82]">Efectivo en Caja</h5>
                  <p className="text-[11px] text-slate-500">Monedas y billetes en gaveta física</p>
                </div>
              </div>
              <span className="font-mono font-black text-sm text-[#0E4D82]">
                ${cashSales.toLocaleString('es-CO')} COP
              </span>
            </div>

            <div className="p-4 rounded-xl border border-[#5D8AA8]/30 bg-[#EBE6D8]/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#0E4D82] text-white">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-bold text-xs text-[#0E4D82]">Datáfono (Redeban / Bold)</h5>
                  <p className="text-[11px] text-slate-500">Tarjetas débito y crédito electrónicas</p>
                </div>
              </div>
              <span className="font-mono font-black text-sm text-[#0E4D82]">
                ${cardSales.toLocaleString('es-CO')} COP
              </span>
            </div>

            <div className="p-4 rounded-xl border border-[#5D8AA8]/30 bg-[#EBE6D8]/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#5D8AA8] text-white">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-bold text-xs text-[#0E4D82]">Transferencias Digitales</h5>
                  <p className="text-[11px] text-slate-500">Bancolombia QR, Nequi, Daviplata</p>
                </div>
              </div>
              <span className="font-mono font-black text-sm text-[#0E4D82]">
                ${transferSales.toLocaleString('es-CO')} COP
              </span>
            </div>
          </div>
        </div>
      </div>
    </ModuleWrapper>
  );
};
