import { ModulePricingInfo, ModuleType, LicenseSerialCertificate } from '../types';

export const USD_TO_COP_EXCHANGE_RATE = 4000;

export const AVAILABLE_MODULES: ModulePricingInfo[] = [
  {
    id: 'pos',
    name: 'POS Salón & Control de Mesas',
    shortDesc: 'Facturación táctil de alta velocidad, mapa visual de mesas, cuentas divididas y arqueo de caja.',
    monthlyPriceUsd: 29,
    monthlyPriceCop: 29 * USD_TO_COP_EXCHANGE_RATE,
    icon: 'Store',
    category: 'core',
    isPopular: true
  },
  {
    id: 'waiter_orders',
    name: 'Comandas Móviles para Meseros',
    shortDesc: 'Toma de pedidos en mesa desde smartphones y tablets con envío directo a comandera o KDS.',
    monthlyPriceUsd: 15,
    monthlyPriceCop: 15 * USD_TO_COP_EXCHANGE_RATE,
    icon: 'Smartphone',
    category: 'operations',
    isPopular: true
  },
  {
    id: 'kds',
    name: 'KDS Cocina & Pantallas de Producción',
    shortDesc: 'Semáforo de tiempos de preparación, alertas sonoras, rutas por estación (parrilla/cocina/barra).',
    monthlyPriceUsd: 19,
    monthlyPriceCop: 19 * USD_TO_COP_EXCHANGE_RATE,
    icon: 'ChefHat',
    category: 'operations',
    isPopular: true
  },
  {
    id: 'deliveries',
    name: 'Domicilios & Pedidos para Llevar',
    shortDesc: 'Gestión de delivery con tracking de estados, asignación a mensajeros y WhatsApp integrado.',
    monthlyPriceUsd: 15,
    monthlyPriceCop: 15 * USD_TO_COP_EXCHANGE_RATE,
    icon: 'Bike',
    category: 'operations'
  },
  {
    id: 'reports_z',
    name: 'Facturación Electrónica DIAN & Cierres Z',
    shortDesc: 'Emisión de Documento POS Electrónico, Facturas 01 UBL 2.1, CUFE, XML firmado y arqueos X/Z.',
    monthlyPriceUsd: 25,
    monthlyPriceCop: 25 * USD_TO_COP_EXCHANGE_RATE,
    icon: 'Receipt',
    category: 'fiscal',
    isPopular: true
  },
  {
    id: 'inventory',
    name: 'Control de Inventarios & Recetas Kardex',
    shortDesc: 'Descuento automático de insumos por plato vendido, alertas de stock mínimo y órdenes de compra.',
    monthlyPriceUsd: 19,
    monthlyPriceCop: 19 * USD_TO_COP_EXCHANGE_RATE,
    icon: 'Package',
    category: 'core'
  },
  {
    id: 'expenses',
    name: 'Control de Gastos & Egresos de Caja',
    shortDesc: 'Registro de egresos operativos, vales de caja menor, pagos a proveedores y flujo diario.',
    monthlyPriceUsd: 12,
    monthlyPriceCop: 12 * USD_TO_COP_EXCHANGE_RATE,
    icon: 'DollarSign',
    category: 'fiscal'
  },
  {
    id: 'waiter_shifts',
    name: 'Auditoría de Turnos & Propinas',
    shortDesc: 'Liquidación automática de propina voluntaria 10%, comisiones y control de asistencia.',
    monthlyPriceUsd: 10,
    monthlyPriceCop: 10 * USD_TO_COP_EXCHANGE_RATE,
    icon: 'Users',
    category: 'operations'
  },
  {
    id: 'drivers',
    name: 'Flota de Repartidores & Cuadre Efectivo',
    shortDesc: 'Control de dinero en efectivo recaudado por motorizados y liquidación por turno.',
    monthlyPriceUsd: 10,
    monthlyPriceCop: 10 * USD_TO_COP_EXCHANGE_RATE,
    icon: 'Navigation',
    category: 'operations'
  },
  {
    id: 'ai_copilot',
    name: 'IA Copilot Aurora Analytics (Gemini)',
    shortDesc: 'Predicción de demanda, detección de mermas, optimización de menú y asesor financiero virtual.',
    monthlyPriceUsd: 20,
    monthlyPriceCop: 20 * USD_TO_COP_EXCHANGE_RATE,
    icon: 'Sparkles',
    category: 'advanced',
    isPopular: true
  }
];

export interface PresetPlan {
  id: string;
  name: string;
  badge: string;
  description: string;
  modules: ModuleType[];
}

export const PRESET_PLANS: PresetPlan[] = [
  {
    id: 'basic_pos',
    name: 'Plan Esencial POS',
    badge: 'Básico',
    description: 'Para cafeterías y locales con facturación rápida y arqueo de caja.',
    modules: ['pos', 'reports_z', 'expenses']
  },
  {
    id: 'full_gastro',
    name: 'Plan Restaurante Pro',
    badge: 'Más Popular',
    description: 'Control 360° con salón, comandas móviles, KDS en cocina e inventario.',
    modules: ['pos', 'waiter_orders', 'kds', 'reports_z', 'inventory', 'expenses', 'waiter_shifts']
  },
  {
    id: 'omnichannel_ai',
    name: 'Plan Aurora Enterprise AI',
    badge: 'Todo Incluido',
    description: 'Todos los módulos habilitados con delivery, flota y motor IA predictivo.',
    modules: [
      'pos',
      'waiter_orders',
      'kds',
      'deliveries',
      'reports_z',
      'inventory',
      'expenses',
      'waiter_shifts',
      'drivers',
      'ai_copilot'
    ]
  }
];

/**
 * Calculates total monthly subscription fee in USD and COP
 */
export function calculateMonthlyFee(selectedModules: ModuleType[]): {
  totalUsd: number;
  totalCop: number;
  discountPercentage: number;
  discountUsd: number;
  finalUsd: number;
  finalCop: number;
} {
  const sumUsd = selectedModules.reduce((acc, modId) => {
    const mod = AVAILABLE_MODULES.find(m => m.id === modId);
    return acc + (mod ? mod.monthlyPriceUsd : 0);
  }, 0);

  // Volume discount: 3+ modules => 10%, 6+ modules => 15%, 8+ modules => 20%
  let discountPercentage = 0;
  if (selectedModules.length >= 8) {
    discountPercentage = 20;
  } else if (selectedModules.length >= 6) {
    discountPercentage = 15;
  } else if (selectedModules.length >= 3) {
    discountPercentage = 10;
  }

  const discountUsd = Math.round((sumUsd * discountPercentage) / 100);
  const finalUsd = sumUsd - discountUsd;
  const finalCop = finalUsd * USD_TO_COP_EXCHANGE_RATE;

  return {
    totalUsd: sumUsd,
    totalCop: sumUsd * USD_TO_COP_EXCHANGE_RATE,
    discountPercentage,
    discountUsd,
    finalUsd,
    finalCop
  };
}

/**
 * Generates a deterministic cryptographic serial for the license
 * Format: AURORA-2026-[HASH4]-[MOD_COUNT]M-[TOTAL_USD]USD-[CHECKSUM]
 */
export function generateClientLicenseSerial(
  companyName: string,
  adminEmail: string,
  selectedModules: ModuleType[],
  monthlyFeeUsd: number
): LicenseSerialCertificate {
  const year = 2026;
  const cleanCompany = (companyName || 'RESTAURANT').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const cleanEmail = (adminEmail || 'admin@aurora.co').toLowerCase();
  
  // Create a pseudo-hash signature
  const rawSeed = `${cleanCompany}-${cleanEmail}-${selectedModules.sort().join(',')}-${monthlyFeeUsd}-${year}`;
  let hashVal = 5381;
  for (let i = 0; i < rawSeed.length; i++) {
    hashVal = (hashVal * 33) ^ rawSeed.charCodeAt(i);
  }
  const hexHash = Math.abs(hashVal).toString(16).toUpperCase().padStart(8, '0');
  const segmentA = hexHash.substring(0, 4);
  const segmentB = hexHash.substring(4, 8);
  const modCountCode = `M${selectedModules.length.toString().padStart(2, '0')}`;
  
  const serial = `AURORA-${year}-${segmentA}-${modCountCode}-${monthlyFeeUsd}USD-${segmentB}`;
  const signatureHmac = `sha256_axum_${hexHash}_${Date.now().toString(36)}`;
  const tenantId = `tenant-${cleanCompany.substring(0, 8).toLowerCase()}-${segmentA.toLowerCase()}`;

  return {
    serial,
    tenantId,
    companyName: companyName || 'Nuevo Restaurante',
    nit: '901.888.777-1',
    adminEmail,
    activeModules: selectedModules,
    moduleCount: selectedModules.length,
    monthlyFeeUsd,
    monthlyFeeCop: monthlyFeeUsd * USD_TO_COP_EXCHANGE_RATE,
    issuedAt: new Date().toISOString(),
    signatureHmac,
    status: 'valid',
    environment: 'production'
  };
}
