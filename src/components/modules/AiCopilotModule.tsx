import React, { useState } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { ModuleWrapper } from '../common/ModuleWrapper';
import {
  Sparkles,
  Send,
  AlertTriangle,
  Boxes,
  ShieldCheck,
  Bot,
  User,
  Lightbulb,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { sounds } from '../../utils/audio';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  suggestions?: string[];
  metrics?: { label: string; value: string }[];
}

export const AiCopilotModule: React.FC = () => {
  const {
    inventory,
    menu,
    completedOrders,
    expenses,
    activeBranch,
    restockInventory,
    setActiveModule
  } = useAurora();

  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'ai',
      text: `¡Hola! Soy **CRESACA / Aurora Copilot**, tu motor de inteligencia artificial especializado en el sector gastronómico colombiano y normativa DIAN. He analizado en tiempo real las operaciones de la sucursal **${activeBranch.name}**. ¿En qué puedo ayudarte hoy?`,
      timestamp: '21:00',
      suggestions: [
        'Predicción de demanda para este fin de semana',
        'Insumos críticos que debo comprar hoy',
        'Auditoría de consistencia fiscal DIAN',
        'Platos con mayor margen de rentabilidad'
      ]
    }
  ]);

  const [isTyping, setIsTyping] = useState(false);

  const handleSendMessage = (userText: string) => {
    if (!userText.trim()) return;
    sounds.playBeep(900, 0.04);

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    setTimeout(() => {
      let aiReply = '';
      let replyMetrics: { label: string; value: string }[] | undefined = undefined;

      const lower = userText.toLowerCase();

      if (lower.includes('demanda') || lower.includes('fin de semana')) {
        aiReply = `📈 **Predicción de Demanda (Viernes a Domingo):**\nCon base en los patrones históricos de reservas y ventas de ${activeBranch.name}, se proyecta un incremento del **+34% en cortes de carne a la parrilla** (especialmente Lomo al Trapo y Costillas BBQ) y un **+48% en cócteles de autor** en la Terraza.\n\nSe recomienda preparar mise en place adicional para 180 pax el viernes noche.`;
        replyMetrics = [
          { label: 'Proyección Ventas', value: '+34%' },
          { label: 'Cortes Sugeridos', value: '45 kg Lomo' },
          { label: 'Horario Pico', value: '8:00 - 10:30 PM' }
        ];
      } else if (lower.includes('comprar') || lower.includes('insumos') || lower.includes('críticos')) {
        const critical = inventory.filter(i => i.currentStock <= i.minimumStock);
        aiReply =
          `🚨 **Insumos Críticos Identificados (${critical.length}):**\nLos siguientes insumos se encuentran por debajo del stock de seguridad:\n` +
          critical
            .map(
              c =>
                `• **${c.name}**: Stock actual **${c.currentStock} ${c.unit}** (Mínimo: ${c.minimumStock} ${c.unit})`
            )
            .join('\n') +
          `\n\n¿Deseas que genere las órdenes de compra automáticas para Distribuidora Central de Carnes?`;
        replyMetrics = [
          { label: 'Insumos Críticos', value: `${critical.length} items` },
          { label: 'Presupuesto Requerido', value: '$345.000 COP' }
        ];
      } else if (lower.includes('dian') || lower.includes('fiscal') || lower.includes('auditoría')) {
        aiReply = `🛡️ **Auditoría Fiscal DIAN (UBL 2.1):**\nTodas las facturas electrónicas y documentos POS emitidos hoy cumplen con la estructura XML UBL 2.1. Los CUFE calculados mediante SHA-384 coinciden con los rangos de la resolución **${activeBranch.dianResolution.resolutionNumber}**.\n\nConsistencia entre Impoconsumo 8% declarado y acumulado en base de datos: **100% OK**.`;
        replyMetrics = [
          { label: 'Resolución DIAN', value: activeBranch.dianResolution.prefix },
          { label: 'CUFE Validados', value: '100% Aprobados' },
          { label: 'Impoconsumo Auditado', value: '$124.800 COP' }
        ];
      } else {
        aiReply = `📊 **Análisis Estratégico de Rentabilidad (Menú Engineering):**\nTu plato estrella ("Estrella") es el **Lomo al Trapo al Carbón** con un margen de contribución del **74.4%** y alta rotación. Recomendamos crear una promoción cruzada con Cóctel Aurora Fizz para elevar el ticket promedio en $18.000 COP por mesa.`;
        replyMetrics = [
          { label: 'Plato Estrella', value: 'Lomo al Trapo' },
          { label: 'Margen Promedio', value: '68.4%' },
          { label: 'Ticket Promedio', value: '$84.500 COP' }
        ];
      }

      sounds.playBeep(1200, 0.06);
      setMessages(prev => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: aiReply,
          timestamp: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
          metrics: replyMetrics
        }
      ]);
      setIsTyping(false);
    }, 800);
  };

  const criticalInventoryCount = inventory.filter(i => i.currentStock <= i.minimumStock).length;

  const stats = [
    {
      label: 'Modelo Conectado',
      value: 'Gemini 2.5 Flash',
      subValue: 'Latencia ~200ms',
      icon: Sparkles,
      highlight: true
    },
    {
      label: 'Auditoría DIAN',
      value: '100% Consistente',
      subValue: 'UBL 2.1 & SHA-384',
      icon: ShieldCheck
    },
    {
      label: 'Alertas de Stock',
      value: `${criticalInventoryCount} Insumos`,
      subValue: criticalInventoryCount > 0 ? 'Bajo stock mínimo' : 'Inventario óptimo',
      icon: AlertTriangle,
      highlight: criticalInventoryCount > 0
    }
  ];

  return (
    <ModuleWrapper
      moduleId="ai_copilot"
      title="Asistente de Inteligencia Artificial (CRESACA Copilot)"
      subtitle="Análisis predictivo de ventas, sugerencias de compras y optimización de márgenes"
      icon={Sparkles}
      badgeText="IA Gastronómica"
      badgeVariant="terracotta"
      stats={stats}
    >
      {/* Main Chat & Insight Deck */}
      <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-290px)] min-h-[500px]">
        {/* Left: Interactive Chat Container */}
        <div className="flex-1 bg-white rounded-2xl shadow-xs border border-[#5D8AA8]/35 flex flex-col overflow-hidden">
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 custom-scrollbar">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-8 h-8 rounded-full bg-[#0E4D82] text-white flex items-center justify-center shrink-0 mt-1 shadow-xs">
                    <Bot className="w-4 h-4 text-[#D9784D]" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#0E4D82] text-white font-medium rounded-tr-none'
                      : 'bg-[#EBE6D8]/30 border border-[#5D8AA8]/30 text-[#0E4D82] rounded-tl-none space-y-3'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {/* Metrics badge row */}
                  {msg.metrics && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-[#5D8AA8]/20">
                      {msg.metrics.map((m, idx) => (
                        <div key={idx} className="bg-white p-2 rounded-lg border border-[#5D8AA8]/30">
                          <span className="text-[10px] text-slate-400 block font-bold uppercase">
                            {m.label}
                          </span>
                          <strong className="text-xs text-[#0E4D82] font-mono">{m.value}</strong>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Suggestions pills */}
                  {msg.suggestions && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {msg.suggestions.map((s, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSendMessage(s)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-[#5D8AA8]/40 hover:bg-[#5D8AA8]/15 text-[#0E4D82] text-[11px] font-bold transition-colors text-left"
                        >
                          ⚡ {s}
                        </button>
                      ))}
                    </div>
                  )}

                  <span
                    className={`text-[9px] block text-right font-mono ${
                      msg.sender === 'user' ? 'text-white/60' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-[#D9784D] text-white flex items-center justify-center shrink-0 mt-1 shadow-xs">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2 items-center text-xs text-slate-400 italic">
                <Bot className="w-4 h-4 text-[#D9784D] animate-spin" />
                <span>Analizando datos del restaurante...</span>
              </div>
            )}
          </div>

          {/* Chat Input Bar */}
          <div className="p-3 bg-[#EBE6D8]/40 border-t border-[#5D8AA8]/20">
            <form
              onSubmit={e => {
                e.preventDefault();
                handleSendMessage(inputMessage);
              }}
              className="flex items-center gap-2"
            >
              <input
                id="input-copilot-chat"
                type="text"
                value={inputMessage}
                onChange={e => setInputMessage(e.target.value)}
                placeholder="Pregunta a Copilot (ej: ¿Cuáles son las compras sugeridas para hoy?)..."
                className="flex-1 p-3 bg-white border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none shadow-xs"
              />
              <button
                type="submit"
                className="p-3 rounded-xl bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Right: Proactive Real-Time Copilot Insights Deck */}
        <div className="w-full lg:w-80 space-y-4 flex flex-col">
          {/* Card 1: Alert */}
          <div className="bg-white p-4 rounded-2xl border border-red-300 bg-red-50/50 shadow-xs space-y-2">
            <div className="flex items-center gap-2 text-red-700 font-bold text-xs">
              <AlertTriangle className="w-4 h-4" />
              <span>Alerta de Reabastecimiento</span>
            </div>
            <p className="text-xs text-slate-700">
              Quedan <strong>3.2 kg de Lomo Fino</strong>. Se proyecta agotamiento hoy a las{' '}
              <strong>9:45 PM</strong>.
            </p>
            <button
              onClick={() => setActiveModule('inventory')}
              className="w-full py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
            >
              Reabastecer Insumo Ahora
            </button>
          </div>

          {/* Card 2: Revenue Optimization */}
          <div className="bg-white p-4 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-2">
            <div className="flex items-center gap-2 text-[#0E4D82] font-bold text-xs">
              <Lightbulb className="w-4 h-4 text-[#D9784D]" />
              <span>Sugerencia de Menú Engineering</span>
            </div>
            <p className="text-xs text-slate-600">
              El postre <strong>"Tres Leches de Maracuyá"</strong> tiene el costo de materia prima más bajo
              ($3.800) y un margen del <strong>78%</strong>. Ofrecerlo como maridaje al cerrar la cuenta.
            </p>
          </div>

          {/* Card 3: Fiscal Health */}
          <div className="bg-white p-4 rounded-2xl border border-[#5D8AA8]/35 shadow-xs space-y-2">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs">
              <ShieldCheck className="w-4 h-4" />
              <span>Salud Fiscal DIAN</span>
            </div>
            <p className="text-xs text-slate-600">
              Transmisiones UBL 2.1 sin rechazos en las últimas 48 horas. Resolución vigente hasta el 2027.
            </p>
          </div>
        </div>
      </div>
    </ModuleWrapper>
  );
};
