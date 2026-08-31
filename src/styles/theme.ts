/**
 * Aurora Gastro OS - Official Design System Tokens
 * Centralized color palette and visual tokens definition.
 */

export const AURORA_COLORS = {
  // 1. bg-app: Fondo neutro terroso para el canvas principal de todos los módulos
  limestone: '#EBE6D8',
  limestoneLight: '#F7F5EE',
  limestoneDark: '#DDD6C3',

  // 2. surface-primary: Color base para Sidebar, headers principales y tipografía principal de alto contraste
  deepSea: '#0E4D82',
  deepSeaDark: '#093357',
  deepSeaLight: '#1665A3',

  // 3. action-primary: Botones de acción principal, estados activos en sidebar, alertas, cobros y mesas ocupadas
  terracotta: '#D9784D',
  terracottaDark: '#C26338',
  terracottaLight: '#E89069',

  // 4. accent-secondary: Bordes de contenedores, badges de estado, filtros, mesas libres y botones secundarios
  adriaticTeal: '#5D8AA8',
  adriaticTealDark: '#47708D',
  adriaticTealLight: '#7DA5C0',

  // 5. surface-card: Blanco puro para tarjetas de datos, modales y contenedores sobre el fondo Limestone
  surfaceCard: '#FFFFFF',
} as const;

export type AuroraColorKey = keyof typeof AURORA_COLORS;

/**
 * Reusable ClassNames helpers for fast, homogeneous component styling
 */
export const AURORA_THEME_CLASSES = {
  // Main canvas background
  canvasBg: 'bg-[#EBE6D8] text-[#0E4D82]',
  
  // Headers & Topbars
  headerBg: 'bg-[#0E4D82] text-white border-b border-[#5D8AA8]/30',
  headerTitle: 'text-white font-bold tracking-tight',
  headerSubtitle: 'text-[#EBE6D8]/80 text-xs font-normal',
  
  // White Cards with Adriatic Teal thin borders
  card: 'bg-white rounded-2xl border border-[#5D8AA8]/35 shadow-xs transition-all',
  cardHover: 'bg-white rounded-2xl border border-[#5D8AA8]/35 shadow-xs hover:shadow-md hover:border-[#5D8AA8] transition-all',
  
  // Action Buttons
  btnPrimary: 'bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-98',
  btnSecondary: 'bg-[#5D8AA8]/15 hover:bg-[#5D8AA8]/25 text-[#0E4D82] border border-[#5D8AA8]/40 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 active:scale-98',
  btnDeepSea: 'bg-[#0E4D82] hover:bg-[#093357] text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-98',
  
  // Badges & Pills
  badgeTeal: 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#5D8AA8]/20 text-[#0E4D82] border border-[#5D8AA8]/35',
  badgeTerracotta: 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#D9784D]/15 text-[#D9784D] border border-[#D9784D]/30',
  badgeDeepSea: 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0E4D82] text-white shadow-xs',
  badgeLimestone: 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#EBE6D8] text-[#0E4D82] border border-[#5D8AA8]/30',
  
  // Structured Tables
  tableHeader: 'bg-[#0E4D82] text-white font-bold text-xs uppercase tracking-wider',
  tableRow: 'border-b border-[#5D8AA8]/15 hover:bg-[#5D8AA8]/5 text-xs text-slate-800 transition-colors',
  
  // Form Inputs
  input: 'bg-white border border-[#5D8AA8]/40 rounded-xl px-3 py-2 text-sm text-[#0E4D82] focus:border-[#D9784D] focus:ring-2 focus:ring-[#D9784D]/20 outline-none transition-all placeholder:text-slate-400',
  
  // Sidebar
  sidebarBg: 'bg-[#0E4D82] text-white border-r border-[#5D8AA8]/30',
  sidebarActiveItem: 'bg-[#D9784D] text-white font-bold shadow-lg shadow-[#D9784D]/30',
  sidebarInactiveItem: 'hover:bg-[#5D8AA8]/25 text-[#EBE6D8] font-medium'
} as const;
