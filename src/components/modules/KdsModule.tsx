import React, { useState, useEffect } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { OrderItem } from '../../types';
import {
  ChefHat,
  Clock,
  CheckCircle2,
  Flame,
  Wine,
  Cake,
  AlertCircle,
  BellRing,
  Radio,
  Timer,
  Volume2,
  VolumeX,
  Layers,
  UtensilsCrossed,
  Check,
  Users,
  Maximize2,
  Minimize2,
  CheckCheck,
  Sparkles,
  ShoppingBag,
  Store,
  RefreshCw
} from 'lucide-react';
import { sounds } from '../../utils/audio';
import confetti from 'canvas-confetti';

export const KdsModule: React.FC = () => {
  const {
    parkedOrders,
    deliveries,
    updateKdsItemStatus,
    bumpEntireKdsOrder,
    triggerLiveEvent
  } = useAurora();

  const [activeStation, setActiveStation] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'salon' | 'delivery'>('all');
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [lastCompletedNotice, setLastCompletedNotice] = useState<string | null>(null);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Live timer tick
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Consolidate active kitchen tickets from parked orders and active deliveries
  const activeTickets = [
    ...parkedOrders.map(o => ({
      id: o.id,
      orderNumber: o.orderNumber,
      source: 'salon' as const,
      sourceLabel: 'Mesa / Salón',
      title: o.tableName || 'Mostrador',
      waiter: o.waiterName || 'Mesero',
      guestsCount: o.guestsCount,
      createdAt: o.createdAt,
      items: o.items
    })),
    ...deliveries
      .filter(d => d.status === 'in_kitchen' || d.status === 'received')
      .map(d => ({
        id: d.id,
        orderNumber: d.orderNumber,
        source: 'delivery' as const,
        sourceLabel: 'Domicilio',
        title: `Domicilio: ${d.customerName}`,
        waiter: 'Call Center / App',
        guestsCount: undefined,
        createdAt: d.createdAt,
        items: d.items
      }))
  ].filter(ticket => sourceFilter === 'all' || ticket.source === sourceFilter);

  // Item Station counts
  const allActiveItems = activeTickets.flatMap(t => t.items.filter(it => it.status !== 'served'));
  const parrillaCount = allActiveItems.filter(it => it.station === 'parrilla').length;
  const calienteCount = allActiveItems.filter(it => it.station === 'cocina_caliente').length;
  const barraCount = allActiveItems.filter(it => it.station === 'barra_bebidas').length;
  const postresCount = allActiveItems.filter(it => it.station === 'postres').length;

  const pendingItemsCount = allActiveItems.filter(it => it.status === 'pending').length;
  const cookingItemsCount = allActiveItems.filter(it => it.status === 'cooking').length;
  const readyItemsCount = allActiveItems.filter(it => it.status === 'ready').length;

  const handleBumpTicket = (ticketId: string, title: string, orderNumber: string) => {
    if (audioEnabled) {
      sounds.playSuccess();
    }
    bumpEntireKdsOrder(ticketId);
    setLastCompletedNotice(`¡Comanda ${orderNumber} (${title}) despachada con éxito!`);
    setTimeout(() => setLastCompletedNotice(null), 4000);

    confetti({
      particleCount: 40,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const handleItemClick = (ticketId: string, item: OrderItem) => {
    const nextStatus: OrderItem['status'] =
      item.status === 'pending'
        ? 'cooking'
        : item.status === 'cooking'
        ? 'ready'
        : 'served';
    
    if (audioEnabled) {
      if (nextStatus === 'ready') sounds.playKitchenChime();
      else sounds.playBeep(750, 0.04);
    }

    updateKdsItemStatus(ticketId, item.id, nextStatus);
  };

  const handleMarkAllReady = (ticketId: string, items: OrderItem[]) => {
    if (audioEnabled) {
      sounds.playKitchenChime();
    }
    items.forEach(it => {
      if (it.status !== 'ready' && it.status !== 'served') {
        updateKdsItemStatus(ticketId, it.id, 'ready');
      }
    });
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#082E50] text-slate-100 overflow-hidden select-none">
      {/* Top Header */}
      <div className="bg-[#0B3C65] px-4 py-3 border-b border-[#5D8AA8]/30 shadow-md shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left branding & WS Status */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#D9784D] text-white shadow-md">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-['Outfit'] font-black text-lg text-white tracking-wide">
                  Kitchen Display System (KDS)
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 rounded-full font-mono font-bold">
                  <Radio className="w-2.5 h-2.5 animate-pulse text-emerald-400" />
                  <span>WS Tokio (2ms)</span>
                </span>
              </div>
              <p className="text-[11px] text-[#EBE6D8]/70">
                Pantalla táctil de producción, colas de preparación y despacho de comandas
              </p>
            </div>
          </div>

          {/* Quick Metrics & Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Live Counts Summary */}
            <div className="hidden lg:flex items-center gap-1.5 bg-black/30 border border-white/10 px-3 py-1.5 rounded-xl text-xs">
              <span className="text-[11px] text-slate-400 font-bold">En Preparación:</span>
              <span className="font-mono font-black text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-500/30">
                {cookingItemsCount}
              </span>
              <span className="text-[11px] text-slate-400 font-bold ml-1">Listos:</span>
              <span className="font-mono font-black text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-500/30">
                {readyItemsCount}
              </span>
            </div>

            {/* Source Filter (Salón / Domicilios) */}
            <div className="flex items-center bg-black/40 p-1 rounded-xl border border-white/10 text-xs">
              <button
                onClick={() => setSourceFilter('all')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                  sourceFilter === 'all'
                    ? 'bg-[#D9784D] text-white shadow-xs'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Todos ({activeTickets.length})</span>
              </button>
              <button
                onClick={() => setSourceFilter('salon')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                  sourceFilter === 'salon'
                    ? 'bg-[#0E4D82] text-white shadow-xs border border-white/20'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span>Salón ({parkedOrders.length})</span>
              </button>
              <button
                onClick={() => setSourceFilter('delivery')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                  sourceFilter === 'delivery'
                    ? 'bg-[#0E4D82] text-white shadow-xs border border-white/20'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Domicilios ({deliveries.filter(d => d.status === 'in_kitchen' || d.status === 'received').length})</span>
              </button>
            </div>

            {/* Audio Toggle & Fullscreen Button */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setAudioEnabled(!audioEnabled)}
                className={`p-2 rounded-xl border transition-all ${
                  audioEnabled
                    ? 'bg-emerald-600/30 border-emerald-400/50 text-emerald-300 hover:bg-emerald-600/40'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                }`}
                title={audioEnabled ? 'Sonido activado' : 'Sonido silenciado'}
              >
                {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              <button
                onClick={toggleFullscreen}
                className="p-2 rounded-xl bg-black/40 border border-white/10 text-slate-300 hover:bg-white/10 transition-all"
                title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa para Cocina'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Station Tabs Subheader - Always Visible and Ergonomic */}
        <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center gap-2 overflow-x-auto custom-scrollbar pb-0.5">
          {[
            { id: 'all', label: 'Todas las Estaciones', count: allActiveItems.length, icon: Layers },
            { id: 'parrilla', label: 'Parrilla & Asados', count: parrillaCount, icon: Flame },
            { id: 'cocina_caliente', label: 'Cocina Caliente', count: calienteCount, icon: UtensilsCrossed },
            { id: 'barra_bebidas', label: 'Barra & Bebidas', count: barraCount, icon: Wine },
            { id: 'postres', label: 'Repostería & Postres', count: postresCount, icon: Cake }
          ].map(st => {
            const Icon = st.icon;
            const isSelected = activeStation === st.id;
            return (
              <button
                key={st.id}
                onClick={() => {
                  sounds.playBeep(600, 0.02);
                  setActiveStation(st.id);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap active:scale-95 ${
                  isSelected
                    ? 'bg-white text-[#082E50] shadow-lg font-black ring-2 ring-white/60'
                    : 'bg-black/30 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-[#D9784D]' : 'text-slate-400'}`} />
                <span>{st.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-black ${
                    isSelected
                      ? 'bg-[#D9784D] text-white shadow-xs'
                      : st.count > 0
                      ? 'bg-white/20 text-white'
                      : 'bg-black/40 text-slate-400'
                  }`}
                >
                  {st.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Completed Notice Banner */}
      {lastCompletedNotice && (
        <div className="bg-emerald-600 px-4 py-2.5 text-white shadow-md flex items-center justify-between animate-in fade-in slide-in-from-top-1 shrink-0">
          <div className="flex items-center gap-2 font-bold text-xs">
            <BellRing className="w-4 h-4 animate-bounce" />
            <span>{lastCompletedNotice}</span>
          </div>
          <span className="text-[10px] bg-black/20 px-2 py-0.5 rounded font-mono font-semibold">
            Mesero notificado vía WebSocket
          </span>
        </div>
      )}

      {/* Main Tickets Canvas */}
      <div className="flex-1 p-4 md:p-5 overflow-y-auto custom-scrollbar">
        {activeTickets.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-20 text-[#EBE6D8]/60 bg-white/5 rounded-3xl border border-white/10">
            <CheckCheck className="w-16 h-16 mb-3 text-emerald-400 opacity-80" />
            <h3 className="text-xl font-bold text-white font-['Outfit']">¡Cocina al Día!</h3>
            <p className="text-sm text-[#EBE6D8]/70 max-w-md mt-1">
              No hay comandas pendientes de preparación en este momento. Las nuevas comandas de meseros y domicilios ingresarán automáticamente.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 items-start">
            {activeTickets.map(ticket => {
              const elapsedSeconds = Math.max(0, Math.floor((currentTime - new Date(ticket.createdAt).getTime()) / 1000));
              const elapsedMinutes = Math.floor(elapsedSeconds / 60);
              const remainingSecs = elapsedSeconds % 60;
              const formattedTimer = `${elapsedMinutes.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;

              const isDelayed = elapsedMinutes >= 15;
              const isWarning = elapsedMinutes >= 8 && elapsedMinutes < 15;

              // Filter items by selected station
              const stationItems = ticket.items.filter(
                it => activeStation === 'all' || it.station === activeStation
              );

              if (stationItems.length === 0) return null;

              const allItemsReady = stationItems.every(it => it.status === 'ready' || it.status === 'served');

              return (
                <div
                  key={ticket.id}
                  className={`bg-white text-slate-800 rounded-2xl shadow-xl border-2 flex flex-col overflow-hidden transition-all duration-200 ${
                    isDelayed
                      ? 'border-red-500 ring-2 ring-red-400 shadow-red-950/20'
                      : isWarning
                      ? 'border-amber-400 shadow-amber-950/20'
                      : 'border-[#5D8AA8]/60 shadow-slate-900/30'
                  }`}
                >
                  {/* Ticket Header */}
                  <div
                    className={`px-3.5 py-2.5 text-white flex items-center justify-between ${
                      isDelayed
                        ? 'bg-red-600'
                        : isWarning
                        ? 'bg-amber-600'
                        : 'bg-[#0E4D82]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-black text-xs bg-black/30 px-2 py-0.5 rounded shrink-0">
                        {ticket.orderNumber}
                      </span>
                      <h3 className="font-['Outfit'] font-black text-sm truncate">
                        {ticket.title}
                      </h3>
                    </div>

                    {/* Dynamic Stopwatch Timer */}
                    <div
                      className={`flex items-center gap-1 font-mono text-xs font-black px-2 py-0.5 rounded-lg shrink-0 ${
                        isDelayed
                          ? 'bg-red-950 text-white animate-pulse'
                          : isWarning
                          ? 'bg-amber-950 text-amber-200'
                          : 'bg-black/30 text-emerald-300'
                      }`}
                    >
                      <Timer className="w-3.5 h-3.5" />
                      <span>{formattedTimer}</span>
                    </div>
                  </div>

                  {/* Ticket Meta / Diners / Waiter Bar */}
                  <div className="px-3.5 py-1.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0E4D82]">
                        {ticket.sourceLabel}
                      </span>
                      {ticket.guestsCount !== undefined && (
                        <span className="inline-flex items-center gap-1 bg-[#0E4D82]/10 text-[#0E4D82] font-black text-[11px] px-2 py-0.5 rounded-full border border-[#0E4D82]/20 font-mono">
                          <Users className="w-3 h-3" />
                          <span>{ticket.guestsCount} Pax</span>
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] truncate max-w-[120px]">
                      {ticket.waiter}
                    </span>
                  </div>

                  {/* Items List */}
                  <div className="p-3 flex-1 space-y-2.5 overflow-y-auto max-h-[380px] custom-scrollbar">
                    {stationItems.map(it => {
                      const isReady = it.status === 'ready';
                      const isPreparing = it.status === 'cooking';
                      const isServed = it.status === 'served';

                      return (
                        <div
                          key={it.id}
                          onClick={() => handleItemClick(ticket.id, it)}
                          className={`p-3 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between gap-2 active:scale-[0.98] ${
                            isReady
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-xs'
                              : isPreparing
                              ? 'bg-amber-50 border-amber-400 text-amber-950 shadow-xs ring-1 ring-amber-300'
                              : isServed
                              ? 'bg-slate-100 border-slate-200 text-slate-400 line-through opacity-50'
                              : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex-1 min-w-0 pr-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-black text-xs bg-[#0E4D82] text-white px-2 py-0.5 rounded shadow-xs">
                                {it.quantity}x
                              </span>
                              <span className={`font-bold text-xs ${isServed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                                {it.name}
                              </span>
                            </div>

                            {/* Customer Modification / Note */}
                            {it.notes && (
                              <div className="mt-1">
                                <span className="inline-block text-[11px] text-[#D9784D] font-black italic bg-amber-100/80 px-2 py-0.5 rounded border border-amber-300">
                                  📝 {it.notes}
                                </span>
                              </div>
                            )}

                            <span className="text-[10px] text-slate-400 font-mono uppercase block mt-1">
                              Estación: {it.station.replace('_', ' ')}
                            </span>
                          </div>

                          {/* Status Badge Action Button */}
                          <div className="shrink-0">
                            <button
                              type="button"
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all shadow-xs ${
                                isReady
                                  ? 'bg-emerald-600 text-white'
                                  : isPreparing
                                  ? 'bg-amber-500 text-white animate-pulse'
                                  : isServed
                                  ? 'bg-slate-300 text-slate-600'
                                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                              }`}
                            >
                              {it.status === 'pending'
                                ? 'En Cola'
                                : it.status === 'cooking'
                                ? 'En Cocina 🔥'
                                : it.status === 'ready'
                                ? 'Listo ✓'
                                : 'Servido'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Actions & Bump Footer */}
                  <div className="p-3 bg-slate-50 border-t border-slate-200 space-y-2">
                    <div className="flex items-center gap-2">
                      {/* Mark all ready quick action */}
                      {!allItemsReady && (
                        <button
                          onClick={() => handleMarkAllReady(ticket.id, stationItems)}
                          className="flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-bold bg-slate-200 hover:bg-slate-300 text-slate-700 transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Todo Listo</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleBumpTicket(ticket.id, ticket.title, ticket.orderNumber)}
                        className={`flex-1 py-2.5 px-3 rounded-xl font-black text-xs shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2 ${
                          allItemsReady
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white animate-bounce'
                            : 'bg-[#0E4D82] hover:bg-[#0E4D82]/90 text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Despachar Orden (Bump)</span>
                      </button>
                    </div>

                    <p className="text-[10px] text-center text-slate-400">
                      Toca un ítem para avanzar: <strong className="text-slate-600">Cola → Cocina → Listo</strong>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
